import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { CaptureSource } from '@/components/capture-source';
import { site } from '@/config/site';
import { getSiteUrl } from '@/lib/site-info';
import { THEME_SCRIPT } from '@/lib/theme';
import './globals.css';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });
const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: '800',
});

const title = `${site.name}: venda no fiado sem caderninho`;
const description =
  'Entre na lista para testar o app de quem vende no fiado: anote a venda em segundos, saiba quem deve e cobre pelo WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: title, template: `%s | ${site.name}` },
  description,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: site.name,
    title,
    description,
    images: [{ url: site.images.og, width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fffbeb' },
    { media: '(prefers-color-scheme: dark)', color: '#161615' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${jakarta.variable}`}
      // O script do tema muda o <html> antes do React.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <CaptureSource />
        {children}
      </body>
    </html>
  );
}
