import './globals.css';
import type { ReactNode } from 'react';
export const metadata = { title: 'GuruLearner AI', description: 'Learning, at your pace.' };
export default function Layout({children}:{children:ReactNode}) {return <html lang="en"><body>{children}</body></html>;}
