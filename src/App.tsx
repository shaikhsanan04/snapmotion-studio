import { useCallback, useEffect, useRef, useState } from 'react';
import { Moon, Sun, Sparkles } from 'lucide-react';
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

export default function App() {
  const [darkUi, setDarkUi] = useState(true);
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

  return (
    <div
      id="studio"
      className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100"
      onPointerDown={() => soundEngine.init()}
    >
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-[1720px] items-center gap-3 px-3 lg:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-pink-500 text-white shadow-lg shadow-indigo-600/25">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-black tracking-tight">SnapMotion</span>
                <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
                  Studio
                </span>
              </div>
              <p className="hidden text-[10px] text-zinc-400 sm:block">
                Social motion graphics, rendered locally
              </p>
            </div>
          </div>

          <div className="hidden min-w-0 flex-1 items-center justify-center gap-2 md:flex">
            <span className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[10.5px] font-bold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className={`h-2 w-2 rounded-full bg-gradient-to-br ${activeMeta.gradient}`} />
              {activeMeta.label}
            </span>
            <span className="hidden truncate text-[10.5px] text-zinc-400 lg:block">{activeMeta.description}</span>
          </div>

          <nav aria-label="Site" className="hidden shrink-0 items-center gap-0.5 lg:flex">
            <a
              href="/#learn-more"
              className="rounded-lg px-2 py-1.5 text-[11px] font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              Guide
            </a>
            <a
              href="/about/"
              className="rounded-lg px-2 py-1.5 text-[11px] font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              About
            </a>
            <a
              href="/contact/"
              className="rounded-lg px-2 py-1.5 text-[11px] font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              Contact
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <select
              value={resolution}
              onChange={(event) => setResolution(event.target.value as Resolution)}
              aria-label="Export resolution"
              className="cursor-pointer rounded-lg border border-zinc-200 bg-zinc-50/70 px-2 py-1.5 text-[10.5px] font-bold text-zinc-600 outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <option value="720p">720p · 60fps</option>
              <option value="1080p">1080p · 60fps</option>
            </select>

            <button
              type="button"
              onClick={() => setDarkUi((value) => !value)}
              title={darkUi ? 'Switch to light UI' : 'Switch to dark UI'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50/70 text-zinc-500 transition-colors hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              {darkUi ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
          </div>
        </div>
      </header>

      {/* Workspace */}
      <main className="mx-auto grid w-full max-w-[1720px] grid-cols-1 gap-3 p-3 lg:p-5 min-[1120px]:grid-cols-[298px_minmax(0,1fr)_318px] 2xl:grid-cols-[318px_minmax(0,1fr)_338px]">
        {/* Left rail */}
        <aside className="order-2 flex flex-col gap-3 min-[1120px]:order-1 min-[1120px]:max-h-[calc(100vh-6rem)] min-[1120px]:overflow-y-auto min-[1120px]:pr-0.5 panel-scroll">
          <Panel title="Graphics" icon={<Sparkles className="h-3.5 w-3.5" />}>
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
        <aside className="order-3 flex flex-col gap-3 min-[1120px]:max-h-[calc(100vh-6rem)] min-[1120px]:overflow-y-auto min-[1120px]:pl-0.5 panel-scroll">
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
        <div className="fixed bottom-4 right-4 z-50 flex max-w-sm animate-toast-in items-start gap-2.5 rounded-xl border border-indigo-400/30 bg-indigo-600 px-3.5 py-2.5 text-white shadow-2xl">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-[11.5px] font-medium leading-snug">{toast}</p>
        </div>
      )}
    </div>
  );
}
