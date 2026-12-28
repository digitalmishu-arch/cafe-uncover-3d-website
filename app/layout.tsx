import type { Metadata } from 'next';
import './globals.css';
import { Fraunces, Manrope } from 'next/font/google';
const serif = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-serif' });
const sans = Manrope({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Cafe Uncover — Walk In | Dwarka',
  description: 'Scroll through the gate of Cafe Uncover, Dwarka: reception, dance floor, your table. Three branches, three kitchens, one long table.',
  openGraph: {
    title: 'Cafe Uncover — Walk In',
    description: 'Gate → reception → dance floor → your table. Cafe Uncover, Dwarka.',
    images: ['https://cafe-uncover-3d.vercel.app/assets/patio.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${serif.variable} ${sans.variable}`}>{children}</body>
    </html>
  );
}
