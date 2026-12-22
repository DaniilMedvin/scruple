import { ForWhom } from '@/components/ForWhom';
import { Hero } from '@/components/Hero';
import { Process } from '@/components/Process';

export default function HomePage() {
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <Hero />
      <ForWhom />
      <Process />
    </main>
  );
}
