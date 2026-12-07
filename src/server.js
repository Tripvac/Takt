import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { api } from './routes.js'
import { handleErrors, HttpError } from './errors.js'
import { db } from './db.js'
import {assertDemoServer,isDemoInstance} from './presentation/config.js'

if (!process.env.DATABASE_URL) throw new Error('Укажите DATABASE_URL в .env.')
if ((process.env.JWT_SECRET ?? '').length < 32) throw new Error('Укажите JWT_SECRET длиной от 32 символов в .env.')

const demoMode=isDemoInstance()
if(demoMode)assertDemoServer()
const file = await readFile(new URL('../public/index.html', import.meta.url), 'utf8')
const app = express()
const port = Number(process.env.PORT ?? 3000)
app.disable('x-powered-by')
if(process.env.TRUST_PROXY==='1')app.set('trust proxy',1)

app.get('/', (_req, res) => res.type('html').send(
  file.replace('name="praktika-api" content="demo"', 'name="praktika-api" content="server"').replace('name="praktika-presentation" content="false"', 'name="praktika-presentation" content="'+demoMode+'"'),
))
if(demoMode)app.get('/demo/access',(_req,res)=>res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}).sendFile(fileURLToPath(new URL('../public/demo-access.html',import.meta.url))))
app.get('/index.html', (_req, res) => res.redirect('/'))
app.use(express.static(fileURLToPath(new URL('../public/', import.meta.url)), { index: false, dotfiles: 'deny' }))
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  const origin = req.get('origin')
  if (origin && !['GET', 'HEAD'].includes(req.method) && origin !== req.protocol + '://' + req.get('host')) {
    return next(new HttpError(403, 'Запрос с другого сайта отклонён.'))
  }
  return next()
}, express.json({ limit: '128kb' }), api)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Маршрут не найден.' }))
app.use(handleErrors)

await db.$connect()
const listener = app.listen(port, process.env.HOST||'127.0.0.1', () => console.log('Такт — http://127.0.0.1:' + port))
function shutdown() {
  listener.close(async () => {
    await db.$disconnect()
    process.exit(0)
  })
}
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
