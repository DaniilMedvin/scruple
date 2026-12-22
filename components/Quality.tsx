import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

const CHECKS = [
  { title: 'Крышка', text: 'Закрыта герметично.' },
  { title: 'Пипетка', text: 'Отмеряет каплю нужного объёма.' },
  { title: 'Раствор', text: 'Состав и концентрация совпадают с рецептом.' },
  { title: 'Этикетка', text: 'Данные совпадают с рецептом.' },
];

export function Quality() {
  return (
    <SplitSection id="quality" sceneSide="left" scene={<SceneImage src="/scenes/bottle.svg" />}>
      <h2 className="text-title">Что мы проверяем в каждой партии</h2>
      <ul className="mt-8 grid gap-8">
        {CHECKS.map(({ title, text }) => (
          <li key={title}>
            <h3 className="text-subtitle">{title}</h3>
            <p className="mt-2">{text}</p>
          </li>
        ))}
      </ul>
    </SplitSection>
  );
}
