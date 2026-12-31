import { z } from 'zod';
import { body, HttpError, json, route } from '@/lib/server/http';
import { requireUser } from '@/lib/server/auth';
import { col, newId } from '@/lib/server/db';
import { FONTS, type FontId } from '@/components/graphite/tokens';
/** Saved brand themes for the component library. The tokens are checked here, so every saved theme stays on the scale. */
const theme = z.object({ name: z.string().trim().min(1, 'Name the theme').max(60), scheme: z.enum(['auto', 'light', 'dark']), accent: z.string().regex(/^#[0-9a-f]{6}$/i, 'Accent must be a hex colour').nullable(), font: z.enum(Object.keys(FONTS) as [FontId, ...FontId[]]), round: z.number().min(0).max(1.6) });
export const GET = route(async () => { const u = await requireUser(); return json({ themes: (await (await col('graphite_themes')).find({ user_id: u.id }).sort({ created_at: 1 }).toArray()).map((t) => ({ id: t._id, ...JSON.parse(t.data), name: t.name })) }); });
export const POST = route(async (req) => {
  const u = await requireUser(), t = await body(req, theme), c = await col('graphite_themes');
  if ((await c.countDocuments({ user_id: u.id })) >= 40) throw new HttpError(400, 'You have 40 themes. Delete one to save another.', 'limit');
  const id = newId(); await c.insertOne({ _id: id, user_id: u.id, name: t.name, data: JSON.stringify(t), created_at: new Date() });
  return json({ theme: { id, ...t } }, { status: 201 });
});
export const DELETE = route(async (req) => { const u = await requireUser(), b = await body(req, z.object({ id: z.uuid() })); await (await col('graphite_themes')).deleteOne({ _id: b.id, user_id: u.id }); return json({ ok: true }); });
