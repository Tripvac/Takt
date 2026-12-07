import {fileURLToPath} from 'node:url'
import {publicDemoUrl} from '../src/presentation/config.js'
export function readBotConfig(env=process.env) {
  const token=(env.TELEGRAM_BOT_TOKEN||'').trim()
  if(!/^\d{5,20}:[A-Za-z0-9_-]{20,100}$/.test(token))throw new Error('Добавьте действующий TELEGRAM_BOT_TOKEN в свой .env. Значение токена не нужно присылать в чат.')
  const origin=publicDemoUrl(env)
  const secret=env.DEMO_ACCESS_SECRET||''
  const ready=Boolean(origin&&secret.length>=32)
  const owner=env.TELEGRAM_OWNER_ID||''
  if(owner&&!/^[1-9]\d{0,15}$/.test(owner))throw new Error('TELEGRAM_OWNER_ID должен быть числовым Telegram ID автора.')
  return {token,origin,ready,owner,stateDirectory:env.BOT_STATE_DIRECTORY||fileURLToPath(new URL('../.runtime/',import.meta.url)),env}
}
export function redact(value,token='') {
  return String(value).replaceAll(token||'\u0000','[redacted]').replace(/bot\d+:[A-Za-z0-9_-]+/g,'bot[redacted]').slice(0,300)
}
