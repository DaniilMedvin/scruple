import type { Metadata } from 'next';
import { Golos_Text } from 'next/font/google';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SceneProvider } from '@/components/scene/SceneProvider';
import './globals.css';

const golos = Golos_Text({
  subsets: ['cyrillic', 'latin'],
  variable: '--font-golos',
});

export const metadata: Metadata = {
  title: 'Scruple — аптека, которая готовит по рецепту',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru" className={golos.variable}>
      <body id="top">
        <a
          href="#content"
          className="button-primary sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20"
        >
          Перейти к содержанию
        </a>
        <SceneProvider>
          <Header />
          {children}
          <Footer />
        </SceneProvider>
      </body>
    </html>
  );
}
