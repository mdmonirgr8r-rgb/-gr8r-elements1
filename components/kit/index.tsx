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
import './gr/gr.css';
import { PillButtonDemo, SoftPillDemo, IconPillsDemo, SplitPillDemo, TogglePillDemo, CountPillDemo, HoldPillDemo, CopyPillDemo, ModePillDemo, SuggestionPillsDemo } from './gr/buttons';
import { StatusCapsuleDemo, RosterDemo, PlanDemo, BoardDemo, HandoffDemo, QueueDemo, SwitcherDemo, RunTimelineDemo, OrgChartDemo, HeartbeatDemo } from './gr/agents';
import { ComposerDemo2, ThinkingStateDemo, AnswerDemo, FollowUpsDemo, MessageActionsDemo, ContextMeterDemo, VoiceDemo, ThreadDemo, CodeAnswerDemo, ReasoningDemo } from './gr/convo';
import { ApprovalCardDemo, PayApprovalDemo, ChangeReviewDemo, ClarifyDemo, PermissionDemo, ClaimCheckDemo, UndoBarDemo, SpendCapDemo, EscalationDemo, SignoffDemo } from './gr/hitl';
import { KpiDemo, DotBarsDemo, TokenMixDemo, CostByModelDemo, LatencyDemo, OutcomeRingDemo, HeatmapDemo, FunnelDemo, LeaderboardDemo, CacheGaugeDemo } from './gr/analytics';


/** Live demo for each library entry, keyed by entry id. */
export const DEMOS: Record<string, ComponentType> = {
  'pill-button': PillButtonDemo,
  'soft-pill': SoftPillDemo,
  'icon-pills': IconPillsDemo,
  'split-pill': SplitPillDemo,
  'toggle-pill': TogglePillDemo,
  'count-pill': CountPillDemo,
  'hold-pill': HoldPillDemo,
  'copy-pill': CopyPillDemo,
  'mode-pill': ModePillDemo,
  'suggestion-pills': SuggestionPillsDemo,
  'status-capsule': StatusCapsuleDemo,
  'agent-roster': RosterDemo,
  'agent-plan': PlanDemo,
  'agent-board': BoardDemo,
  'handoff': HandoffDemo,
  'agent-queue': QueueDemo,
  'agent-switcher': SwitcherDemo,
  'run-timeline': RunTimelineDemo,
  'agent-org-chart': OrgChartDemo,
  'agent-heartbeat': HeartbeatDemo,
  'composer': ComposerDemo2,
  'thinking-state': ThinkingStateDemo,
  'ai-answer': AnswerDemo,
  'follow-ups': FollowUpsDemo,
  'message-actions': MessageActionsDemo,
  'context-meter': ContextMeterDemo,
  'voice-session': VoiceDemo,
  'chat-thread': ThreadDemo,
  'code-answer': CodeAnswerDemo,
  'reasoning': ReasoningDemo,
  'ask-approval': ApprovalCardDemo,
  'pay-approval': PayApprovalDemo,
  'change-review': ChangeReviewDemo,
  'clarify': ClarifyDemo,
  'permission-request': PermissionDemo,
  'claim-check': ClaimCheckDemo,
  'undo-bar': UndoBarDemo,
  'spend-cap': SpendCapDemo,
  'escalation': EscalationDemo,
  'signoff-chain': SignoffDemo,
  'kpi-card': KpiDemo,
  'dot-bars': DotBarsDemo,
  'token-mix': TokenMixDemo,
  'cost-by-model': CostByModelDemo,
  'latency': LatencyDemo,
  'outcome-ring': OutcomeRingDemo,
  'heatmap': HeatmapDemo,
  'funnel': FunnelDemo,
  'leaderboard': LeaderboardDemo,
  'cache-gauge': CacheGaugeDemo,
  investigation: InvestigationDemo, 'run-inspector': TraceDemo, 'branch-node': BranchNodeDemo, 'runs-table': RunsTableDemo, 'log-stream': LogStreamDemo, 'eval-results': EvalDemo,
  'intent-readback': IntentDemo, 'palette-maker': PaletteDemo, 'smart-crop': CropDemo, 'time-ring': TimeRingDemo, negotiation: DealDemo,
  'action-buttons': ButtonsDemo, 'approval-card': ApprovalDemo, 'thinking-trail': ThinkingDemo, 'prompt-composer': ComposerDemo, 'usage-chart': UsageDemo, avatar: AvatarDemo, 'spend-limit': SpendLimitDemo, 'send-hours': SendHoursDemo, 'review-chain': ReviewChainDemo, 'agent-avatar': AgentAvatarDemo,
};
