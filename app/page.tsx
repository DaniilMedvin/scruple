import { Faq } from '@/components/Faq';
import { ForWhom } from '@/components/ForWhom';
import { Hero } from '@/components/Hero';
import { LabelGuide } from '@/components/LabelGuide';
import { Process } from '@/components/Process';
import { Quality } from '@/components/Quality';

export default function HomePage() {
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      <Hero />
      <ForWhom />
      <Process />
      <Quality />
      <LabelGuide />
      <Faq />
    </main>
  );
}
