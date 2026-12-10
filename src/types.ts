// ============================================================================
// Shared types for SnapMotion Studio
// ============================================================================

export type TemplateId =
  | 'subscribe-youtube'
  | 'subscribe-instagram'
  | 'subscribe-combo'
  | 'actions'
  | 'likeBurst'
  | 'counter'
  | 'notification'
  | 'comment'
  | 'kinetic'
  | 'lowerThird'
  | 'vinyl';

export type TemplateVariant = 'youtube' | 'instagram' | 'combo';

export type BgMode = 'transparent' | 'green' | 'magenta' | 'dark';
export type Resolution = '720p' | '1080p';
export type ExportFormat = 'webm' | 'mp4' | 'png';

export type CardTheme = 'dark' | 'light';
export type ShadowIntensity = 'none' | 'soft' | 'deep';
export type MotionStyle = 'slideUp' | 'popScale' | 'slideLeft' | 'springBounce';
export type FontStyle = 'sans' | 'serif' | 'geometric';
export type SoundPreset = 'full' | 'click' | 'sparkle' | 'mute';

export interface Config {
  template: TemplateId;

  // Content
  primaryText: string;
  handleText: string;
  secondaryText: string;
  showHandle: boolean;
  showSubtitle: boolean;
  ctaInitial: string;
  ctaClicked: string;

  // Element toggles
  showVerified: boolean;
  showBell: boolean;
  showCursor: boolean;

  // Palette
  cardTheme: CardTheme;
  cardBg: string;
  textColor: string;
  subTextColor: string;
  accentColor: string;
  secondaryAccent: string;
  clickedBtnBg: string;
  clickedBtnText: string;

  // Shape & motion
  borderRadius: number;
  shadowIntensity: ShadowIntensity;
  showCardBorder: boolean;
  fontStyle: FontStyle;
  animationStyle: MotionStyle;
  cardScale: number;
  speed: number;

  // Media & extras
  avatarZoom: number;
  particleDensity: number;
  countValue: number;
  countSuffix: string;
  soundPreset: SoundPreset;
}

export interface FrameArgs {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Current time in seconds. */
  time: number;
  /** Clip duration in seconds. */
  duration: number;
  config: Config;
  avatar: HTMLImageElement | null;
  bgMode: BgMode;
}

export type TemplateRenderer = (args: FrameArgs) => void;

export interface TemplateMeta {
  id: TemplateId;
  label: string;
  short: string;
  group: string;
  description: string;
  icon: string;
  gradient: string;
}

export type FieldKey = 'primaryText' | 'handleText' | 'secondaryText' | 'ctaInitial' | 'ctaClicked';

export interface FieldSlot {
  key: FieldKey;
  label: string;
  placeholder: string;
  multiline?: boolean;
}

export interface PalettePreset {
  id: string;
  label: string;
  swatch: [string, string];
  patch: Partial<Config>;
}
