import {readBotConfig,redact} from './config.js'
import {TelegramClient,TelegramError} from './telegram.js'
import {BotState,acquireLock} from './state.js'
import {createHandler} from './handler.js'
const sleep=(ms,signal)=>new Promise(resolve=>{if(signal.aborted)return resolve();const done=()=>{clearTimeout(timer);signal.removeEventListener('abort',done);resolve()};const timer=setTimeout(done,ms);signal.addEventListener('abort',done,{once:true})})
let release
try {
  const config=readBotConfig()
  release=await acquireLock(config.stateDirectory)
  const state=await new BotState(config.stateDirectory).load()
  const controller=new AbortController()
  for(const name of ['SIGINT','SIGTERM'])process.once(name,()=>controller.abort())
  const telegram=new TelegramClient(config.token,{signal:controller.signal})
  const me=await telegram.call('getMe')
  if(!me.is_bot)throw new Error('Токен не принадлежит Telegram-боту.')
  const webhook=await telegram.call('getWebhookInfo')
  if(webhook.url)throw new Error('У бота настроен webhook. Для перехода на polling остановите прежний сервис и выполните npm run bot:setup -- --polling.')
  console.log(`Бот @${me.username} запущен. Остановка: Ctrl+C.`)
  if(!config.ready)console.log('Описание доступно. Для входа в кабинеты заполните DEMO_PUBLIC_URL и DEMO_ACCESS_SECRET.')
  const handle=createHandler({telegram,config,state})
  let failures=0
  while(!controller.signal.aborted) {
    try {
      const updates=await telegram.call('getUpdates',{offset:state.value.offset,timeout:25,limit:30,allowed_updates:['message','callback_query']})
      for(const update of updates) {
        if(controller.signal.aborted)break
        try{await handle(update)}catch(error){
          if(error instanceof TelegramError&&([0,401,409,429].includes(error.code)||error.code>=500))throw error
          console.error('Не удалось обработать сообщение: '+redact(error.message,config.token))
        }
        state.value.offset=update.update_id+1
        await state.save()
      }
      failures=0
    } catch(error) {
      if(controller.signal.aborted)break
      if(error instanceof TelegramError&&[401,409].includes(error.code))throw error
      failures++
      const delay=error.retryAfter?Math.min(error.retryAfter,300)*1000:Math.min(30000,1000*2**Math.min(failures,5))
      console.error(redact(error.message,config.token)+` Повтор через ${Math.ceil(delay/1000)} сек.`)
      await sleep(delay,controller.signal)
    }
  }
  await state.save()
  console.log('Бот остановлен.')
} catch(error) {console.error(redact(error.message,process.env.TELEGRAM_BOT_TOKEN));process.exitCode=1}
finally {await release?.()}
