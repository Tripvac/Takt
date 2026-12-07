import {createHmac} from 'node:crypto'
import jwt from 'jsonwebtoken'
import {publicDemoUrl,requireSecret} from './config.js'
const options={issuer:'praktika-presentation-bot',audience:'praktika-demo-access'}
export function visitorKey(telegramId,secret) {
  if(!Number.isSafeInteger(telegramId)||telegramId<1)throw new Error('Некорректный идентификатор посетителя.')
  return createHmac('sha256',requireSecret(secret,'DEMO_ACCESS_SECRET')).update(String(telegramId)).digest('hex').slice(0,32)
}
export function createDemoLink(telegramId,role,env=process.env) {
  if(!['student','admin'].includes(role))throw new Error('Неизвестная демонстрационная роль.')
  const origin=publicDemoUrl(env)
  if(!origin)throw new Error('Укажите DEMO_PUBLIC_URL.')
  const visitor=visitorKey(telegramId,env.DEMO_ACCESS_SECRET)
  const ticket=jwt.sign({purpose:'presentation-access',visitor,role},env.DEMO_ACCESS_SECRET,{...options,algorithm:'HS256',expiresIn:'30m'})
  // Фрагмент не отправляется серверу в адресе запроса. Страница входа удаляет его перед POST.
  return origin+'/demo/access#ticket='+encodeURIComponent(ticket)
}
export function verifyDemoTicket(ticket,secret) {
  if(typeof ticket!=='string'||ticket.length>2048)throw new Error('Недействительная ссылка.')
  const payload=jwt.verify(ticket,requireSecret(secret,'DEMO_ACCESS_SECRET'),{...options,algorithms:['HS256']})
  if(payload.purpose!=='presentation-access'||!['student','admin'].includes(payload.role)||!/^[a-f0-9]{32}$/.test(payload.visitor||''))throw new Error('Недействительная ссылка.')
  return {visitor:payload.visitor,role:payload.role}
}
export function demoEmail(visitor,role) { return `demo+${visitor}-${role}@praktika.local` }
export function pairedStudentEmail(req) {
  if(process.env.PRAKTIKA_DEMO_MODE!=='1')return null
  const match=/^demo\+([a-f0-9]{32})-admin@praktika\.local$/.exec(req.user?.email||'')
  return match?demoEmail(match[1],'student'):null
}
