import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

export function Request() {
  return (
    <SplitSection id="request" scene={<SceneImage src="/scenes/tray.svg" />}>
      <h2 className="text-title">Отправьте рецепт</h2>
      <p className="mt-4">Фармацевт перезвонит, назовёт цену и срок.</p>
      <p className="bg-sand mt-8 p-4">
        Это учебный проект. Не отправляйте настоящий рецепт: файл не сохраняется, никто не
        перезвонит.
      </p>
    </SplitSection>
  );
}
