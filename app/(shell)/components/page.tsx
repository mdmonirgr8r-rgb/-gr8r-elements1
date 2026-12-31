import { Suspense } from 'react';
import { Gallery } from '@/components/library-ui/gallery';
import { PageHead } from '@/components/ui';
import { AGENTIC } from '@/lib/content/agentic';
export const metadata = { title: 'Components', description: 'AI UI agentic component library: live React cards for agents, workflows, settings and money, for the web and for phones.' };
export default function Page() { return <><PageHead title="Components" note={`${AGENTIC.length} live React cards for AI agents, made for the web and for phones. Try them here, then take the source.`} /><Suspense><Gallery /></Suspense></>; }
