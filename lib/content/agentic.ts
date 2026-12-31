import type { IconName } from '@/components/graphite/icons';
import { MORE } from './agentic-more';

/** The AI UI agentic component library: the Graphite cards in components/graphite. */
export const CATEGORIES = {
  agents: 'Agents', workflow: 'Workflow', memory: 'Memory', tools: 'Tools and apps', voice: 'Voice', research: 'Research', code: 'Code',
  data: 'Data', schedule: 'Schedule', inbox: 'Inbox', safety: 'Safety', evals: 'Evals and cost', docs: 'Documents', settings: 'Settings', money: 'Money',
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_ICON: Record<Category, IconName> = {
  agents: 'robot', workflow: 'workflow', memory: 'brain', tools: 'plug', voice: 'microphone', research: 'globe', code: 'code',
  data: 'database', schedule: 'calendar', inbox: 'inbox', safety: 'shield', evals: 'gauge', docs: 'file-text', settings: 'sliders', money: 'coins',
};
/** One line on what each group is for, shown above its cards. */
export const CATEGORY_ABOUT: Record<Category, string> = {
  agents: 'Talk to an agent and watch it work.',
  workflow: 'Wire steps together and see how past runs went.',
  memory: 'What the agent keeps about people, and how much room it has left.',
  tools: 'The apps an agent can reach, what it sends and how often.',
  voice: 'Calls, transcripts and the voice the agent speaks in.',
  research: 'Answers built from sources you can open and check.',
  code: 'Reviews, commands and tests run by a coding agent.',
  data: 'Plain questions about your data, and what stands out in it.',
  schedule: 'When the agent works, what is coming up and what to prepare.',
  inbox: 'Mail sorted, summed up and answered, with you pressing send.',
  safety: 'Rules, masking and risk checks that keep a person in charge.',
  evals: 'How well the agent does, what it costs and how fast it is.',
  docs: 'Long files read, pulled apart and compared.',
  settings: 'Limits and looks for the agent and its cards.',
  money: 'Payments and forecasts an agent prepares for you to approve.',
};

/** A number a person can change in the preview. `name` is the property it sets. */
export interface Control { name: string; label: string; min: number; max: number; step: number; value: number; unit?: string }
export interface Prop { name: string; type: string; value?: string; about: string }
export interface Notes { responsive: string; a11y: string; motion: string; keys?: Record<string, string>; use: string }
export interface LibraryItem {
  /** Used for favorites and collections. */
  id: string;
  /** Used in addresses. */
  slug: string;
  name: string;
  /** The React component and the file it lives in. */
  component: string;
  note: string;
  category: Category;
  group: string;
  icon: IconName;
  /** How much sand: the whole picture, only while something happens, or none. */
  sand: 'Full' | 'A little';
  /** Shown wide on a desktop. */
  wide?: boolean;
  /** The work it does is a demo, not tied to a real model or server. */
  simulated?: string;
  props: Prop[];
  controls?: Control[];
  notes: Notes;
  words: string;
}

const ACCENT: Prop = { name: 'accent', type: 'string', about: 'Any CSS colour. Recolours this card only. Set --gx-brand on a parent to recolour every card.' };
const MOTION = 'Sand pours in when the card first appears, flies off under the pointer and slides back. Everything stays still with reduced motion.';
type Raw = Omit<LibraryItem, 'id' | 'group' | 'words'>;
const RAW: Raw[] = [
  {
    slug: 'assistant', name: 'Assistant', component: 'AssistantCard', category: 'agents', icon: 'message-sparkle', sand: 'A little',
    note: 'A chat over your own files. It shows each step while it thinks, then folds them away behind the answer.',
    simulated: 'The answers come from a small function inside the card. Swap reply() for a call to your own model.',
    props: [ACCENT],
    notes: {
      responsive: 'The chat scrolls inside its well and the composer stays below it. Under 430 px wide the header wraps and the chart under an answer shows every other quarter.',
      a11y: 'The conversation is a log, so new answers are read out. Sources are buttons that open a preview, and every icon button has a name.',
      motion: 'Answers arrive word by word and the steps shimmer while they run. With reduced motion the words still arrive, the light stays still.',
      keys: { Enter: 'Send the question', Escape: 'Close the file preview', Tab: 'Move between sources, suggestions and the composer' },
      use: 'Use it where people ask questions about data they own. Keep the suggestions to questions the files can answer.',
    },
  },
  {
    slug: 'approval', name: 'Approval', component: 'ApprovalCard', category: 'agents', icon: 'shield-check', sand: 'A little',
    note: 'An agent asks before it spends. Pick a payment to see what the agent checked and what you paid before, then hold to pay.',
    controls: [{ name: 'balance', label: 'Balance', min: 6000, max: 40000, step: 100, value: 18600, unit: '$' }],
    props: [
      { name: 'payments', type: 'Payment[]', value: 'Three samples', about: 'Each has to, due, amount, past (the last five payments) and checks. A flag says why a person should look first, and flagged payments start switched off.' },
      { name: 'balance', type: 'number', value: '18600', about: 'Money in the account before paying, for the line Left after.' },
      { name: 'onApprove', type: '(chosen: Payment[]) => void', about: 'Called once the eight seconds to undo are over.' },
      { name: 'onDecline', type: '() => void', about: 'Called when the person declines.' },
      ACCENT,
    ],
    notes: {
      responsive: 'Payments sit in a row of tabs. Under 430 px wide the totals take a row of their own and the buttons share the row below.',
      a11y: 'Each payment says its amount and whether it will be paid. Hold to pay works with Enter or Space held down, and the result is announced.',
      motion: 'The hold button fills as you press. After paying, a ring counts down the time to undo.',
      keys: { 'Enter or Space, held': 'Pay', Tab: 'Move between payments, the switch and the buttons' },
      use: 'Use it for anything an agent may not do alone, such as money leaving. Always leave time to undo.',
    },
  },
  {
    slug: 'agent-run', name: 'Agent run', component: 'AgentCard', category: 'agents', icon: 'robot', sand: 'Full',
    note: 'An agent at work: every step adds a dune in its own colour. Pick a dune to open its step.',
    simulated: 'The run is a timer inside the card. Feed it the steps of your own agent.',
    props: [ACCENT],
    notes: {
      responsive: 'The dunes take the width of the card. Under 430 px wide the percentage ring tucks in at the right edge.',
      a11y: 'Each dune is a button that opens its step. The state is written in words beside the pause button.',
      motion: 'The run starts when the card is on screen and pauses when it leaves. A front line marks where the agent is.',
      keys: { 'Enter or Space': 'Open the step of a dune' },
      use: 'Use it to show a long task while it runs, so people can see what is done and what is next.',
    },
  },
  {
    slug: 'workflow', name: 'Workflow', component: 'FlowCard', category: 'workflow', icon: 'workflow', sand: 'Full', wide: true,
    note: 'A workflow you can rewire. Pull a cable out and the power goes; plug it in and the node lights up.',
    props: [ACCENT],
    notes: {
      responsive: 'Nodes stand side by side from 880 px. Below that they stack, with sources on top and outputs at the bottom, and the cables run down.',
      a11y: 'Every plug is a button that says where it is connected. Nodes move with the arrow keys from their grip.',
      motion: 'Sand runs along live cables. Plugging in sends a spark round the node. Sparks and running sand stop with reduced motion.',
      keys: { 'Enter or Space on a plug': 'Move it to the next socket', 'Arrow keys on a grip': 'Move the node' },
      use: 'Use it where people connect sources to decisions and outputs. Keep it to a handful of nodes.',
    },
  },
  {
    slug: 'runs', name: 'Runs', component: 'RunsCard', category: 'workflow', icon: 'list', sand: 'Full',
    note: 'Every past run as a column of sand. Pick one to see where the time went, and run a failed one again.',
    simulated: 'Run again replays a sound run. Connect it to your own runner.',
    props: [
      { name: 'runs', type: 'Run[]', value: 'Twenty December runs', about: 'Each has day and times for its steps. A failed run names the step and why.' },
      ACCENT,
    ],
    notes: {
      responsive: 'Columns get thinner as the card narrows. Under 430 px wide the header wraps and the Show switch takes the full row.',
      a11y: 'Each column is a button that says its day and how long it took or that it failed.',
      motion: 'A run played again fills its steps in turn.',
      keys: { 'Enter or Space': 'Open a run' },
      use: 'Use it to find slow or failed runs at a glance. Coral always comes with the reason.',
    },
  },
  {
    slug: 'spending-limit', name: 'Spending limit', component: 'LimitCard', category: 'settings', icon: 'coins', sand: 'Full',
    note: 'A monthly spending limit for agents. Sand shows what is gone, what is safe and where the warning starts.',
    controls: [{ name: 'spent', label: 'Spent', min: 0, max: 450, step: 1, value: 186, unit: '$' }, { name: 'today', label: 'Day of the month', min: 1, max: 31, step: 1, value: 14 }],
    props: [
      { name: 'spent', type: 'number', value: '186', about: 'Money used so far this month.' },
      { name: 'today', type: 'number', value: '14', about: 'Day of the month, for the pace.' },
      { name: 'month', type: 'string', value: 'January', about: 'Name of the month in the sentences.' },
      ACCENT,
    ],
    notes: {
      responsive: 'The slider stays full width. Under 430 px wide the At the limit switch keeps its size and the Warn slider narrows.',
      a11y: 'The limit is a real range input with its amount as text. Plus and minus buttons change it in steps of 10.',
      motion: 'Sand shifts between used, safe and warning as you drag.',
      keys: { 'Arrow keys': 'Change the limit by 10' },
      use: 'Use it wherever agents spend money or tokens. Say what happens at the limit in plain words.',
    },
  },
  {
    slug: 'appearance', name: 'Appearance', component: 'AppearanceCard', category: 'settings', icon: 'sliders', sand: 'A little',
    note: 'Appearance settings that change the card itself as you go. Listen with onChange to apply them to your app.',
    props: [{ name: 'onChange', type: '(next: Appearance) => void', about: 'Called with theme, color, text, corners, sand and still on every change.' }],
    notes: {
      responsive: 'Every setting keeps one row. Under 430 px wide the accent dots get smaller and closer together.',
      a11y: 'Theme and accent are radio groups, sliders are range inputs and Keep still is a switch.',
      motion: 'The small chat at the top shows every change at once. Keep still stops its sand.',
      keys: { 'Arrow keys': 'Pick within a radio group or move a slider' },
      use: 'Use it for personal settings. Show the change right away instead of a save button.',
    },
  },
  {
    slug: 'allocation', name: 'Allocation', component: 'AllocationCard', category: 'settings', icon: 'pie-chart', sand: 'Full',
    note: 'Portfolio weights as a ring. Every grain keeps its place on the circle, so only the borders move when the grouping changes.',
    controls: [{ name: 'total', label: 'Portfolio, millions', min: 10, max: 900, step: 0.1, value: 248.6, unit: '$' }],
    props: [
      { name: 'data', type: 'Record<string, Slice[]>', value: 'Sector, Region, Size', about: 'One list of [name, weight %, change %] for each grouping.' },
      { name: 'total', type: 'number', value: '248.6', about: 'Size of the portfolio in millions.' },
      ACCENT,
    ],
    notes: {
      responsive: 'The ring stays round and shrinks with the card. Under 430 px wide the grouping switch takes a full row under the title.',
      a11y: 'Rows are buttons. Focus or hover lights the slice and names it in the middle of the ring.',
      motion: MOTION,
      keys: { Tab: 'Move between rows' },
      use: 'Use it for shares of a whole, five slices or fewer.',
    },
  },
  {
    slug: 'fair-value', name: 'Fair value', component: 'ValuationCard', category: 'money', icon: 'trending-up', sand: 'Full', wide: true,
    note: 'Value per share against the discount rate, with the working shown beside it.',
    props: [ACCENT],
    notes: {
      responsive: 'The working stands beside the chart on a wide card. Under 600 px wide it moves below the chart.',
      a11y: 'The rate is a range input with its value as text, and each step of the working opens as a button.',
      motion: MOTION,
      keys: { 'Arrow keys on the ruler': 'Change the rate by 0.1%' },
      use: 'Use it where one assumption drives a value, and show the working next to the answer.',
    },
  },
  {
    slug: 'sensitivity', name: 'Sensitivity', component: 'SensitivityCard', category: 'money', icon: 'grid', sand: 'Full',
    note: 'Two assumptions in one table. More sand in a cell means a share is worth more.',
    props: [ACCENT],
    notes: {
      responsive: 'The grid keeps nine columns and narrows with the card. Under 430 px wide the case switch takes a full row.',
      a11y: 'The table is one group: arrow keys move between cells and each cell says its rate, growth and value.',
      motion: MOTION,
      keys: { 'Arrow keys': 'Move between cells' },
      use: 'Use it to show how sure a number is when two inputs move together.',
    },
  },
  {
    slug: 'monte-carlo', name: 'Monte Carlo', component: 'MonteCarloCard', category: 'money', icon: 'area-chart', sand: 'Full',
    note: 'Spread of simulated values. Every grain is one run, dropped onto its result.',
    props: [ACCENT],
    notes: {
      responsive: 'Bins narrow with the card. Under 430 px wide the runs switch takes a full row and the axis tightens.',
      a11y: 'The target is a range input. The odds above and below it are written as numbers.',
      motion: 'Runs pour through a spout and pegs into their bins. Changing the number of runs pours again.',
      keys: { 'Arrow keys on the ruler': 'Move the target by $1' },
      use: 'Use it to show a range of outcomes instead of one number.',
    },
  },
  {
    slug: 'revenue', name: 'Revenue', component: 'RevenueCard', category: 'money', icon: 'bar-chart', sand: 'Full',
    note: 'Quarterly revenue. The chosen bar runs out below into what it was spent on.',
    props: [
      { name: 'quarters', type: 'Quarter[]', value: 'Twelve sample quarters', about: 'Pass twelve: the last eight are shown, the first four give the change on the year.' },
      ACCENT,
    ],
    notes: {
      responsive: 'Bars narrow with the card. Under 430 px wide the quarter labels get smaller.',
      a11y: 'Each bar is a button with its quarter and amount. The split below is written as numbers.',
      motion: 'Sand runs from the bar into cost of sales, running costs and cash, then comes to rest.',
      keys: { Tab: 'Move between quarters' },
      use: 'Use it to answer where the money went, not only how much came in.',
    },
  },
  {
    slug: 'order-book', name: 'Order book', component: 'DepthCard', category: 'money', icon: 'scale', sand: 'Full',
    note: 'Cumulative order book around the mid, with the nearest prices listed below.',
    props: [ACCENT],
    notes: {
      responsive: 'The two sides of the ladder stand side by side. Under 430 px wide the range switch takes a full row and the axis tightens.',
      a11y: 'The distance from the mid is a range input that reads out the size at that price.',
      motion: MOTION,
      keys: { 'Arrow keys on the ruler': 'Move the reading' },
      use: 'Use it for depth around one price. Teal for buyers and coral for sellers, always with their names.',
    },
  },
];

export const AGENTIC: LibraryItem[] = [...RAW, ...MORE].map((r) => ({ ...r, id: `graphite-${r.slug}`, group: CATEGORIES[r.category], words: `${r.name} ${r.note} ${r.component} ${CATEGORIES[r.category]} graphite agentic card component`.toLowerCase() }));
export const bySlug = new Map(AGENTIC.map((i) => [i.slug, i]));

/** Every word has to appear. A name that begins with the words comes first. */
export function find(q: string, list = AGENTIC) {
  const t = q.trim().toLowerCase(), w = t.split(/\s+/).filter(Boolean);
  if (!w.length) return list;
  const rank = (i: LibraryItem) => { const n = i.name.toLowerCase(); return n === t ? 0 : n.startsWith(t) ? 1 : 2; };
  return list.filter((i) => w.every((x) => i.words.includes(x))).sort((a, b) => rank(a) - rank(b));
}
