'use client';

import { useRequestForm } from '@/hooks/useRequestForm';
import { RequestForm } from './RequestForm';
import { SceneFrame } from './scene/SceneFrame';
import { SceneImage } from './SceneImage';
import { SplitSection } from './SplitSection';

type Form = ReturnType<typeof useRequestForm>;

/** Состояние формы для лотка: сцена только показывает его и ничем не управляет. */
function getTraySignal({ status, photo }: Form): string {
  switch (status.kind) {
    case 'sending':
    case 'accepted':
      return status.kind;
    case 'editing':
    case 'failed':
      return photo ? 'photo' : 'empty';
    default:
      return status satisfies never;
  }
}

export function Request() {
  const form = useRequestForm();

  return (
    <SplitSection
      id="request"
      sceneHeight="h-60"
      scene={
        <SceneFrame
          scene="tray"
          signal={getTraySignal(form)}
          fallback={<SceneImage src="/scenes/tray.svg" />}
        />
      }
    >
      <h2 className="text-title">Отправьте рецепт</h2>
      <p className="mt-4">Фармацевт перезвонит, назовёт цену и срок.</p>
      <RequestForm form={form} />
    </SplitSection>
  );
}
