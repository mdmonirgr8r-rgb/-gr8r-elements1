'use client';
import type { ComponentType } from 'react';
import { ApprovalDemo } from './approval';
import { AgentAvatarDemo, AvatarDemo } from './avatar';
import { ButtonsDemo } from './buttons';
import { ComposerDemo } from './composer';
import { CropDemo } from './crop';
import { DealDemo } from './deal';
import { IntentDemo } from './intent';
import { PaletteDemo } from './palette';
import { TimeRingDemo } from './timering';
import { ReviewChainDemo, SendHoursDemo, SpendLimitDemo } from './limits';
import { ThinkingDemo } from './thinking';
import { UsageDemo } from './usage';
import '@fontsource-variable/inter';
import './kit.css';

/** Live demo for each library entry, keyed by entry id. */
export const DEMOS: Record<string, ComponentType> = {
  'intent-readback': IntentDemo, 'palette-maker': PaletteDemo, 'smart-crop': CropDemo, 'time-ring': TimeRingDemo, negotiation: DealDemo,
  'action-buttons': ButtonsDemo, 'approval-card': ApprovalDemo, 'thinking-trail': ThinkingDemo, 'prompt-composer': ComposerDemo, 'usage-chart': UsageDemo, avatar: AvatarDemo, 'spend-limit': SpendLimitDemo, 'send-hours': SendHoursDemo, 'review-chain': ReviewChainDemo, 'agent-avatar': AgentAvatarDemo,
};
