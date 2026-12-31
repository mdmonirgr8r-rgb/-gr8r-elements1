/** Keeps the component library on its tokens: one font, one type scale, three weights, fixed tones. Run: npm run check:graphite */
import { readdirSync, readFileSync } from 'node:fs';
import { ACCENT, SURFACE, TONES, TYPE_SCALE, WEIGHTS } from '../components/graphite/tokens';
const dir = 'components/graphite', css = readFileSync(`${dir}/graphite.css`, 'utf8'), bad: string[] = [];
const sizes = new Set<number>(TYPE_SCALE), weights = new Set<number>(WEIGHTS);
for (const m of css.matchAll(/font-size:\s*([\d.]+)px/g)) if (!sizes.has(+m[1])) bad.push(`graphite.css: font-size ${m[1]}px is not on the type scale`);
for (const m of css.matchAll(/font-weight:\s*(\d+)/g)) if (!weights.has(+m[1])) bad.push(`graphite.css: font-weight ${m[1]} is not one of ${WEIGHTS.join(', ')}`);
for (const m of css.matchAll(/font-family:\s*([^;]+)/g)) if (!m[1].startsWith('var(--gx-font')) bad.push(`graphite.css: font-family must come from --gx-font, found ${m[1].slice(0, 40)}`);
const pair = (name: string, v: { light: string; dark: string }) => { const m = new RegExp(`${name}\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, 'i').exec(css); if (!m || m[1].toLowerCase() !== v.light || m[2].toLowerCase() !== v.dark) bad.push(`graphite.css: ${name.split(':')[0]} does not match tokens.ts (${v.light}, ${v.dark})`); };
pair('--gx-accent: var\\(--gx-brand,', ACCENT); pair('--gx-top:', SURFACE); pair('--gx-sand:', TONES.sand);
(['amber', 'violet', 'teal', 'coral', 'blue'] as const).forEach((k, i) => pair(`--gx-t${i + 2}:`, TONES[k]));
/* Cards take colour from tones and the accent only. White is allowed for highlights drawn on the canvas. */
for (const f of readdirSync(dir).filter((x) => x.endsWith('.tsx'))) {
  const src = readFileSync(`${dir}/${f}`, 'utf8');
  for (const m of src.matchAll(/#[0-9a-f]{3,8}\b|rgba?\(/gi)) if (!/^#fff$/i.test(m[0])) bad.push(`${f}: raw colour ${m[0]}, use a tone or the accent`);
  if (/fontFamily|font-family/.test(src)) bad.push(`${f}: sets a font, the theme does that`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Graphite tokens: every card is on the scale.');
