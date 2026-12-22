import { RequestForm } from './RequestForm';
import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

export function Request() {
  return (
    <SplitSection id="request" sceneHeight="h-60" scene={<SceneImage src="/scenes/tray.svg" />}>
      <h2 className="text-title">Отправьте рецепт</h2>
      <p className="mt-4">Фармацевт перезвонит, назовёт цену и срок.</p>
      <RequestForm />
    </SplitSection>
  );
}
