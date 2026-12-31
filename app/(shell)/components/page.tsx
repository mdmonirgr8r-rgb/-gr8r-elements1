import { Suspense } from 'react';
import { Gallery } from '@/components/library-ui/gallery';
export const metadata = { title: 'AI Agentic UI Components', description: 'Live React cards for products where an AI agent does the work: agents, memory, tools, voice, research, code, data, safety and more, for the web and for mobile apps.' };
export default function Page() { return <Suspense><Gallery /></Suspense>; }
