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

export interface PartStyle {
  /** Hex colour override. Empty or missing means "use the template default". */
  color?: string;
  /** Size multiplier applied to this part. 1 = template default. */
  scale?: number;
  /** Hide this single element without touching the rest of the graphic. */
  hidden?: boolean;
  /** Override the built-in micro-copy for labels that are not content fields. */
  text?: string;
}

export type PartStyles = Record<string, PartStyle>;

export type PartGroup = 'Text' | 'Media' | 'Controls' | 'Details';

export interface PartDef {
  id: string;
  label: string;
  group: PartGroup;
  /** Config colour used as the swatch default and renderer fallback. */
  colorKey?:
    | 'cardBg'
    | 'textColor'
    | 'subTextColor'
    | 'accentColor'
    | 'secondaryAccent'
    | 'clickedBtnBg'
    | 'clickedBtnText';
  defaultColor?: string;
  /** Fixed copy that can be edited directly from the Elements panel. */
  textDefault?: string;
  /** Existing Config boolean that controls this part, when one exists. */
  toggleKey?: 'showHandle' | 'showSubtitle' | 'showVerified' | 'showBell' | 'showCursor';
  /** Set to false for parts that must always stay visible. */
  canHide?: boolean;
}

export interface Config {
  template: TemplateId;

  // Per-element overrides (colour, size, visibility, micro-copy)
  parts: PartStyles;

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
