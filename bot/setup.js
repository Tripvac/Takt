import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import QRCode from 'qrcode'
import {readBotConfig,redact} from './config.js'
import {TelegramClient} from './telegram.js'
try {
  const config=readBotConfig()
  const api=new TelegramClient(config.token)
  const me=await api.call('getMe')
  if(!me.is_bot||!/^[A-Za-z0-9_]{5,32}$/.test(me.username||''))throw new Error('Telegram не вернул имя бота.')
  if(process.argv.includes('--polling'))await api.call('deleteWebhook',{drop_pending_updates:false})
  await api.call('setMyCommands',{commands:[{command:'menu',description:'Открыть меню проекта'},{command:'about',description:'Что такое «Такт»'},{command:'tour',description:'Как проверить функции'},{command:'help',description:'Помощь с демонстрацией'},{command:'id',description:'Мой Telegram ID'}]})
  await api.call('setMyDescription',{description:'Такт — учебная платформа для записи на занятия. Описание проекта и вход в демонстрационные кабинеты ученика и администратора. Нажмите «Старт», чтобы посмотреть проект.'})
  await api.call('setMyShortDescription',{short_description:'Учебный проект: REST API, занятия, практические работы и оценки.'})
  const link=`https://t.me/${me.username}?start=defense`
  await mkdir(config.stateDirectory,{recursive:true,mode:0o700})
  await QRCode.toFile(join(config.stateDirectory,'presentation-qr.png'),link,{type:'png',width:1200,margin:4,errorCorrectionLevel:'M',color:{dark:'#141a20',light:'#ffffff'}})
  await writeFile(join(config.stateDirectory,'presentation-qr.svg'),await QRCode.toString(link,{type:'svg',margin:4,errorCorrectionLevel:'M'}))
  await writeFile(join(config.stateDirectory,'presentation-link.txt'),link+'\n')
  console.log(`Бот @${me.username} настроен. QR-код: .runtime/presentation-qr.png`)
  console.log('Ссылка для презентации сохранена в .runtime/presentation-link.txt. Запуск: npm run bot:start')
} catch(error) {console.error(redact(error.message,process.env.TELEGRAM_BOT_TOKEN));process.exitCode=1}
