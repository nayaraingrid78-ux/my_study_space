import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'My Study Space', description: 'Seu ambiente pessoal de estudos e conhecimento.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="pt-BR"><body>{children}</body></html>; }
