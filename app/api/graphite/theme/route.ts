import { z } from 'zod';
import { appUrl, body, HttpError, json, limit, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { importBrand } from '@/lib/server/brand-import';
import { own, using } from '@/lib/server/connections';
import { call } from '@/lib/server/mcp-client';
import { FONTS, parseTokens, type FontId, type Theme } from '@/components/graphite/tokens';
export const maxDuration = 90;
const ask = z.discriminatedUnion('from', [
  z.object({ from: z.literal('url'), url: z.string().trim().min(4, 'Enter a web address').max(300) }),
  z.object({ from: z.literal('mcp'), id: z.string().min(1), tool: z.string().min(1).max(120), args: z.record(z.string(), z.unknown()).default({}) }),
]);
/** Reads a brand for the component library from a website or from a tool on one of the person's MCP servers. Returns a draft; nothing is saved here. */
export const POST = route(async (req) => {
  const u = await requireUser(), b = await body(req, ask); limit(`graphite-theme:${u.id}`, 30, 3600e3);
  if (b.from === 'url') {
    const { brand } = await importBrand(b.url).catch((e) => { throw e instanceof HttpError ? e : new HttpError(422, 'That site could not be read. Check the address.', 'unreadable'); });
    const font = (Object.keys(FONTS) as FontId[]).find((id) => [brand.heading, brand.body].some((f) => f.replace(/[^a-z]/gi, '').toLowerCase() === FONTS[id].name.replace(/\s/g, '').toLowerCase()));
    const theme: Partial<Theme> = { name: brand.name, accent: brand.accent, round: Math.round(Math.min(1.6, brand.radius / 12) * 20) / 20, ...(font && { font }) };
    return json({ theme, found: ['Accent', 'Corners', ...(font ? ['Font'] : [])] });
  }
  const c = await own(u, b.id, 'mcp'), r = await using(c, `Read design tokens with ${b.tool}`, () => call(c, appUrl(req), b.tool, b.args));
  if (r.error) throw new HttpError(422, `${b.tool} answered with an error: ${r.text.slice(0, 200)}`, 'tool_error');
  const out = parseTokens(r.text); if (!out.found.length) throw new HttpError(422, `${b.tool} returned no colours, fonts or corners this library can use.`, 'empty');
  return json({ theme: { name: c.name, ...out.theme }, found: out.found });
});
