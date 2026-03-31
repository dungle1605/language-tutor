import type { Metadata } from 'next';
import '../styles/globals.scss';

export const metadata: Metadata = {
  title: 'Luna — AI French Tutor',
  description:
    'A voice-interactive French language learning app powered by Gemini AI. Practice speaking, pronunciation, and vocabulary with your virtual AI tutor Luna.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
