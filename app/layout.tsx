import type {Metadata, Viewport} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Floredo',
  description: 'Chame o Floredo por voz no celular.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Floredo',
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: '/icon',
    apple: '/icon',
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#071426',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning className="antialiased">{children}</body>
    </html>
  );
}
