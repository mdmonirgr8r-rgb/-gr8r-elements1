/** The component library: sections hold categories, categories hold components. `planned` is the target size of each category. */
export interface Category { id: string; name: string; note: string; planned: number }
export interface Section { id: string; name: string; categories: Category[] }
export interface Entry { id: string; name: string; note: string; category: string; tags: string[]; wide?: boolean; height: number; isNew?: boolean; stage?: string; hidden?: boolean }

export const SECTIONS: Section[] = [
  { id: 'foundations', name: 'Foundations', categories: [
    { id: 'buttons', name: 'Buttons', note: 'Actions that show what they are doing.', planned: 24 },
    { id: 'avatars', name: 'Avatars', note: 'People and agents, with presence and state.', planned: 18 },
    { id: 'badges', name: 'Badges and tags', note: 'Short labels that carry status.', planned: 16 },
    { id: 'forms', name: 'Forms and inputs', note: 'Fields, pickers and validation.', planned: 32 },
    { id: 'navigation', name: 'Navigation', note: 'Menus, tabs and trees.', planned: 22 },
    { id: 'overlays', name: 'Overlays and menus', note: 'Popovers, dialogs and sheets.', planned: 20 },
    { id: 'feedback', name: 'Feedback and status', note: 'Toasts, banners and empty states.', planned: 18 },
  ] },
  { id: 'ai', name: 'AI and agents', categories: [
    { id: 'composer', name: 'Prompt and composer', note: 'Where people ask and attach.', planned: 25 },
    { id: 'chat', name: 'Chat and replies', note: 'Answers that arrive with their results.', planned: 30 },
    { id: 'thinking', name: 'Thinking and progress', note: 'Show work while it happens.', planned: 20 },
    { id: 'plans', name: 'Plans and tasks', note: 'Steps an agent takes, one by one.', planned: 24 },
    { id: 'intent', name: 'Understanding', note: 'What the agent heard, before it acts.', planned: 14 },
    { id: 'runs', name: 'Runs and traces', note: 'What an agent did, step by step.', planned: 20 },
    { id: 'automations', name: 'Automations', note: 'Triggers, branches and steps.', planned: 18 },
    { id: 'quality', name: 'Testing and quality', note: 'Evals, checks and regressions.', planned: 12 },
    { id: 'tools', name: 'Tool use', note: 'Calls, connectors and their output.', planned: 22 },
    { id: 'approvals', name: 'Approvals', note: 'Moments where a person decides.', planned: 18 },
    { id: 'limits', name: 'Limits and autonomy', note: 'What an agent may do without asking.', planned: 20 },
    { id: 'files', name: 'Files and results', note: 'What the work produced.', planned: 20 },
    { id: 'sources', name: 'Sources and citations', note: 'Where an answer came from.', planned: 16 },
    { id: 'voice', name: 'Voice', note: 'Listening, speaking and waveforms.', planned: 14 },
    { id: 'cost', name: 'Cost and context', note: 'Tokens, spend and limits.', planned: 16 },
  ] },
  { id: 'creative', name: 'Creative tools', categories: [
    { id: 'inspector', name: 'Inspector and controls', note: 'Precise values, scrubbed by hand.', planned: 24 },
    { id: 'canvas', name: 'Canvas and toolbars', note: 'Docks, tools and selection.', planned: 18 },
    { id: 'timeline', name: 'Timeline and motion', note: 'Keyframes, tracks and playback.', planned: 14 },
    { id: 'color', name: 'Color and type', note: 'Palettes, pairings and contrast.', planned: 16 },
    { id: 'media', name: 'Media', note: 'Images, video and audio players.', planned: 20 },
  ] },
  { id: 'data', name: 'Data and charts', categories: [
    { id: 'charts', name: 'Charts', note: 'Lines, bars, rings and maps.', planned: 40 },
    { id: 'metrics', name: 'Metrics and KPIs', note: 'Numbers that explain themselves.', planned: 16 },
    { id: 'tables', name: 'Tables and lists', note: 'Rows people can sort and act on.', planned: 14 },
    { id: 'logs', name: 'Logs and events', note: 'Streams people can filter and open.', planned: 10 },
  ] },
  { id: 'workspace', name: 'Workspace', categories: [
    { id: 'teamwork', name: 'Teamwork', note: 'Comments, mentions and handoffs.', planned: 18 },
    { id: 'calendar', name: 'Calendar and scheduling', note: 'Time, slots and reminders.', planned: 12 },
    { id: 'notifications', name: 'Notifications', note: 'Inboxes and activity feeds.', planned: 12 },
  ] },
  { id: 'commerce', name: 'Commerce', categories: [
    { id: 'pricing', name: 'Pricing and plans', note: 'Tiers, toggles and comparisons.', planned: 16 },
    { id: 'checkout', name: 'Checkout and money', note: 'Carts, payments and invoices.', planned: 18 },
  ] },
  { id: 'marketing', name: 'Marketing', categories: [
    { id: 'sections', name: 'Page sections', note: 'Heroes, features and footers.', planned: 30 },
    { id: 'effects', name: 'Effects', note: 'Light, depth and motion for pages.', planned: 12 },
  ] },
];

export const ENTRIES: Entry[] = [
  { id: 'investigation', name: 'Investigation feed', note: 'An agent works an alert in steps. Click any value to inspect it, fold the groups, and act on the cause it finds.', category: 'runs', tags: ['Live', 'Clickable values'], height: 640, isNew: true },
  { id: 'run-inspector', name: 'Run inspector', note: 'Every step of one run with timing, retries and outputs. Switch to the timing view, copy values, approve or rerun.', category: 'runs', tags: ['Expandable', 'Timing view'], height: 640, isNew: true },
  { id: 'branch-node', name: 'Branch node', note: 'A rule-based branch for an automation builder. Pick missing steps, add rules and test a sample to watch its path.', category: 'automations', tags: ['Canvas', 'Testable'], wide: true, height: 600, isNew: true },
  { id: 'runs-table', name: 'Runs table', note: 'Recent agent runs with live durations. Filter, search, sort, open a row to see its steps and retry failures in bulk.', category: 'tables', tags: ['Sortable', 'Bulk actions'], wide: true, height: 640, isNew: true },
  { id: 'log-stream', name: 'Live logs', note: 'A log tail for one service. Toggle levels, search with highlights, pause the stream and open a line for its fields.', category: 'logs', tags: ['Streaming', 'Searchable'], height: 600, isNew: true },
  { id: 'eval-results', name: 'Eval results', note: 'Test results for a prompt change against the last version. Open a case to see the diff, rerun failures, then ship.', category: 'quality', tags: ['Diff', 'Gate'], height: 640, isNew: true },
  { id: 'intent-readback', name: 'Intent readback', note: 'The agent reads your request back as facts. Hover a fact to find its words, change it and the sentence changes too.', category: 'intent', tags: ['Interactive'], height: 600, isNew: false, hidden: true },
  { id: 'negotiation', name: 'Negotiation tracker', note: 'Offers and counteroffers move along one price line. The agent stops at your limit and hands you the decision.', category: 'checkout', tags: ['Interactive', 'Animated'], height: 600, isNew: false, hidden: true },
  { id: 'time-ring', name: 'Team time ring', note: 'Each ring is one working day on a 24 hour clock. Turn the hand to see who is around, or let it find the best hour.', category: 'calendar', tags: ['Interactive', 'Photo avatars'], wide: true, height: 460, isNew: false, hidden: true },
  { id: 'palette-maker', name: 'Palette maker', note: 'Pick a mood for five colors with contrast scores. Lock the ones you like, shuffle the rest and see them in use.', category: 'color', tags: ['Interactive', 'Copy as CSS'], height: 600, isNew: false, hidden: true },
  { id: 'smart-crop', name: 'Smart crop', note: 'The subject is found once and every size crops around it. Drag the focus point to change what matters.', category: 'media', tags: ['Interactive', 'Keyboard'], height: 600, isNew: false, hidden: true },
  { id: 'spend-limit', name: 'Spending limit', note: 'Drag across last quarter\'s bills to set what an agent pays alone. The count below updates as you go.', category: 'limits', tags: ['Interactive', 'Keyboard'], height: 400, isNew: false, hidden: true },
  { id: 'send-hours', name: 'Sending hours', note: 'Paint the hours an agent may send, or start from a preset.', category: 'limits', tags: ['Interactive', 'Drag to paint'], height: 400, isNew: false, hidden: true },
  { id: 'review-chain', name: 'Review chain', note: 'Pick who checks each size of payment, and whether one or all of them must approve.', category: 'limits', tags: ['Interactive', 'Photo avatars'], height: 460, isNew: false, hidden: true },
  { id: 'action-buttons', name: 'Action buttons', note: 'Buttons that show their work. Generate fills with progress, Delete asks twice, Send picks a time.', category: 'buttons', tags: ['Interactive', '9 variants'], height: 520, isNew: false, hidden: true },
  { id: 'approval-card', name: 'Approval card', note: 'An agent asks before it spends. Hold to pay, letting go cancels, and undo stays open for five seconds.', category: 'approvals', tags: ['Interactive', 'Keyboard'], height: 560, isNew: false, hidden: true },
  { id: 'thinking-trail', name: 'Thinking trail', note: 'Each step appears as the agent takes it, then folds away behind a cited answer.', category: 'thinking', tags: ['Interactive', 'Animated'], height: 560, isNew: false, hidden: true },
  { id: 'prompt-composer', name: 'Prompt composer', note: 'Context as chips, Ask or Build mode, a model picker and dictation that types for you.', category: 'composer', tags: ['Interactive', 'Voice'], height: 440, isNew: false, hidden: true },
  { id: 'usage-chart', name: 'Usage chart', note: 'Daily tokens you can scrub by hand, with the context window broken down underneath.', category: 'cost', tags: ['Interactive', 'Chart'], height: 560, isNew: false, hidden: true },
  { id: 'avatar', name: 'Avatar', note: 'Photos with an initials fallback, presence, a group that spreads on hover, a speaking ring and a hover card.', category: 'avatars', tags: ['Interactive', '2 shapes'], height: 600, isNew: false, hidden: true },
  { id: 'agent-avatar', name: 'Agent avatar', note: 'One orb, five states. It slows down when resting and speeds up when it works.', category: 'avatars', tags: ['Interactive', 'Animated'], height: 440, isNew: false, hidden: true },
];

export const CATEGORIES = SECTIONS.flatMap((s) => s.categories.map((c) => ({ ...c, section: s.id })));
export const PLANNED = CATEGORIES.reduce((n, c) => n + c.planned, 0);
export const SHOWN = ENTRIES.filter((e) => !e.hidden);
export const designedIn = (category: string) => SHOWN.filter((e) => e.category === category);
export const isEntry = (id: string) => ENTRIES.some((e) => e.id === id);
