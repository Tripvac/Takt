// Журнал только для администратора. Пароли, токены и тела запросов не сохраняются.
const entries = []
let nextId = 1

export function recordActivity(req, res, next) {
  const started = performance.now()
  res.once('finish', () => {
    if (req.originalUrl.split('?')[0] === '/api/admin/activity') return
    entries.unshift({
      id: nextId++, method: req.method, path: req.originalUrl.split('?')[0],
      status: res.statusCode, at: new Date().toISOString(),
      durationMs: Math.round(performance.now() - started),
      actor: req.user ? { id: req.user.id, name: req.user.name, role: req.user.role } : null,
    })
    if (entries.length > 200) entries.pop()
  })
  next()
}

export function readActivity(_req, res) {
  res.json({ data: entries })
}
