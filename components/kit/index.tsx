'use client';
import type { ComponentType } from 'react';
import { ApprovalDemo } from './approval';
import { AgentAvatarDemo, AvatarDemo } from './avatar';
import { ButtonsDemo } from './buttons';
import { ComposerDemo } from './composer';
import { CropDemo } from './crop';
import { DealDemo } from './deal';
import { BranchNodeDemo } from './branch';
import { EvalDemo } from './evals';
import { InvestigationDemo } from './investigate';
import { LogStreamDemo } from './logs';
import { RunsTableDemo } from './runs';
import { TraceDemo } from './trace';
import { IntentDemo } from './intent';
import { PaletteDemo } from './palette';
import { TimeRingDemo } from './timering';
import { ReviewChainDemo, SendHoursDemo, SpendLimitDemo } from './limits';
import { ThinkingDemo } from './thinking';
import { UsageDemo } from './usage';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './kit.css';

/** Live demo for each library entry, keyed by entry id. */
export const DEMOS: Record<string, ComponentType> = {
  investigation: InvestigationDemo, 'run-inspector': TraceDemo, 'branch-node': BranchNodeDemo, 'runs-table': RunsTableDemo, 'log-stream': LogStreamDemo, 'eval-results': EvalDemo,
  'intent-readback': IntentDemo, 'palette-maker': PaletteDemo, 'smart-crop': CropDemo, 'time-ring': TimeRingDemo, negotiation: DealDemo,
  'action-buttons': ButtonsDemo, 'approval-card': ApprovalDemo, 'thinking-trail': ThinkingDemo, 'prompt-composer': ComposerDemo, 'usage-chart': UsageDemo, avatar: AvatarDemo, 'spend-limit': SpendLimitDemo, 'send-hours': SendHoursDemo, 'review-chain': ReviewChainDemo, 'agent-avatar': AgentAvatarDemo,
};
