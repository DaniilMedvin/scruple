import { SceneSlot } from './SceneSlot';

interface WideSectionProps {
  id: string;
  scene: string;
  title: string;
  items: { title: string; text: string }[];
}

export function WideSection({ id, scene, title, items }: WideSectionProps) {
  return (
    <section id={id}>
      <SceneSlot src={scene} className="h-60 md:h-115" />
      <div className="page-container pt-8 pb-16 md:py-24">
        <h2 className="text-title">{title}</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.title}>
              <h3 className="text-subtitle">{item.title}</h3>
              <p className="mt-2">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
