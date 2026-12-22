import { SceneFrame } from './scene/SceneFrame';
import { SceneImage } from './SceneImage';

export function Footer() {
  return (
    <footer id="contacts">
      <div className="scene-field relative h-80 md:h-115">
        <SceneFrame scene="footer" fallback={<SceneImage src="/scenes/scales.svg" />} />
      </div>
      <div className="page-container grid gap-8 py-16 md:grid-cols-2 md:py-24">
        <h2 className="text-title">Точно по рецепту</h2>
        <div className="grid gap-8">
          <address className="grid gap-2 not-italic">
            <p>г. Примерск, ул. Аптекарская, 1</p>
            <p>пн–пт 9:00–20:00, сб 10:00–16:00, вс выходной</p>
            <p>+380 (00) 000-00-00</p>
          </address>
          <p className="bg-sand p-4">Учебный проект. Компания, адрес и телефон вымышлены.</p>
        </div>
      </div>
    </footer>
  );
}
