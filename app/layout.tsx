import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Connectid Cam Nuvem - Videomonitoramento em Nuvem',
  description: 'Plataforma VSaaS de videomonitoramento, gravação e controle de câmeras em nuvem para Connectid.',
  openGraph: {
    title: 'Connectid Cam Nuvem',
    description: 'Plataforma VSaaS de videomonitoramento, gravação e controle de câmeras em nuvem para Connectid.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Connectid Cam Nuvem',
    description: 'Plataforma VSaaS de videomonitoramento, gravação e controle de câmeras em nuvem para Connectid.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning className="antialiased">{children}</body>
    </html>
  );
}
