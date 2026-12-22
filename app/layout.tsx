import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Scruple — аптека, которая готовит по рецепту',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
