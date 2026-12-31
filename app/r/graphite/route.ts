import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
/** Every file of the component library, for the export of a collection. */
export const dynamic = 'force-static';
export function GET() {
  const dir = path.join(process.cwd(), 'components/graphite');
  const files = readdirSync(dir).filter((f) => /\.(tsx?|css|md)$/.test(f)).sort().map((f) => ({ path: `components/graphite/${f}`, content: readFileSync(path.join(dir, f), 'utf8') }));
  return Response.json({ files });
}
