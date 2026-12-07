import {publicDemoUrl,assertSeparateDemoDatabase,requireSecret} from '../src/presentation/config.js'
import {readBotConfig,redact} from './config.js'
const labels={TELEGRAM_BOT_TOKEN:'Токен Telegram',DEMO_PUBLIC_URL:'Адрес demo-сайта',DEMO_ACCESS_SECRET:'Секрет временных ссылок',DEMO_JWT_SECRET:'Секрет demo-сессий',DEMO_DATABASE_URL:'Отдельная demo-база',TELEGRAM_OWNER_ID:'ID автора (необязательно)'}
for(const [name,label] of Object.entries(labels))console.log(`${label}: ${process.env[name]?'задан':'не задан'}`)
try {
  const config=readBotConfig()
  if(process.env.DEMO_PUBLIC_URL)publicDemoUrl()
  if(process.env.DEMO_DATABASE_URL)assertSeparateDemoDatabase()
  for(const key of ['DEMO_ACCESS_SECRET','DEMO_JWT_SECRET'])if(process.env[key])requireSecret(process.env[key],key)
  console.log(config.ready?'Меню бота и ссылки настроены. Доступность сайта проверьте отдельно с телефона.':'Доступно описание проекта. Для ссылок заполните DEMO_PUBLIC_URL и DEMO_ACCESS_SECRET.')
  console.log('Значения секретов не выводятся. Подробная инструкция: bot/README.md.')
} catch(error) {console.error(redact(error.message,process.env.TELEGRAM_BOT_TOKEN));process.exitCode=1}
