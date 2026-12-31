import type { Category } from './index';
/** The Graphite set: instrument cards on a soft shell, with the pill button. */
export const GRAPHITE: Partial<Record<Category, string>> = {
  core: `
graphite-pill-button|Pill button|graphite|graphite-buttons|PillButton|The main action with round ends, a lit edge and a soft lift on hover. Click it to see the working state.|graphite,loading state,hover lift|i||3.0.0
graphite-soft-pill|Soft pill|graphite|graphite-buttons|SoftPill|A white pill for second actions, with layered shadows in three sizes.|graphite,three sizes|i||3.0.0
graphite-icon-pills|Icon pills|graphite|graphite-buttons|IconPills|Round icon buttons for a composer. Each one names itself on hover and focus.|graphite,tooltips,toggle|i||3.0.0
graphite-split-pill|Split pill|graphite|graphite-buttons|SplitPill|The main action plus a menu of other ways to run it. The choice sticks.|graphite,menu|i||3.0.0
graphite-toggle-pill|Toggle pill|graphite|graphite-buttons|TogglePill|Follow and unfollow, with the label swapping in place.|graphite,toggle|i||3.0.0
graphite-count-pill|Count pill|graphite|graphite-buttons|CountPill|Approve one at a time. The badge counts what is left.|graphite,counter|i||3.0.0
graphite-hold-pill|Hold pill|graphite|graphite-buttons|HoldPill|For actions that cannot be undone. Hold for one second to confirm.|graphite,hold to confirm,keyboard|i||3.0.0
graphite-copy-pill|Copy pill|graphite|graphite-buttons|CopyPill|Copies a value and confirms in place.|graphite,clipboard|i||3.0.0
graphite-mode-pill|Mode pill|graphite|graphite-buttons|ModePill|A segmented choice that changes what the main button does.|graphite,segmented|i||3.0.0
graphite-suggestion-pills|Suggestion pills|graphite|graphite-buttons|SuggestionPills|Follow-up questions that fill the box when picked.|graphite,fills input|i||3.0.0
`,
  agents: `
graphite-status-capsule|Agent status capsule|graphite|graphite-agents|StatusCapsule|What one agent is doing right now. Pause it, resume it, run it again.|graphite,live,pause|i||3.0.0
graphite-agent-roster|Agent roster|graphite|graphite-agents|Roster|The team and their state. Pick an agent to see its current work.|graphite,selectable|i||3.0.0
graphite-agent-plan|Agent plan|graphite|graphite-agents|Plan|The steps an agent will take. Open a step, skip the ones you do not need.|graphite,expandable,skip steps|i||3.0.0
graphite-handoff|Handoff|graphite|graphite-agents|Handoff|One agent passes work to another with a note. Accept it or send it back.|graphite,accept or return|i||3.0.0
graphite-agent-board|Agent board|graphite|graphite-agents|Board|Work in three columns. Move a card from its menu.|graphite,move cards|i||3.0.0
graphite-agent-queue|Agent queue|graphite|graphite-agents|Queue|Jobs in the order they run. Reorder or remove them.|graphite,reorder|i||3.0.0
graphite-agent-switcher|Agent switcher|graphite|graphite-agents|Switcher|Choose who answers, with what each agent is good at.|graphite,dropdown|i||3.0.0
graphite-run-timeline|Run timeline|graphite|graphite-agents|RunTimeline|The last four runs as bars. Point at a part for its time.|graphite,hover detail|i||3.0.0
graphite-agent-heartbeat|Agent heartbeat|graphite|graphite-agents|Heartbeat|Live actions per minute. Pause the feed or switch the agent.|graphite,live chart|i||3.0.0
graphite-agent-org-chart|Agent org chart|graphite|graphite-agents|OrgChart|A lead and its team. Fold the team, pick an agent to see its day.|graphite,foldable|i||3.0.0
`,
  conversation: `
graphite-composer|Composer|graphite|graphite-conversation|Composer|Ask with files attached. Remove a file, add one, pick the mode, send.|graphite,attachments,modes|i||3.0.0
graphite-thinking-state|Thinking state|graphite|graphite-conversation|ThinkingState|What the agent does while you wait, with a live timer. Fold it when done.|graphite,live timer,foldable|i||3.0.0
graphite-ai-answer|AI answer|graphite|graphite-conversation|Answer|Citations sit in the text. Point at one to read its source, then rate the answer.|graphite,citations,feedback|i||3.0.0
graphite-follow-ups|Follow-up questions|graphite|graphite-conversation|FollowUps|Pick a question and it is asked. The list makes room for new ones.|graphite,clickable|i||3.0.0
graphite-message-actions|Message actions|graphite|graphite-conversation|MessageActions|Copy, retry and rate. A bad rating asks what went wrong.|graphite,retry,feedback|i||3.0.0
graphite-context-meter|Context meter|graphite|graphite-conversation|ContextMeter|How much the model can still read. Add or remove files and watch the room change.|graphite,toggle files|i||3.0.0
graphite-voice-session|Voice session|graphite|graphite-conversation|Voice|The level of your voice while the agent listens. Mute, type or stop.|graphite,animated|i||3.0.0
graphite-chat-thread|Chat thread|graphite|graphite-conversation|Thread|A short thread with a typing state. Reply and the agent answers.|graphite,typing state|i||3.0.0
graphite-code-answer|Code answer|graphite|graphite-conversation|CodeAnswer|Code in three languages. Switch tabs and copy the one you need.|graphite,tabs,copy|i||3.0.0
graphite-reasoning|Reasoning|graphite|graphite-conversation|Reasoning|A folded line that says how long the agent thought. Open it to read why.|graphite,foldable|i||3.0.0
`,
  approvals: `
graphite-ask-approval|Approval card|graphite|graphite-approvals|ApprovalCard|The agent asks before it acts, with the facts it will act on. Edit the subject, send or reject.|graphite,editable,undo|i||3.0.0
graphite-pay-approval|Pay approval|graphite|graphite-approvals|PayApproval|The agent held back one invoice. See why, include or skip each one, then hold to pay.|graphite,hold to pay,charts|i||3.0.0
graphite-change-review|Change review|graphite|graphite-approvals|ChangeReview|Accept or undo each edit the agent made to your text.|graphite,per change|i||3.0.0
graphite-clarify|Clarify|graphite|graphite-approvals|Clarify|The agent is unsure and offers its readings. Pick one or write your own.|graphite,choice|i||3.0.0
graphite-permission-request|Permission request|graphite|graphite-approvals|Permission|A tool wants access. Pick the scopes, then allow once, always, or deny.|graphite,scopes|i||3.0.0
graphite-claim-check|Claim check|graphite|graphite-approvals|ClaimCheck|Tick the claims you checked before the report goes out.|graphite,checklist,gate|i||3.0.0
graphite-undo-bar|Undo bar|graphite|graphite-approvals|UndoBar|The agent acted. You have ten seconds to take it back.|graphite,countdown|i||3.0.0
graphite-spend-cap|Spend cap|graphite|graphite-approvals|SpendCap|How much the agent may spend alone. Above the line it asks you.|graphite,slider|i||3.0.0
graphite-escalation|Escalation|graphite|graphite-approvals|Escalation|The agent hands a case to a person. Pick who takes it.|graphite,assign|i||3.0.0
graphite-signoff-chain|Sign-off chain|graphite|graphite-approvals|Signoff|Each person signs in turn. Sign your step and the next one is asked.|graphite,sequence|i||3.0.0
`,
  analytics: `
graphite-kpi-card|KPI card|graphite|graphite-analytics|Kpi|One number with its trend. Switch the period and point at the line.|graphite,periods,hover|i||3.0.0
graphite-token-mix|Token mix|graphite|graphite-analytics|TokenMix|What went in and what came out. Hide a kind from the legend to see the rest.|graphite,legend toggle|i||3.0.0
graphite-dot-bars|Dotted bars|graphite|graphite-analytics|DotBars|Cash left each quarter as dotted bars. Pick a bar to compare it with the one before.|graphite,selectable|i||3.0.0
graphite-cost-by-model|Cost by model|graphite|graphite-analytics|CostByModel|Spend per model as bars. Sort by cost or calls, open a row for the unit cost.|graphite,sortable|i||3.0.0
graphite-latency|Latency histogram|graphite|graphite-analytics|Latency|How long answers took. Point at a bin, drag the target.|graphite,slider,hover|i||3.0.0
graphite-heatmap|Activity heatmap|graphite|graphite-analytics|Heatmap|Runs by day and hour. Point at a cell for its count.|graphite,hover|i||3.0.0
graphite-outcome-ring|Outcome ring|graphite|graphite-analytics|OutcomeRing|How runs ended. Pick a slice or a row to see its share.|graphite,selectable|i||3.0.0
graphite-funnel|Funnel|graphite|graphite-analytics|Funnel|How many requests made it through each step, and where they dropped.|graphite,selectable|i||3.0.0
graphite-leaderboard|Agent leaderboard|graphite|graphite-analytics|Leaderboard|Agents ranked by a metric. Switch the metric and the order moves.|graphite,sortable|i||3.0.0
graphite-cache-gauge|Cache gauge|graphite|graphite-analytics|CacheGauge|Share of requests answered from the cache. Switch the range to compare.|graphite,ranges|i||3.0.0
`,
};
