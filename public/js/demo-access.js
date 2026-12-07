// Секрет ссылки передаётся во фрагменте: он не входит в HTTP URL и удаляется до запроса.
(async () => {
  const ticket = new URLSearchParams(location.hash.slice(1)).get('ticket');
  history.replaceState(null, '', location.pathname);
  const title = document.querySelector('#access-title');
  const message = document.querySelector('#access-message');
  try {
    if (!ticket) throw new Error('Откройте Telegram-бота и выберите кабинет ученика или администратора. Для новой ссылки отправьте /menu.');
    const response = await fetch('/api/demo/session', {
      method: 'POST', credentials: 'same-origin',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ticket}),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(result?.message || 'Не удалось открыть кабинет. Попробуйте получить новую ссылку в боте.');
    if (!['admin', 'user'].includes(result?.data?.role)) throw new Error('Сервер не подтвердил роль. Получите новую ссылку в боте.');
    title.textContent = 'Кабинет готов';
    message.textContent = 'Перенаправляем в учебное пространство…';
    location.replace(result.data.role === 'admin' ? '/#admin' : '/#profile');
  } catch (error) {
    title.textContent = 'Продолжите через Telegram';
    message.textContent = ['TimeoutError', 'TypeError'].includes(error.name)
      ? 'Сайт не ответил. Проверьте подключение и снова откройте ссылку из бота.' : error.message;
    document.querySelector('#access-progress').hidden = true;
    document.querySelector('#access-return').hidden = false;
  }
})();
