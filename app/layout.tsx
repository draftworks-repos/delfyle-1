import type { Metadata } from 'next';
import { Instrument_Serif, Inter } from 'next/font/google';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Delfyle — Your CA, CS and legal team, all in one place',
  description:
    'Delfyle — Your CA, CS and legal team in Kolkata, serving 1,500+ businesses across India with company registration, trademarks, licences, GST, MCA filings, compliance and income tax.',
  openGraph: {
    title: 'Delfyle — Your CA, CS and legal team, all in one place',
    description:
      'Company registration, trademarks, GST, income tax and MCA filings for startups, SMEs and institutions, handled by one team.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Delfyle — Your CA, CS and legal team, all in one place',
    description:
      'Company registration, trademarks, GST, income tax and MCA filings for startups, SMEs and institutions, handled by one team.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${inter.variable}`}
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
