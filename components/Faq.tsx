const QUESTIONS = [
  {
    question: 'Примете ли вы мой рецепт?',
    answer: 'Приложите фото. Фармацевт проверит его и скажет, можем ли мы это приготовить.',
  },
  {
    question: 'Сколько ждать?',
    answer: 'Обычный заказ готов за один рабочий день. Точный срок назовём по телефону.',
  },
  { question: 'Как хранить?', answer: 'Условия и срок хранения указаны на этикетке.' },
  {
    question: 'Можно ли заказать без рецепта?',
    answer: 'Нет, мы готовим только по рецепту врача.',
  },
];

export function Faq() {
  return (
    <section id="faq" className="bg-sand">
      <div className="page-container grid gap-16 py-16 md:grid-cols-[2fr_1fr] md:py-24">
        <div>
          <h2 className="text-title">Частые вопросы</h2>
          <div className="border-ink/25 mt-8 border-t">
            {QUESTIONS.map(({ question, answer }) => (
              <details key={question} className="border-ink/25 border-b">
                <summary className="text-subtitle hover:text-ochre cursor-pointer py-4">
                  {question}
                </summary>
                <p className="max-w-[65ch] pb-4">{answer}</p>
              </details>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-subtitle">Врачам</h2>
          <p className="mt-4">
            Сомневаетесь, как выписать индивидуальную пропись? Обсудите состав и форму с нашим
            фармацевтом до приёма пациента.
          </p>
        </div>
      </div>
    </section>
  );
}
