import type { LibraryItem } from './agentic';

type Raw = Omit<LibraryItem, 'id' | 'group' | 'words'>;
const ACCENT = { name: 'accent', type: 'string', about: 'Any CSS colour. Recolours this card only. Set --gx-brand on a parent to recolour every card.' };
const STILL = 'Rows fade in once. Nothing moves on its own, and everything stays still with reduced motion.';
const SAND = 'Sand pours in when the card first appears, flies off under the pointer and slides back. Everything stays still with reduced motion.';
const LIST = 'Rows keep a 52 px height so they are easy to tap. Under 430 px wide the header control moves under the title.';

/** One entry in the catalog, written short: name, component, group, icon, what it is, then the notes. */
const item = (slug: string, name: string, component: string, category: LibraryItem['category'], icon: LibraryItem['icon'], note: string, notes: LibraryItem['notes'], more: Partial<Raw> = {}): Raw => ({
  slug, name, component, category, icon, note, sand: 'A little', props: [ACCENT], notes, ...more,
});

/** The cards added in the second round: eleven groups, three cards each. */
export const MORE: Raw[] = [
  item('memory', 'Memory', 'MemoryCard', 'memory', 'brain', 'What the agent remembers about you. Forget any line, undo it for five seconds, or pause memory.', {
    responsive: LIST, a11y: 'Each memory has a forget button that names it. Undo is announced. The pause control is a switch.', motion: STILL,
    keys: { Tab: 'Move between memories', 'Enter on the bin': 'Forget that memory' }, use: 'Use it wherever an agent keeps facts about a person. Always show where each fact came from.',
  }, { props: [{ name: 'memories', type: 'Memory[]', value: 'Five sample memories', about: 'Each has text, kind, where it came from and an icon.' }, { name: 'onForget', type: '(m: Memory) => void', about: 'Called once the undo time is over.' }, ACCENT] }),
  item('context-window', 'Context window', 'ContextCard', 'memory', 'layers', 'How full the agent\u2019s working memory is, what fills it, and a button that folds old turns into a summary.', {
    responsive: 'The meter legend wraps under 430 px. The bars keep their height.', a11y: 'The meter has a written split below it. The compact button says what it keeps.', motion: SAND,
    use: 'Use it in long chats or coding sessions, before the agent starts to forget.',
  }, { sand: 'Full', props: [{ name: 'system', type: 'number', value: '12', about: 'Thousands of tokens of instructions.' }, { name: 'files', type: 'number', value: '38', about: 'Thousands of tokens of attached files.' }, ACCENT] }),
  item('recall', 'Recall', 'RecallCard', 'memory', 'search', 'Search what the agent remembers. Each result shows how close it is, and the open one shows the exact words.', {
    responsive: LIST, a11y: 'The match bar has a written percentage. Results are buttons; the open one is marked.', motion: STILL,
    use: 'Use it to let people check what an agent will draw on before it answers.',
  }),

  item('tool-call', 'Tool call', 'ToolCallCard', 'tools', 'plug', 'An agent asks to call a tool. See exactly what it will send, allow it once, and watch the call go through.', {
    responsive: 'Key and value stack under 430 px.', a11y: 'Progress is announced as it moves. Allow and Deny are plain buttons with clear names.', motion: 'Steps tick over while the call runs. Nothing moves with reduced motion.',
    use: 'Use it for any call that changes something outside the chat: money, mail, records.',
  }, { simulated: 'The call is a timed demo. Connect onAllow to your own tool runner.' }),
  item('permissions', 'Permissions', 'PermissionsCard', 'tools', 'key', 'Which apps the agent may use, and whether it asks first. Three clear choices per app.', {
    responsive: 'Under 430 px the three choices move under the app name.', a11y: 'Each app is a radio group named after the app.', motion: STILL,
    keys: { 'Arrow keys': 'Move between choices', Tab: 'Next app' }, use: 'Use it in settings, next to where people connect their apps.',
  }),
  item('tool-usage', 'Tool usage', 'UsageCard', 'tools', 'activity', 'How much the agent leans on each tool: calls per day in sand, errors, and the daily limit.', {
    responsive: 'The figures sit in a row and shrink with the card.', a11y: 'Figures are written out. The limit meter has a legend.', motion: SAND,
    use: 'Use it to spot a tool that is called too often, or failing.',
  }, { sand: 'Full' }),

  item('voice', 'Voice', 'VoiceCard', 'voice', 'microphone', 'A live voice call with the agent: its voice as sand, the words as they are said, and controls a thumb can reach.', {
    responsive: 'Call controls stay at the bottom and keep 44 px targets on phones.', a11y: 'Captions are a live region. Mute and speaker say their state.', motion: 'The sand follows the voice. With reduced motion it stays flat and only captions change.',
    use: 'Use it for voice agents on the phone or the web. Always show captions.',
  }, { sand: 'Full', simulated: 'The voice is simulated. Feed it the levels from your audio stream.' }),
  item('transcript', 'Transcript', 'TranscriptCard', 'voice', 'file-mic', 'A call written out by speaker. Search it, and tap any line to jump the recording there.', {
    responsive: LIST, a11y: 'The timeline is a slider with the time read out. Each line is a button that names its speaker and time.', motion: STILL,
    keys: { 'Arrow keys on the timeline': 'Move 5 seconds' }, use: 'Use it after calls, next to the recording.',
  }),
  item('voices', 'Voices', 'VoicesCard', 'voice', 'voice-wave', 'Pick the agent\u2019s voice. Play a sample, see its rhythm in sand, and set how fast it talks.', {
    responsive: LIST, a11y: 'Voices are a radio group. Each play button names its voice.', motion: SAND,
    use: 'Use it in voice settings. Let people hear a voice before they choose it.',
  }, { simulated: 'Samples are simulated. Pass your own audio to the play buttons.' }),

  item('research', 'Research', 'ResearchCard', 'research', 'globe', 'Deep research as it happens: each source the agent opens, what it kept, what it threw away, then the answer.', {
    responsive: LIST, a11y: 'Each source says if it was kept or skipped, in words. New sources are announced.', motion: 'Sources tick in one by one. With reduced motion they still appear, without the fade.',
    use: 'Use it when an answer takes more than a few seconds to find. Show what was thrown away, not only what was kept.',
  }, { simulated: 'Sources come in on a timer. Connect it to your research agent.' }),
  item('citations', 'Citations', 'CitationsCard', 'research', 'quote', 'An answer with its sources inline. Point at a number to see the exact words it rests on.', {
    responsive: 'The source list wraps to one column under 430 px.', a11y: 'Each number is a button that names its source. The open one is pressed.', motion: STILL,
    use: 'Use it for any answer that rests on outside sources.',
  }),
  item('compare-sources', 'Compare sources', 'SourcesCard', 'research', 'scale', 'Where sources agree and where they do not, claim by claim, so a disputed point is plain at a glance.', {
    responsive: 'Under 430 px the source names shorten to their first letters.', a11y: 'A real table: each cell says agrees, disagrees or does not say.', motion: STILL,
    use: 'Use it when sources conflict. Never show agreement by colour alone.',
  }),

  item('code-review', 'Code review', 'ReviewCard', 'code', 'code', 'An agent\u2019s code review: the change, a note on the lines that matter, and a fix you can apply.', {
    responsive: 'Lines scroll sideways inside the card; the card itself never scrolls.', a11y: 'Each note is a button on its line that says bug or suggestion and the line number.', motion: STILL,
    use: 'Use it in pull requests or coding agents. Keep notes short and say what breaks.',
  }),
  item('terminal', 'Terminal', 'TerminalCard', 'code', 'terminal', 'Commands the agent runs in a sandbox, one by one, with output and timing. Pause it at any time.', {
    responsive: 'Output wraps on phones so nothing is cut off.', a11y: 'The output is a log region. Failed lines are marked in words, not only red.', motion: 'A cursor blinks while a command runs. It stays still with reduced motion.',
    use: 'Use it when an agent runs code for you. Show where it runs and what it can reach.',
  }, { simulated: 'Commands play from a script. Stream your sandbox output into it.' }),
  item('tests', 'Tests', 'TestsCard', 'code', 'checklist', 'Pass rate over recent runs in sand, then the test files that fail or flake.', {
    responsive: LIST, a11y: 'Figures are written out. Each file says pass, failing or flaky in words.', motion: SAND,
    use: 'Use it in CI views and coding agents to show what needs a look first.',
  }),

  item('ask-data', 'Ask your data', 'AskDataCard', 'data', 'database', 'Ask a question in plain words. The agent writes the query, runs it, and answers with a chart you can check.', {
    responsive: 'Question chips wrap. The chart keeps its height.', a11y: 'The answer is written in a sentence above the chart. The query is one tap away.', motion: SAND,
    use: 'Use it for analytics where people are not expected to write SQL. Always show the query.',
  }, { sand: 'Full' }),
  item('anomaly', 'Anomaly', 'AnomalyCard', 'data', 'alert-triangle', 'The agent spots something odd, says how odd and why, and asks what to do.', {
    responsive: 'Actions wrap under 430 px.', a11y: 'The spike is named in words and figures, not only by colour.', motion: SAND,
    use: 'Use it for alerts. Give a likely cause and one clear next step.',
  }, { sand: 'Full' }),
  item('table-insight', 'Table insight', 'TableCard', 'data', 'grid', 'A table with the agent\u2019s reading on top. Sort any column, and open a row to see why the agent marked it.', {
    responsive: 'Under 430 px the plan column folds under the name.', a11y: 'A real table with sortable headers. Rows say when they are open.', motion: STILL,
    keys: { 'Enter on a header': 'Sort by it', 'Enter on a row': 'Open the reason' }, use: 'Use it for lists where a few rows need attention.',
  }),

  item('agent-schedule', 'Agent schedule', 'ScheduleCard', 'schedule', 'calendar', 'When the agent works: every job on one week, and a switch per job.', {
    responsive: 'The week keeps seven columns down to 320 px; day names shorten.', a11y: 'Each job has a switch named after it. The week is a picture; the list says the same in words.', motion: STILL,
    use: 'Use it for agents that run on their own. People should see when they run.',
  }),
  item('meeting-prep', 'Meeting prep', 'MeetingCard', 'schedule', 'calendar-check', 'Ready for the next meeting: who is coming, what changed and what to ask for.', {
    responsive: 'People wrap to two rows on phones.', a11y: 'Points are a list. What to ask for are real checkboxes.', motion: STILL,
    use: 'Use it before calls. Say where each point came from.',
  }),
  item('reminders', 'Reminders', 'RemindersCard', 'schedule', 'alarm', 'Reminders the agent made from what you said. Mark one done, or push it back.', {
    responsive: LIST, a11y: 'The done and later buttons name their reminder.', motion: STILL,
    use: 'Use it next to a chat, so people see what the agent promised to bring up.',
  }),

  item('triage', 'Triage', 'TriageCard', 'inbox', 'inbox', 'The agent sorts new mail into three piles. Move anything it got wrong with one tap.', {
    responsive: 'Under 430 px the move buttons go under the subject.', a11y: 'Each move button says where it moves the email.', motion: STILL,
    use: 'Use it for email or support queues. Never send or delete on the agent\u2019s own.',
  }),
  item('draft-reply', 'Draft reply', 'DraftCard', 'inbox', 'pencil', 'A reply the agent wrote. Change its tone, edit it, and send when it reads right.', {
    responsive: 'The text grows with the card. Buttons stay at the bottom.', a11y: 'The draft is a labelled text area. Send can be undone.', motion: STILL,
    use: 'Use it wherever an agent writes for someone. The person always presses send.',
  }),
  item('thread-summary', 'Thread summary', 'ThreadCard', 'inbox', 'message', 'A long thread in a few lines: what was decided, what is open, and who owes what.', {
    responsive: 'Decided, open and owes stack on phones.', a11y: 'The full thread opens with a button that says it is expanded.', motion: STILL,
    use: 'Use it at the top of long threads. Keep the original one tap away.',
  }),

  item('guardrails', 'Guardrails', 'GuardrailsCard', 'safety', 'shield', 'The rules your agent works within. Turn each on or off, and set how much it may spend alone.', {
    responsive: LIST, a11y: 'Rules are switches named after the rule. The limit is a range input with its value read out.', motion: STILL,
    keys: { 'Arrow keys on the ruler': 'Change the limit by $50' }, use: 'Use it in admin settings. Show how often each rule stepped in.',
  }),
  item('redaction', 'Redaction', 'RedactCard', 'safety', 'eye-off', 'Private details are masked before the agent reads a message. Flip to see the original.', {
    responsive: 'Text wraps. Chips wrap to two rows on phones.', a11y: 'Each masked part keeps a title with its kind. Chips say if they are on.', motion: STILL,
    use: 'Use it where support or sales messages go to an agent.',
  }),
  item('risk-check', 'Risk check', 'RiskCard', 'safety', 'shield-alert', 'A risk score you can read: what pushed it up, what brought it down, and the safer path.', {
    responsive: 'The dial moves above the factors under 430 px.', a11y: 'The score is a meter with its value. Each factor says its points.', motion: STILL,
    use: 'Use it before an agent does anything costly or hard to undo.',
  }),

  item('eval-scores', 'Eval scores', 'EvalsCard', 'evals', 'gauge', 'How a new version of the agent scores against the live one, skill by skill. A drop is called out.', {
    responsive: 'Skill names wrap above their bars under 430 px.', a11y: 'Each score and its change are written out. Drops are marked in words.', motion: STILL,
    use: 'Use it before you ship a new prompt or model.',
  }),
  item('cost', 'Cost', 'CostCard', 'evals', 'coins', 'What the agent costs to run: spend per day in sand, the split, and the cost of one finished task.', {
    responsive: 'Figures shrink with the card. The legend wraps.', a11y: 'Figures are written out. The split has a legend with percentages.', motion: SAND,
    use: 'Use it in billing or admin. Cost per task matters more than cost per call.',
  }, { sand: 'Full' }),
  item('latency', 'Latency', 'LatencyCard', 'evals', 'clock', 'How long replies take: the spread in sand with the slow tail marked, or one reply split into stages.', {
    responsive: 'Stage labels wrap under the bar on phones.', a11y: 'The typical time and the 95% figure are written out.', motion: SAND,
    use: 'Use it to find where an agent spends its time.',
  }, { sand: 'Full' }),

  item('summary', 'Summary', 'SummaryCard', 'docs', 'file-text', 'A long document in a few lines. Pick a length, and every line says which page it came from.', {
    responsive: 'Page links stay on the right down to 320 px.', a11y: 'Each page link names its page.', motion: STILL,
    use: 'Use it for reports, contracts and papers. Always link back to the page.',
  }),
  item('extract', 'Extract', 'ExtractCard', 'docs', 'scan', 'Fields read from an invoice. The agent marks the one it is not sure of, so you check one line.', {
    responsive: 'The page preview hides under 430 px; the fields take the width.', a11y: 'Each field is a labelled input. The unsure one says so in words.', motion: STILL,
    use: 'Use it for invoices, receipts and forms. Block saving until unsure fields are checked.',
  }),
  item('compare-versions', 'Compare versions', 'VersionsCard', 'docs', 'files', 'Two versions of a contract in one column: what was added, cut or changed, with a note on each.', {
    responsive: 'One column at every width, so it reads the same on a phone.', a11y: 'Cuts and additions use del and ins, which screen readers announce.', motion: STILL,
    use: 'Use it for contracts and policies. Say why each change matters.',
  }),
];
