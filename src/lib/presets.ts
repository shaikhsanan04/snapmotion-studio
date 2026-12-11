// ============================================================================
// Presets: base config, per-template defaults, palettes, fields, sound cues
// ============================================================================

import type {
  Config,
  FieldSlot,
  PalettePreset,
  PartDef,
  TemplateId,
  TemplateMeta
} from '../types';

export const BASE_DURATION = 4;

export const BASE_CONFIG: Config = {
  template: 'subscribe-youtube',

  parts: {},

  primaryText: 'Your Name Here',
  handleText: '@yourhandle',
  secondaryText: '1.80k Subscribers',
  showHandle: true,
  showSubtitle: true,
  ctaInitial: 'Subscribe',
  ctaClicked: 'Subscribed',

  showVerified: false,
  showBell: true,
  showCursor: true,

  cardTheme: 'dark',
  cardBg: '#09090b',
  textColor: '#ffffff',
  subTextColor: '#a1a1aa',
  accentColor: '#ef4444',
  secondaryAccent: '#fb7185',
  clickedBtnBg: '#27272a',
  clickedBtnText: '#e4e4e7',

  borderRadius: 28,
  shadowIntensity: 'soft',
  showCardBorder: true,
  fontStyle: 'sans',
  animationStyle: 'slideUp',
  cardScale: 1,
  speed: 1,

  avatarZoom: 1,
  particleDensity: 0.75,
  countValue: 128400,
  countSuffix: '',
  soundPreset: 'full'
};

export const TEMPLATE_ORDER: TemplateId[] = [
  'subscribe-youtube',
  'subscribe-instagram',
  'subscribe-combo',
  'actions',
  'likeBurst',
  'counter',
  'notification',
  'comment',
  'kinetic',
  'lowerThird',
  'vinyl'
];

export const TEMPLATES: Record<TemplateId, TemplateMeta> = {
  'subscribe-youtube': {
    id: 'subscribe-youtube',
    label: 'YouTube Subscribe Button',
    short: 'YouTube',
    group: 'Subscribe & follow',
    description: 'A subscribe card with avatar, handle, subscriber count, a click ripple and a ringing bell.',
    icon: 'youtube',
    gradient: 'from-red-500 to-orange-500'
  },
  'subscribe-instagram': {
    id: 'subscribe-instagram',
    label: 'Instagram Follow Card',
    short: 'Instagram',
    group: 'Subscribe & follow',
    description: 'An editorial follow card with a rotating story ring and a Follow to Following interaction.',
    icon: 'instagram',
    gradient: 'from-amber-400 via-pink-500 to-purple-600'
  },
  'subscribe-combo': {
    id: 'subscribe-combo',
    label: 'Dual Subscribe Badge',
    short: 'Combo',
    group: 'Subscribe & follow',
    description: 'A verified creator badge that combines YouTube and Instagram calls to action.',
    icon: 'layers',
    gradient: 'from-rose-500 to-fuchsia-600'
  },
  actions: {
    id: 'actions',
    label: 'Social Action Bar',
    short: 'Actions',
    group: 'Engagement',
    description: 'A staggered like, comment, share and save bar with a heart tap and floating +1.',
    icon: 'heart',
    gradient: 'from-rose-500 to-violet-500'
  },
  likeBurst: {
    id: 'likeBurst',
    label: 'Like Burst',
    short: 'Like Burst',
    group: 'Engagement',
    description: 'A glossy heart with shockwave rings, confetti particles and a live like counter.',
    icon: 'zap',
    gradient: 'from-pink-500 to-orange-400'
  },
  counter: {
    id: 'counter',
    label: 'Follower Counter',
    short: 'Counter',
    group: 'Engagement',
    description: 'A hero follower count-up with a growth sparkline, verified profile and avatar cluster.',
    icon: 'trending',
    gradient: 'from-emerald-500 to-cyan-500'
  },
  notification: {
    id: 'notification',
    label: 'Notification Toast',
    short: 'Notification',
    group: 'Messages',
    description: 'A drop-in alert with a ringing bell, unread dot and follow-back button.',
    icon: 'bell',
    gradient: 'from-violet-500 to-fuchsia-500'
  },
  comment: {
    id: 'comment',
    label: 'Comment Thread',
    short: 'Comment',
    group: 'Messages',
    description: 'A typing indicator, message reveal, heart reaction and reply bubble.',
    icon: 'message',
    gradient: 'from-indigo-500 to-blue-500'
  },
  kinetic: {
    id: 'kinetic',
    label: 'Kinetic Headline',
    short: 'Kinetic',
    group: 'Titles & audio',
    description: 'A per-letter headline reveal with an accent underline and scrolling marquee.',
    icon: 'type',
    gradient: 'from-orange-500 to-pink-500'
  },
  lowerThird: {
    id: 'lowerThird',
    label: 'Lower Third',
    short: 'Lower Third',
    group: 'Titles & audio',
    description: 'A gradient lower third with name, role and tag for interviews and vlogs.',
    icon: 'captions',
    gradient: 'from-indigo-500 to-violet-500'
  },
  vinyl: {
    id: 'vinyl',
    label: 'Now Playing Badge',
    short: 'Now Playing',
    group: 'Titles & audio',
    description: 'A spinning vinyl, tonearm, floating notes and live equaliser for audio clips.',
    icon: 'music',
    gradient: 'from-cyan-400 to-fuchsia-500'
  }
};

export const TEMPLATE_DEFAULTS: Record<TemplateId, Partial<Config>> = {
  'subscribe-youtube': {
    primaryText: 'Your Name Here',
    handleText: '@yourhandle',
    secondaryText: '1.80k Subscribers',
    showHandle: true,
    showSubtitle: true,
    ctaInitial: 'Subscribe',
    ctaClicked: 'Subscribed',
    showVerified: false,
    showBell: true,
    showCursor: true,
    cardTheme: 'dark',
    cardBg: '#09090b',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#ef4444',
    secondaryAccent: '#fb7185',
    clickedBtnBg: '#27272a',
    clickedBtnText: '#e4e4e7',
    borderRadius: 28,
    animationStyle: 'slideUp',
    fontStyle: 'sans',
    cardScale: 1
  },
  'subscribe-instagram': {
    primaryText: 'Instagram',
    handleText: '@mayarinaudo',
    secondaryText: '24.5k Followers',
    showHandle: true,
    showSubtitle: true,
    ctaInitial: 'Follow',
    ctaClicked: 'Following',
    showVerified: false,
    showBell: false,
    showCursor: true,
    cardTheme: 'light',
    cardBg: '#ffffff',
    textColor: '#18181b',
    subTextColor: '#52525b',
    accentColor: '#3b82f6',
    secondaryAccent: '#a855f7',
    clickedBtnBg: '#f4f4f5',
    clickedBtnText: '#18181b',
    borderRadius: 28,
    animationStyle: 'slideUp',
    fontStyle: 'serif',
    cardScale: 1
  },
  'subscribe-combo': {
    primaryText: 'Alex Rivera',
    handleText: '@alexrivera',
    secondaryText: 'Subscribe & Follow',
    showHandle: true,
    showSubtitle: true,
    ctaInitial: 'Follow & Sub',
    ctaClicked: 'Connected',
    showVerified: true,
    showBell: true,
    showCursor: true,
    cardTheme: 'dark',
    cardBg: '#111116',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#e11d48',
    secondaryAccent: '#a855f7',
    clickedBtnBg: '#27272a',
    clickedBtnText: '#ffffff',
    borderRadius: 32,
    animationStyle: 'springBounce',
    fontStyle: 'sans',
    cardScale: 1
  },
  actions: {
    primaryText: 'Engage with every post',
    handleText: '@alexrivera',
    secondaryText: '12.4k followers',
    showHandle: true,
    showSubtitle: true,
    showVerified: false,
    showBell: true,
    showCursor: true,
    cardTheme: 'dark',
    cardBg: '#101014',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#f43f5e',
    secondaryAccent: '#a855f7',
    borderRadius: 34,
    animationStyle: 'springBounce',
    fontStyle: 'sans',
    cardScale: 1,
    particleDensity: 0.8
  },
  likeBurst: {
    primaryText: 'Alex Rivera',
    handleText: '@alexrivera',
    secondaryText: 'on your latest reel',
    showHandle: true,
    showSubtitle: true,
    showVerified: false,
    showBell: false,
    showCursor: false,
    cardTheme: 'dark',
    cardBg: '#0b0b10',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#f43f5e',
    secondaryAccent: '#fb923c',
    animationStyle: 'springBounce',
    fontStyle: 'sans',
    cardScale: 1,
    particleDensity: 0.85,
    countValue: 12800
  },
  counter: {
    primaryText: 'Alex Rivera',
    handleText: '@alexrivera',
    secondaryText: '+12.4% this week',
    showHandle: true,
    showSubtitle: true,
    showVerified: true,
    showBell: true,
    showCursor: false,
    cardTheme: 'dark',
    cardBg: '#09090b',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#6366f1',
    secondaryAccent: '#22d3ee',
    borderRadius: 32,
    animationStyle: 'slideUp',
    fontStyle: 'sans',
    cardScale: 1,
    countValue: 128400
  },
  notification: {
    primaryText: 'Alex Rivera',
    handleText: 'Instagram',
    secondaryText: 'started following you',
    ctaInitial: 'Follow back',
    ctaClicked: 'Following',
    showHandle: true,
    showSubtitle: true,
    showVerified: true,
    showBell: true,
    showCursor: true,
    cardTheme: 'dark',
    cardBg: '#18181b',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#a855f7',
    secondaryAccent: '#ec4899',
    borderRadius: 28,
    animationStyle: 'springBounce',
    fontStyle: 'sans',
    cardScale: 1
  },
  comment: {
    primaryText: 'Alex Rivera',
    handleText: 'This edit is insane 🔥',
    secondaryText: 'Thanks for the love 💜',
    showHandle: true,
    showSubtitle: true,
    showVerified: false,
    showBell: false,
    showCursor: false,
    cardTheme: 'dark',
    cardBg: '#101014',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#6366f1',
    secondaryAccent: '#a855f7',
    borderRadius: 28,
    animationStyle: 'springBounce',
    fontStyle: 'sans',
    cardScale: 1
  },
  kinetic: {
    primaryText: 'Create. Post. Repeat.',
    handleText: '@snapmotion',
    secondaryText: 'New drop every Friday',
    showHandle: true,
    showSubtitle: true,
    showVerified: true,
    showBell: false,
    showCursor: false,
    cardTheme: 'dark',
    cardBg: '#09090b',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#f97316',
    secondaryAccent: '#ec4899',
    animationStyle: 'popScale',
    fontStyle: 'geometric',
    cardScale: 1
  },
  lowerThird: {
    primaryText: 'Alex Rivera',
    handleText: '@alexrivera',
    secondaryText: 'Motion Designer & Creator',
    ctaInitial: 'Subscribe',
    showHandle: true,
    showSubtitle: true,
    showVerified: true,
    showBell: false,
    showCursor: false,
    cardTheme: 'dark',
    cardBg: '#09090b',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#6366f1',
    secondaryAccent: '#8b5cf6',
    borderRadius: 26,
    animationStyle: 'slideLeft',
    fontStyle: 'sans',
    cardScale: 1
  },
  vinyl: {
    primaryText: 'Midnight Motion',
    handleText: 'Alex Rivera',
    secondaryText: 'SnapMotion Sessions',
    showHandle: true,
    showSubtitle: true,
    showVerified: false,
    showBell: false,
    showCursor: false,
    cardTheme: 'dark',
    cardBg: '#101014',
    textColor: '#ffffff',
    subTextColor: '#a1a1aa',
    accentColor: '#22d3ee',
    secondaryAccent: '#a855f7',
    animationStyle: 'popScale',
    fontStyle: 'sans',
    cardScale: 1
  }
};

export const TEMPLATE_FIELDS: Record<TemplateId, FieldSlot[]> = {
  'subscribe-youtube': [
    { key: 'primaryText', label: 'Channel / Creator name', placeholder: 'Your Name Here' },
    { key: 'handleText', label: 'Username (@handle)', placeholder: '@yourhandle' },
    { key: 'secondaryText', label: 'Subscribers line', placeholder: '1.80k Subscribers' },
    { key: 'ctaInitial', label: 'Button text', placeholder: 'Subscribe' },
    { key: 'ctaClicked', label: 'Clicked text', placeholder: 'Subscribed' }
  ],
  'subscribe-instagram': [
    { key: 'primaryText', label: 'Profile name', placeholder: 'Instagram' },
    { key: 'handleText', label: 'Username (@handle)', placeholder: '@yourhandle' },
    { key: 'secondaryText', label: 'Followers line', placeholder: '24.5k Followers' },
    { key: 'ctaInitial', label: 'Button text', placeholder: 'Follow' },
    { key: 'ctaClicked', label: 'Clicked text', placeholder: 'Following' }
  ],
  'subscribe-combo': [
    { key: 'primaryText', label: 'Creator name', placeholder: 'Alex Rivera' },
    { key: 'handleText', label: 'Username (@handle)', placeholder: '@alexrivera' },
    { key: 'secondaryText', label: 'Tagline', placeholder: 'Subscribe & Follow' },
    { key: 'ctaInitial', label: 'Button text', placeholder: 'Follow & Sub' },
    { key: 'ctaClicked', label: 'Clicked text', placeholder: 'Connected' }
  ],
  actions: [
    { key: 'primaryText', label: 'Headline', placeholder: 'Engage with every post' },
    { key: 'handleText', label: 'Handle', placeholder: '@alexrivera' },
    { key: 'secondaryText', label: 'Followers line', placeholder: '12.4k followers' }
  ],
  likeBurst: [
    { key: 'primaryText', label: 'Creator name', placeholder: 'Alex Rivera' },
    { key: 'handleText', label: 'Handle', placeholder: '@alexrivera' },
    { key: 'secondaryText', label: 'Caption', placeholder: 'on your latest reel' }
  ],
  counter: [
    { key: 'primaryText', label: 'Profile name', placeholder: 'Alex Rivera' },
    { key: 'handleText', label: 'Handle', placeholder: '@alexrivera' },
    { key: 'secondaryText', label: 'Growth line', placeholder: '+12.4% this week' }
  ],
  notification: [
    { key: 'primaryText', label: 'Sender name', placeholder: 'Alex Rivera' },
    { key: 'handleText', label: 'App name', placeholder: 'Instagram' },
    { key: 'secondaryText', label: 'Message', placeholder: 'started following you' },
    { key: 'ctaInitial', label: 'Button text', placeholder: 'Follow back' },
    { key: 'ctaClicked', label: 'After tap', placeholder: 'Following' }
  ],
  comment: [
    { key: 'primaryText', label: 'Sender name', placeholder: 'Alex Rivera' },
    { key: 'handleText', label: 'Message', placeholder: 'This edit is insane 🔥' },
    { key: 'secondaryText', label: 'Your reply', placeholder: 'Thanks for the love 💜' }
  ],
  kinetic: [
    { key: 'primaryText', label: 'Headline', placeholder: 'Create. Post. Repeat.' },
    { key: 'handleText', label: 'Handle', placeholder: '@snapmotion' },
    { key: 'secondaryText', label: 'Marquee text', placeholder: 'New drop every Friday' }
  ],
  lowerThird: [
    { key: 'primaryText', label: 'Name', placeholder: 'Alex Rivera' },
    { key: 'handleText', label: 'Handle', placeholder: '@alexrivera' },
    { key: 'secondaryText', label: 'Role / Title', placeholder: 'Motion Designer & Creator' },
    { key: 'ctaInitial', label: 'Tag text', placeholder: 'Subscribe' }
  ],
  vinyl: [
    { key: 'primaryText', label: 'Track title', placeholder: 'Midnight Motion' },
    { key: 'handleText', label: 'Artist', placeholder: 'Alex Rivera' },
    { key: 'secondaryText', label: 'Album / Session', placeholder: 'SnapMotion Sessions' }
  ]
};

export const PALETTES: PalettePreset[] = [
  {
    id: 'youtube',
    label: 'YouTube',
    swatch: ['#ef4444', '#09090b'],
    patch: {
      cardTheme: 'dark',
      cardBg: '#09090b',
      textColor: '#ffffff',
      subTextColor: '#a1a1aa',
      accentColor: '#ef4444',
      secondaryAccent: '#fb7185',
      clickedBtnBg: '#27272a',
      clickedBtnText: '#e4e4e7'
    }
  },
  {
    id: 'instagram',
    label: 'Instagram',
    swatch: ['#3b82f6', '#ffffff'],
    patch: {
      cardTheme: 'light',
      cardBg: '#ffffff',
      textColor: '#18181b',
      subTextColor: '#52525b',
      accentColor: '#3b82f6',
      secondaryAccent: '#a855f7',
      clickedBtnBg: '#f4f4f5',
      clickedBtnText: '#18181b'
    }
  },
  {
    id: 'neon',
    label: 'Neon Punch',
    swatch: ['#d946ef', '#0b0b14'],
    patch: {
      cardTheme: 'dark',
      cardBg: '#0b0b14',
      textColor: '#f4f4f5',
      subTextColor: '#a1a1aa',
      accentColor: '#d946ef',
      secondaryAccent: '#22d3ee',
      clickedBtnBg: '#1f1f2e',
      clickedBtnText: '#ffffff'
    }
  },
  {
    id: 'sunset',
    label: 'Sunset',
    swatch: ['#fb7185', '#1b0d14'],
    patch: {
      cardTheme: 'dark',
      cardBg: '#1b0d14',
      textColor: '#fff7ed',
      subTextColor: '#f5c6a5',
      accentColor: '#fb7185',
      secondaryAccent: '#fbbf24',
      clickedBtnBg: '#2c1a24',
      clickedBtnText: '#fff7ed'
    }
  },
  {
    id: 'mono',
    label: 'Mono',
    swatch: ['#fafafa', '#0a0a0a'],
    patch: {
      cardTheme: 'dark',
      cardBg: '#0a0a0a',
      textColor: '#fafafa',
      subTextColor: '#a1a1aa',
      accentColor: '#fafafa',
      secondaryAccent: '#71717a',
      clickedBtnBg: '#262626',
      clickedBtnText: '#fafafa'
    }
  },
  {
    id: 'mint',
    label: 'Studio Mint',
    swatch: ['#0d9488', '#f0fdf9'],
    patch: {
      cardTheme: 'light',
      cardBg: '#f0fdf9',
      textColor: '#052e2b',
      subTextColor: '#475569',
      accentColor: '#0d9488',
      secondaryAccent: '#22c55e',
      clickedBtnBg: '#ccfbf1',
      clickedBtnText: '#052e2b'
    }
  }
];

export interface SoundCue {
  pop: number;
  click?: number;
  bell?: number;
  sparkle?: number;
}

export const SOUND_CUES: Record<TemplateId, SoundCue> = {
  'subscribe-youtube': { pop: 0.08, click: 0.46, bell: 0.5 },
  'subscribe-instagram': { pop: 0.08, click: 0.46, bell: 0.5 },
  'subscribe-combo': { pop: 0.08, click: 0.46, bell: 0.5 },
  actions: { pop: 0.1, click: 0.48 },
  likeBurst: { pop: 0.18, sparkle: 0.24 },
  counter: { pop: 0.1, sparkle: 0.78 },
  notification: { pop: 0.12, bell: 0.34, click: 0.84 },
  comment: { pop: 0.1, click: 0.58 },
  kinetic: { pop: 0.1 },
  lowerThird: { pop: 0.14, click: 0.52 },
  vinyl: { pop: 0.12, sparkle: 0.42 }
};

export const TEMPLATE_TOGGLES: Record<TemplateId, Array<'verified' | 'bell' | 'cursor'>> = {
  'subscribe-youtube': ['verified', 'bell', 'cursor'],
  'subscribe-instagram': ['verified', 'bell', 'cursor'],
  'subscribe-combo': ['verified', 'bell', 'cursor'],
  actions: ['bell', 'cursor'],
  likeBurst: ['verified'],
  counter: ['verified', 'bell'],
  notification: ['verified', 'cursor'],
  comment: [],
  kinetic: ['verified'],
  lowerThird: ['verified'],
  vinyl: []
};

// ---------------------------------------------------------------------------
// Per-element customization
// ---------------------------------------------------------------------------
// Every template exposes the parts it is built from. The Elements panel renders
// this list, and renderers read the matching overrides via src/canvas/parts.ts.

export const TEMPLATE_PARTS: Record<TemplateId, PartDef[]> = {
  'subscribe-youtube': [
    { id: 'name', label: 'Creator name', group: 'Text', colorKey: 'textColor' },
    { id: 'subtitle', label: 'Handle & stats line', group: 'Text', colorKey: 'subTextColor' },
    { id: 'buttonLabel', label: 'Button label', group: 'Text', defaultColor: '#ffffff' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'button', label: 'Button fill', group: 'Controls', colorKey: 'accentColor' },
    { id: 'bell', label: 'Notification bell', group: 'Controls', colorKey: 'subTextColor', toggleKey: 'showBell' },
    { id: 'badge', label: 'Verified badge', group: 'Controls', toggleKey: 'showVerified' },
    { id: 'cursor', label: 'Animated cursor', group: 'Controls', toggleKey: 'showCursor' }
  ],
  'subscribe-instagram': [
    { id: 'name', label: 'Profile name', group: 'Text', colorKey: 'textColor' },
    { id: 'subtitle', label: 'Handle & stats line', group: 'Text', colorKey: 'subTextColor' },
    { id: 'buttonLabel', label: 'Button label', group: 'Text', defaultColor: '#ffffff' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'button', label: 'Button fill', group: 'Controls', colorKey: 'accentColor' },
    { id: 'bell', label: 'Notification bell', group: 'Controls', colorKey: 'subTextColor', toggleKey: 'showBell' },
    { id: 'badge', label: 'Verified badge', group: 'Controls', toggleKey: 'showVerified' },
    { id: 'cursor', label: 'Animated cursor', group: 'Controls', toggleKey: 'showCursor' }
  ],
  'subscribe-combo': [
    { id: 'name', label: 'Creator name', group: 'Text', colorKey: 'textColor' },
    { id: 'subtitle', label: 'Handle & stats line', group: 'Text', colorKey: 'subTextColor' },
    { id: 'buttonLabel', label: 'Button label', group: 'Text', defaultColor: '#ffffff' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'button', label: 'Button fill', group: 'Controls', colorKey: 'accentColor' },
    { id: 'bell', label: 'Notification bell', group: 'Controls', colorKey: 'subTextColor', toggleKey: 'showBell' },
    { id: 'badge', label: 'Verified badge', group: 'Controls', toggleKey: 'showVerified' },
    { id: 'cursor', label: 'Animated cursor', group: 'Controls', toggleKey: 'showCursor' }
  ],
  actions: [
    { id: 'headline', label: 'Headline', group: 'Text', colorKey: 'subTextColor' },
    { id: 'like', label: 'Like button', group: 'Text', colorKey: 'textColor', textDefault: 'LIKE' },
    { id: 'comment', label: 'Comment button', group: 'Text', colorKey: 'textColor', textDefault: 'COMMENT' },
    { id: 'share', label: 'Share button', group: 'Text', colorKey: 'textColor', textDefault: 'SHARE' },
    { id: 'save', label: 'Save button', group: 'Text', colorKey: 'textColor', textDefault: 'SAVE' },
    { id: 'footer', label: 'Handle & followers', group: 'Text', colorKey: 'subTextColor' },
    { id: 'particles', label: 'Click particles', group: 'Details', colorKey: 'accentColor' },
    { id: 'bell', label: 'Notification bell', group: 'Controls', colorKey: 'subTextColor', toggleKey: 'showBell' },
    { id: 'cursor', label: 'Animated cursor', group: 'Controls', toggleKey: 'showCursor' }
  ],
  likeBurst: [
    { id: 'handle', label: 'Handle pill', group: 'Text', colorKey: 'subTextColor' },
    { id: 'count', label: 'Like count', group: 'Text', colorKey: 'textColor' },
    { id: 'likesLabel', label: 'Count label', group: 'Text', colorKey: 'accentColor', textDefault: 'LIKES' },
    { id: 'caption', label: 'Caption', group: 'Text', colorKey: 'subTextColor' },
    { id: 'heart', label: 'Heart', group: 'Controls', colorKey: 'accentColor' },
    { id: 'particles', label: 'Confetti & sparkles', group: 'Details', colorKey: 'accentColor' }
  ],
  counter: [
    { id: 'name', label: 'Profile name', group: 'Text', colorKey: 'textColor' },
    { id: 'handle', label: 'Handle', group: 'Text', colorKey: 'subTextColor' },
    { id: 'number', label: 'Count-up number', group: 'Text', colorKey: 'textColor' },
    {
      id: 'followersLabel',
      label: 'Number label',
      group: 'Text',
      colorKey: 'accentColor',
      textDefault: 'FOLLOWERS'
    },
    { id: 'growth', label: 'Growth pill', group: 'Text', defaultColor: '#22c55e' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'cluster', label: 'Avatar cluster', group: 'Media' },
    { id: 'sparkline', label: 'Growth sparkline', group: 'Details', colorKey: 'accentColor' },
    { id: 'badge', label: 'Verified badge', group: 'Controls', toggleKey: 'showVerified' },
    { id: 'bell', label: 'Notification bell', group: 'Controls', colorKey: 'subTextColor', toggleKey: 'showBell' }
  ],
  notification: [
    { id: 'appName', label: 'App name', group: 'Text', colorKey: 'subTextColor' },
    { id: 'timestamp', label: 'Timestamp', group: 'Text', colorKey: 'subTextColor', textDefault: 'now' },
    { id: 'name', label: 'Sender name', group: 'Text', colorKey: 'textColor' },
    { id: 'message', label: 'Message', group: 'Text', colorKey: 'subTextColor' },
    { id: 'buttonLabel', label: 'Button label', group: 'Text', defaultColor: '#ffffff' },
    { id: 'appIcon', label: 'App icon', group: 'Media', colorKey: 'accentColor' },
    { id: 'button', label: 'Follow-back button', group: 'Controls', colorKey: 'accentColor' },
    { id: 'unreadDot', label: 'Unread dot', group: 'Details', defaultColor: '#ef4444' },
    { id: 'cursor', label: 'Animated cursor', group: 'Controls', toggleKey: 'showCursor' }
  ],
  comment: [
    { id: 'name', label: 'Sender name', group: 'Text', colorKey: 'textColor' },
    { id: 'timestamp', label: 'Timestamp', group: 'Text', colorKey: 'subTextColor', textDefault: 'now' },
    { id: 'message', label: 'Comment text', group: 'Text', colorKey: 'textColor' },
    { id: 'replyText', label: 'Reply text', group: 'Text', defaultColor: '#ffffff' },
    { id: 'seen', label: 'Seen status', group: 'Text', colorKey: 'subTextColor', textDefault: 'Seen just now' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'reaction', label: 'Heart reaction', group: 'Controls', colorKey: 'accentColor' },
    { id: 'replyBubble', label: 'Reply bubble', group: 'Controls', colorKey: 'accentColor' }
  ],
  kinetic: [
    { id: 'headline', label: 'Headline', group: 'Text', colorKey: 'textColor' },
    { id: 'handle', label: 'Handle pill', group: 'Text', colorKey: 'textColor' },
    { id: 'marquee', label: 'Marquee strip', group: 'Text', colorKey: 'textColor' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'underline', label: 'Accent underline', group: 'Controls', colorKey: 'accentColor' },
    { id: 'rings', label: 'Orbit rings', group: 'Details', colorKey: 'accentColor' },
    { id: 'badge', label: 'Verified badge', group: 'Controls', toggleKey: 'showVerified' }
  ],
  lowerThird: [
    { id: 'name', label: 'Name', group: 'Text', defaultColor: '#ffffff' },
    { id: 'handle', label: 'Handle', group: 'Text', defaultColor: '#ffffff' },
    { id: 'role', label: 'Role / title', group: 'Text', defaultColor: '#ffffff' },
    { id: 'tagLabel', label: 'Tag label', group: 'Text', colorKey: 'accentColor' },
    { id: 'avatar', label: 'Avatar', group: 'Media' },
    { id: 'bar', label: 'Lower-third bar', group: 'Controls', colorKey: 'accentColor' },
    { id: 'rule', label: 'Accent rule', group: 'Controls', colorKey: 'accentColor' },
    { id: 'tag', label: 'Tag pill', group: 'Controls', defaultColor: '#0b0b12' },
    { id: 'badge', label: 'Verified badge', group: 'Controls', toggleKey: 'showVerified' }
  ],
  vinyl: [
    { id: 'track', label: 'Track title', group: 'Text', colorKey: 'textColor' },
    { id: 'artist', label: 'Artist & session', group: 'Text', colorKey: 'subTextColor' },
    { id: 'pill', label: 'Player pill', group: 'Controls', colorKey: 'cardBg' },
    { id: 'playButton', label: 'Play button', group: 'Controls', colorKey: 'accentColor' },
    { id: 'eq', label: 'Equaliser', group: 'Details', colorKey: 'accentColor' },
    { id: 'notes', label: 'Floating notes', group: 'Details', colorKey: 'accentColor' }
  ]
};

export const SHOW_COUNT_FIELDS: TemplateId[] = ['counter', 'likeBurst'];

export function buildConfig(template: TemplateId, previous?: Config): Config {
  const base = previous
    ? {
        ...BASE_CONFIG,
        ...TEMPLATE_DEFAULTS[template],
        speed: previous.speed,
        soundPreset: previous.soundPreset,
        avatarZoom: previous.avatarZoom,
        particleDensity: previous.particleDensity,
        template
      }
    : { ...BASE_CONFIG, ...TEMPLATE_DEFAULTS[template], template };

  // Template-specific text scaling niceties
  if (template === 'counter' || template === 'likeBurst') {
    base.countValue = previous?.countValue ?? TEMPLATE_DEFAULTS[template].countValue ?? 128400;
  }
  return base;
}
