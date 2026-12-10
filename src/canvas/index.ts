// ============================================================================
// Template registry + frame dispatcher
// ============================================================================

import type { FrameArgs, TemplateId, TemplateRenderer } from '../types';
import { paintBackground } from './background';
import { renderSubscribeCard } from './templates/subscribe';
import { renderSocialActions } from './templates/actions';
import { renderLikeBurst } from './templates/likeBurst';
import { renderFollowerCounter } from './templates/counter';
import { renderNotification } from './templates/notification';
import { renderCommentThread } from './templates/comment';
import { renderKineticType } from './templates/kinetic';
import { renderLowerThird } from './templates/lowerThird';
import { renderNowPlaying } from './templates/vinyl';

export const RENDERERS: Record<TemplateId, TemplateRenderer> = {
  'subscribe-youtube': renderSubscribeCard,
  'subscribe-instagram': renderSubscribeCard,
  'subscribe-combo': renderSubscribeCard,
  actions: renderSocialActions,
  likeBurst: renderLikeBurst,
  counter: renderFollowerCounter,
  notification: renderNotification,
  comment: renderCommentThread,
  kinetic: renderKineticType,
  lowerThird: renderLowerThird,
  vinyl: renderNowPlaying
};

export function renderFrame(args: FrameArgs) {
  paintBackground(args.ctx, args.width, args.height, args.bgMode, args.config.accentColor);
  RENDERERS[args.config.template](args);
}
