import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Moon, Sparkles, Sun } from 'lucide-react';
import { Stage } from './components/Stage';
import { TemplateGallery } from './components/TemplateGallery';
import { ContentPanel } from './components/ContentPanel';
import { StylePanel } from './components/StylePanel';
import { ExportPanel } from './components/ExportPanel';
import { Panel } from './components/ui';
import { renderFrame } from './canvas';
import {
  BASE_CONFIG,
  BASE_DURATION,
  SOUND_CUES,
  TEMPLATES,
  buildConfig
} from './lib/presets';
import { soundEngine } from './lib/sound';
import { usePlayback } from './hooks/usePlayback';
import { useExporter } from './hooks/useExporter';
import type { BgMode, Config, Resolution, TemplateId } from './types';

const STORAGE_KEY = 'snapmotion.config.v2';
const THEME_KEY = 'snapmotion.theme';

const isTemplateId = (value: unknown): value is TemplateId =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(TEMPLATES, value);

function loadConfig(): Config {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Config>;
      if (isTemplateId(parsed.template)) {
        return { ...BASE_CONFIG, ...parsed } as Config;
      }
    }
  } catch {
    // ignore malformed storage
  }
  return { ...BASE_CONFIG };
}

function loadTheme(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [darkUi, setDarkUi] = useState(loadTheme);
  const [config, setConfig] = useState<Config>(loadConfig);
  const [bgMode, setBgMode] = useState<BgMode>('transparent');
  const [resolution, setResolution] = useState<Resolution>('1080p');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarTick, setAvatarTick] = useState(0);
  const [fontTick, setFontTick] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const avatarImgRef = useRef<HTMLImageElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const duration = BASE_DURATION / config.speed;

  const { time, playing, toggle, pause, seek, replay } = usePlayback(duration, true);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Deep links such as /?template=lowerThird open that template directly.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('template');
    if (!isTemplateId(requested)) return;

    setConfig((current) => buildConfig(requested, current));
    params.delete('template');
    const query = params.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    );
  }, []);

  // Re-run hash scrolling after React mounts so /#studio and /#templates land
  // in the right place even on a cold load from another page.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    });
  }, []);

  // -------------------------------------------------------------------------
  // Export
  // -------------------------------------------------------------------------
  const { exporting, progress, label, exportVideo, exportPng } = useExporter({
    duration,
    resolution,
    bgMode,
    config,
    draw: (ctx, width, height, frameTime, frameDuration, frameBg) => {
      renderFrame({
        ctx,
        width,
        height,
        time: frameTime,
        duration: frameDuration,
        config,
        avatar: avatarImgRef.current,
        bgMode: frameBg
      });
    },
    onToast: showToast,
    onStart: () => {
      pause();
      soundEngine.init();
    }
  });

  // -------------------------------------------------------------------------
  // Preview render loop
  // -------------------------------------------------------------------------
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFrame({
      ctx,
      width: canvas.width,
      height: canvas.height,
      time,
      duration,
      config,
      avatar: avatarImgRef.current,
      bgMode
    });
  }, [time, duration, config, bgMode, avatarTick, fontTick]);

  // -------------------------------------------------------------------------
  // State persistence + theme
  // -------------------------------------------------------------------------
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // storage may be unavailable
    }
  }, [config]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkUi);
    root.style.colorScheme = darkUi ? 'dark' : 'light';
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', darkUi ? '#0a0a0a' : '#fafafa');
    try {
      localStorage.setItem(THEME_KEY, darkUi ? 'dark' : 'light');
    } catch {
      // storage may be unavailable
    }
  }, [darkUi]);

  // -------------------------------------------------------------------------
  // Avatar loading
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!avatarUrl) {
      avatarImgRef.current = null;
      setAvatarTick((tick) => tick + 1);
      return;
    }
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      avatarImgRef.current = image;
      setAvatarTick((tick) => tick + 1);
    };
    image.onerror = () => showToast('Could not load that image. Try a PNG or JPG.');
    image.src = avatarUrl;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [avatarUrl, showToast]);

  // -------------------------------------------------------------------------
  // Web fonts → redraw canvas once loaded
  // -------------------------------------------------------------------------
  useEffect(() => {
    let alive = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (alive) setFontTick((tick) => tick + 1);
      });
    }
    return () => {
      alive = false;
    };
  }, []);

  // -------------------------------------------------------------------------
  // Sound cues synced to the timeline
  // -------------------------------------------------------------------------
  const cueRef = useRef({ prevP: 0 });
  useEffect(() => {
    const p = duration > 0 ? time / duration : 0;
    const cues = SOUND_CUES[config.template];
    const prev = cueRef.current.prevP;
    const wrapped = p < prev - 0.02;
    const base = wrapped ? 0 : prev;

    if (playing && !exporting && config.soundPreset !== 'mute') {
      const preset = config.soundPreset;
      const allowed = (kind: 'pop' | 'click' | 'bell' | 'sparkle') =>
        preset === 'full' ||
        (preset === 'click' && kind === 'click') ||
        (preset === 'sparkle' && (kind === 'pop' || kind === 'sparkle'));

      const fire = (kind: 'pop' | 'click' | 'bell' | 'sparkle', at?: number) => {
        if (at === undefined || !allowed(kind)) return;
        if (base <= at && p > at) {
          if (kind === 'pop') soundEngine.playPop();
          if (kind === 'click') soundEngine.playClick();
          if (kind === 'bell') soundEngine.playBell();
          if (kind === 'sparkle') soundEngine.playSparkle();
        }
      };

      fire('pop', cues.pop);
      fire('click', cues.click);
      fire('bell', cues.bell);
      fire('sparkle', cues.sparkle);
    }

    cueRef.current.prevP = p;
  }, [time, duration, playing, exporting, config]);

  // -------------------------------------------------------------------------
  // Keyboard shortcuts
  // -------------------------------------------------------------------------
  const handleToggle = useCallback(() => {
    soundEngine.init();
    toggle();
  }, [toggle]);

  const handleReplay = useCallback(() => {
    soundEngine.init();
    replay();
  }, [replay]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.code === 'Space') {
        event.preventDefault();
        handleToggle();
      }
      if (event.key.toLowerCase() === 'r') {
        handleReplay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleReplay, handleToggle]);

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------
  const patch = useCallback((partial: Partial<Config>) => {
    setConfig((current) => ({ ...current, ...partial }));
  }, []);

  const handleSelectTemplate = useCallback(
    (id: TemplateId) => {
      setConfig((current) => buildConfig(id, current));
      handleReplay();
      soundEngine.init();
    },
    [handleReplay]
  );

  const handleReset = useCallback(() => {
    setConfig((current) => buildConfig(current.template, current));
    handleReplay();
    showToast('Template defaults restored.');
  }, [handleReplay, showToast]);

  const handleAvatarFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        showToast('Please choose an image file (PNG, JPG or WEBP).');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarUrl(String(reader.result));
        showToast('Profile picture updated.');
      };
      reader.onerror = () => showToast('Could not read that image.');
      reader.readAsDataURL(file);
    },
    [showToast]
  );

  const activeMeta = TEMPLATES[config.template];
  const templateCount = Object.keys(TEMPLATES).length;

  return (
    <div
      id="studio"
      className="min-h-screen bg-canvas text-ink transition-colors duration-200"
      onPointerDown={() => soundEngine.init()}
    >
      {/* Toolbar — sits under the static site header on the home page */}
      <header className="sticky top-14 z-30 border-b border-hairline bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1760px] items-center gap-3 px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-mute">
              Studio
            </span>
            <span className="h-3.5 w-px shrink-0 bg-hairline" aria-hidden="true" />
            <span className="truncate text-[13px] font-medium text-ink">{activeMeta.label}</span>
            <span className="hidden truncate text-[12px] text-mute xl:inline">
              {activeMeta.description}
            </span>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 lg:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-mute">
                Local render
              </span>
            </span>

            <select
              value={resolution}
              onChange={(event) => setResolution(event.target.value as Resolution)}
              aria-label="Export resolution"
              className="h-8 cursor-pointer rounded-field border border-hairline bg-elevated px-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-body outline-none transition-colors hover:border-faint focus:border-accent"
            >
              <option value="720p">720p / 60</option>
              <option value="1080p">1080p / 60</option>
            </select>

            <button
              type="button"
              onClick={() => setDarkUi((value) => !value)}
              title={darkUi ? 'Switch to light interface' : 'Switch to dark interface'}
              aria-label={darkUi ? 'Switch to light interface' : 'Switch to dark interface'}
              className="flex h-8 w-8 items-center justify-center rounded-field border border-hairline bg-elevated text-mute transition-colors hover:border-faint hover:text-ink"
            >
              {darkUi ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <a
              href="/#learn-more"
              className="hidden h-8 items-center gap-1 rounded-pill bg-ink px-3.5 text-[11.5px] font-medium text-canvas transition-opacity hover:opacity-85 sm:inline-flex"
            >
              Guide
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Spec strip */}
        <div className="border-t border-hairline-soft bg-elevated/50">
          <div className="mx-auto flex h-8 max-w-[1760px] items-center gap-3 overflow-hidden px-4 font-mono text-[9px] uppercase tracking-[0.16em] text-mute lg:px-6">
            <span className="truncate text-ink">{activeMeta.group}</span>
            <span className="text-hairline" aria-hidden="true">·</span>
            <span className="truncate">{activeMeta.short}</span>
            <span className="ml-auto hidden shrink-0 gap-5 sm:flex">
              <span>60 fps</span>
              <span>{resolution === '1080p' ? '1920×1080' : '1280×720'}</span>
              <span className="text-ink">
                {bgMode === 'transparent' ? 'Alpha on' : bgMode === 'green' ? 'Key · green' : bgMode === 'magenta' ? 'Key · magenta' : 'Dark plate'}
              </span>
            </span>
          </div>
        </div>
      </header>

      {/* Workspace */}
      <main className="mx-auto grid w-full max-w-[1760px] grid-cols-1 gap-3 p-3 lg:p-4 min-[1120px]:grid-cols-[300px_minmax(0,1fr)_320px] 2xl:grid-cols-[320px_minmax(0,1fr)_340px]">
        {/* Left rail */}
        <aside className="order-2 flex flex-col gap-3 pb-8 min-[1120px]:order-1 min-[1120px]:max-h-[calc(100vh-11.5rem)] min-[1120px]:overflow-y-auto min-[1120px]:pr-0.5 panel-scroll rail-mask">
          <Panel
            title="Graphics"
            action={
              <span className="font-mono text-[9.5px] tabular-nums text-faint">
                {String(templateCount).padStart(2, '0')}
              </span>
            }
            bodyClassName="p-2"
          >
            <TemplateGallery active={config.template} onSelect={handleSelectTemplate} />
          </Panel>

          <ContentPanel
            config={config}
            patch={patch}
            avatarUrl={avatarUrl}
            onAvatarFile={handleAvatarFile}
            onRemoveAvatar={() => setAvatarUrl(null)}
            onReset={handleReset}
          />
        </aside>

        {/* Center stage */}
        <section className="order-1 flex min-w-0 flex-col gap-3 min-[1120px]:order-2">
          <Stage
            canvasRef={previewRef}
            bgMode={bgMode}
            onBgModeChange={setBgMode}
            playing={playing}
            onToggle={handleToggle}
            onReplay={handleReplay}
            time={time}
            duration={duration}
            onSeek={seek}
            soundPreset={config.soundPreset}
            onSoundPreset={(preset) => {
              soundEngine.init();
              patch({ soundPreset: preset });
            }}
            exporting={exporting}
            progress={progress}
            progressLabel={label}
            templateLabel={activeMeta.label}
            resolution={resolution}
            onAvatarFile={handleAvatarFile}
          />
        </section>

        {/* Right rail */}
        <aside className="order-3 flex flex-col gap-3 pb-8 min-[1120px]:max-h-[calc(100vh-11.5rem)] min-[1120px]:overflow-y-auto min-[1120px]:pl-0.5 panel-scroll rail-mask">
          <StylePanel config={config} patch={patch} />
          <ExportPanel
            exporting={exporting}
            progress={progress}
            label={label}
            resolution={resolution}
            duration={duration}
            bgMode={bgMode}
            onExport={exportVideo}
            onPng={exportPng}
          />
        </aside>
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 flex max-w-sm animate-toast-in items-start gap-2.5 rounded-card border border-hairline bg-ink px-3.5 py-2.5 text-canvas shadow-float"
        >
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70" />
          <p className="text-[11.5px] font-medium leading-snug">{toast}</p>
        </div>
      )}
    </div>
  );
}
