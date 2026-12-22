const NAV_LINKS = [
  { href: '#process', label: 'Как готовим' },
  { href: '#quality', label: 'Проверка' },
  { href: '#faq', label: 'Вопросы' },
];

export function Header() {
  return (
    <header className="border-ink/15 bg-paper sticky top-0 z-10 border-b">
      <div className="page-container flex h-15 items-center justify-between gap-4">
        <a href="#top" className="text-subtitle flex min-h-11 items-center">
          Scruple
        </a>
        <div className="flex items-center gap-6">
          <nav aria-label="Разделы страницы" className="hidden md:block">
            <ul className="flex gap-6">
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="hover:text-ochre flex min-h-11 items-center font-medium"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href="#request" className="button-primary">
            Отправить рецепт
          </a>
        </div>
      </div>
    </header>
  );
}
