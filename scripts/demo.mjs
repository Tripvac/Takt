// Все команды работают только с отдельной DEMO_DATABASE_URL и не удаляют данные.
import {spawn} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {demoChildEnv,publicDemoUrl} from '../src/presentation/config.js'
const root=fileURLToPath(new URL('../',import.meta.url))
const action=process.argv[2]
async function run(args,env) {
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,args,{cwd:root,env,stdio:'inherit'})
    const stop=()=>child.kill('SIGTERM')
    process.once('SIGINT',stop);process.once('SIGTERM',stop)
    child.once('error',reject)
    child.once('exit',code=>{process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);code===0?resolve():reject(new Error('Команда демонстрации завершилась с ошибкой.'))})
  })
}
try {
  const env=demoChildEnv()
  if(action==='setup') {
    await run(['node_modules/prisma/build/index.js','generate'],env)
    await run(['node_modules/prisma/build/index.js','migrate','deploy'],env)
    // Служебные пароли не нужны посетителям. Демонстрационные роли входят по временным ссылкам.
    await run(['prisma/seed.js'],{...env,DEMO_STUDENT_PASSWORD:randomBytes(24).toString('hex'),DEMO_ADMIN_PASSWORD:randomBytes(24).toString('hex')})
    console.log('Отдельная демонстрационная база подготовлена. Основная база не изменялась.')
  } else if(action==='start') {
    if(!publicDemoUrl())throw new Error('Задайте DEMO_PUBLIC_URL. Для локальной проверки также задайте DEMO_ALLOW_LOCAL=true.')
    await run(['src/server.js'],env)
  } else throw new Error('Используйте npm run demo:setup или npm run demo:start.')
} catch(error) {console.error(error.message);process.exitCode=1}
