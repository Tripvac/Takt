export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function handleErrors(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message })
  if (error.name === 'ZodError') {
    const issue = error.issues[0]
    return res.status(400).json({ message: [issue.path.join('.'), issue.message].filter(Boolean).join(' — ') })
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Передайте корректный JSON.' })
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Слишком большой запрос.' })
  if (error.code === 'P2002') return res.status(409).json({ message: 'Такая запись уже существует.' })
  if (error.code === 'P2003') return res.status(409).json({ message: 'Есть связанные данные или объект уже удалён.' })
  if (error.code === 'P2025') return res.status(404).json({ message: 'Запись не найдена.' })
  console.error(error.name, error.code ?? '', error.message)
  return res.status(500).json({ message: 'Ошибка при выполнении запроса.' })
}
