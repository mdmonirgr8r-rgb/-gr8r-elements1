import { redirect } from 'next/navigation';
/** Avatars now live in the component library. */
export default function Page() { redirect('/components?c=avatars'); }
