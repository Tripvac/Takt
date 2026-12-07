// Общие настройки презентации. Секреты никогда не выводятся в сообщения и логи.
export const isDemoInstance = (env=process.env) => env.PRAKTIKA_DEMO_MODE === '1'
export function databaseIdentity(value) {
  let url
  try { url=new URL(value) } catch { throw new Error('Укажите корректный PostgreSQL URL в настройках базы.') }
  if(!['postgres:','postgresql:'].includes(url.protocol)||!url.hostname||!url.pathname.slice(1))throw new Error('В настройках базы нужен PostgreSQL URL с именем базы.')
  const host=['localhost','127.0.0.1','[::1]'].includes(url.hostname.toLowerCase())?'loopback':url.hostname.toLowerCase()
  return `${host}:${url.port||5432}/${decodeURIComponent(url.pathname.slice(1))}`
}
export function publicDemoUrl(env=process.env) {
  if(!env.DEMO_PUBLIC_URL)return null
  let url
  try{url=new URL(env.DEMO_PUBLIC_URL)}catch{throw new Error('DEMO_PUBLIC_URL должен быть полным HTTPS-адресом сайта.')}
  const local=env.DEMO_ALLOW_LOCAL==='true'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname)
  if(url.protocol!=='https:'&&!(local&&url.protocol==='http:'))throw new Error('Для DEMO_PUBLIC_URL нужен HTTPS. Локальный HTTP разрешается только с DEMO_ALLOW_LOCAL=true.')
  if(url.username||url.password||url.search||url.hash||!['','/'].includes(url.pathname))throw new Error('DEMO_PUBLIC_URL должен содержать только адрес сайта, без пароля, пути и параметров.')
  return url.origin
}
export function requireSecret(value,name) {
  if(typeof value!=='string'||value.length<32)throw new Error(`${name}: задайте отдельный случайный секрет длиной не менее 32 символов.`)
  return value
}
export function assertSeparateDemoDatabase(env=process.env) {
  const primary=env.PRAKTIKA_PRIMARY_DATABASE_URL||env.DATABASE_URL
  if(!env.DEMO_DATABASE_URL||!primary)throw new Error('Укажите DATABASE_URL основной базы и отдельный DEMO_DATABASE_URL.')
  if(databaseIdentity(primary)===databaseIdentity(env.DEMO_DATABASE_URL))throw new Error('DEMO_DATABASE_URL указывает на основную базу. Создайте отдельную praktika_demo_db.')
  if(isDemoInstance(env)&&databaseIdentity(env.DATABASE_URL)!==databaseIdentity(env.DEMO_DATABASE_URL))throw new Error('Демонстрационный сервер должен использовать только DEMO_DATABASE_URL.')
}
export function assertDemoServer(env=process.env) {
  if(!isDemoInstance(env))throw new Error('Демонстрационный вход доступен только на отдельном demo-сервере.')
  assertSeparateDemoDatabase(env)
  requireSecret(env.DEMO_ACCESS_SECRET,'DEMO_ACCESS_SECRET')
  requireSecret(env.DEMO_JWT_SECRET,'DEMO_JWT_SECRET')
  if(env.JWT_SECRET!==env.DEMO_JWT_SECRET)throw new Error('Запускайте демонстрационный сервер командой npm run demo:start.')
  if(!publicDemoUrl(env))throw new Error('Укажите DEMO_PUBLIC_URL демонстрационного сервера.')
}
export function demoChildEnv(env=process.env) {
  assertSeparateDemoDatabase(env)
  requireSecret(env.DEMO_JWT_SECRET,'DEMO_JWT_SECRET')
  requireSecret(env.DEMO_ACCESS_SECRET,'DEMO_ACCESS_SECRET')
  const port=Number(env.DEMO_PORT||3001)
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('DEMO_PORT должен быть номером порта от 1 до 65535.')
  return {...env,PRAKTIKA_DEMO_MODE:'1',PRAKTIKA_PRIMARY_DATABASE_URL:env.PRAKTIKA_PRIMARY_DATABASE_URL||env.DATABASE_URL,DATABASE_URL:env.DEMO_DATABASE_URL,JWT_SECRET:env.DEMO_JWT_SECRET,PORT:String(port),HOST:env.DEMO_HOST||'127.0.0.1'}
}
