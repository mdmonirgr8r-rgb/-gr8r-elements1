/**
 * Writes components/graphite/icons.ts from our icon library (@gr8rstudio/core), line style.
 * The cards keep their own copy of each path, so the folder still copies into any project
 * without the library. Add a name to USED and run: npm run icons:graphite
 */
import { writeFileSync } from 'node:fs';
import { GLYPH_MAP, renderIcon } from '@gr8rstudio/core';

const USED = [
  'activity', 'ai-sparkle', 'alarm', 'alert-triangle', 'api', 'area-chart', 'arrow-down', 'arrow-right', 'arrow-up', 'bar-chart', 'bell', 'bolt', 'book-open', 'bookmark', 'brain', 'bug',
  'calendar', 'calendar-check', 'chatbot', 'check', 'checklist', 'chevron-down', 'chevron-right', 'clock', 'close', 'cloud', 'code', 'coins', 'contrast', 'copy', 'cpu', 'credit-card', 'crop', 'database',
  'download', 'eye', 'eye-off', 'file', 'file-mic', 'file-text', 'files', 'filter', 'fingerprint', 'flag', 'folder-open', 'gauge', 'git-branch', 'globe', 'grid', 'headphones', 'history', 'image',
  'inbox', 'key', 'layers', 'line-chart', 'link', 'list', 'lock', 'mail', 'message', 'message-sparkle', 'microphone', 'microphone-off', 'minus', 'more-vertical', 'mountain', 'newspaper', 'palette', 'paperclip',
  'pause', 'pencil', 'phone', 'pie-chart', 'play', 'plug', 'plus', 'quote', 'receipt', 'refresh', 'robot', 'scale', 'scan', 'search', 'send', 'server', 'shield', 'shield-alert', 'shield-check',
  'sliders', 'star', 'stop', 'tag', 'target', 'terminal', 'thumbs-down', 'thumbs-up', 'translate', 'trash', 'trending-down', 'trending-up', 'type', 'undo', 'upload', 'user', 'users', 'voice-wave',
  'volume', 'workflow', 'wrench',
] as const;

const rows = USED.map((id) => {
  const g = GLYPH_MAP.get(id);
  if (!g) throw new Error(`${id} is not in @gr8rstudio/core`);
  const svg = renderIcon(g, { style: 'line', size: 24, xmlns: false }), stroke: string[] = [], fill: string[] = [];
  for (const m of svg.matchAll(/<path d="([^"]+)"([^>]*)>/g)) (/fill="currentColor"/.test(m[2]) ? fill : stroke).push(m[1]);
  return `  "${id}": [${JSON.stringify(stroke.join(' '))}${fill.length ? `, ${JSON.stringify(fill.join(' '))}` : ''}],`;
});

writeFileSync('components/graphite/icons.ts', `/** Generated from our icon library (@gr8rstudio/core, line style) by scripts/graphite-icons.ts. Do not edit by hand: add the name there and run npm run icons:graphite. Each entry is [stroke path, fill path]. */
export const ICONS = {
${rows.join('\n')}
} satisfies Record<string, readonly [string, string?]>;

export type IconName = keyof typeof ICONS;
`);
console.log(`Wrote ${USED.length} icons.`);
