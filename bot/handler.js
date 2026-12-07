import {mainMenu,aboutProject,tour,infoKeyboard,tourKeyboard} from './content.js'
export function createHandler({telegram,config,state}) {
  async function menu(user,chatId){const view=mainMenu(user,config);state.value.menus++;return telegram.send(chatId,view.text,view.keyboard)}
  return async update=>{
    const callback=update.callback_query
    if(callback) {
      if(callback.message?.chat?.type!=='private'||callback.from?.is_bot)return
      await telegram.answer(callback.id)
      state.visit(callback.from.id)
      const chatId=callback.message.chat.id
      if(callback.data==='about'){state.value.about++;return telegram.send(chatId,aboutProject(),infoKeyboard)}
      if(callback.data==='tour'){state.value.tours++;return telegram.send(chatId,tour,tourKeyboard)}
      if(callback.data==='unavailable')return telegram.send(chatId,'Демонстрационный сайт ещё готовится. Пока можно ознакомиться с описанием проекта.',infoKeyboard)
      return menu(callback.from,chatId)
    }
    const message=update.message
    if(message?.chat?.type!=='private'||!message.from||message.from.is_bot)return
    const match=/^\/(start|menu|help|about|tour|stats|id)(?:@[A-Za-z0-9_]+)?(?:\s+([^\s]+))?\s*$/i.exec(message.text||'')
    const command=match?.[1]?.toLowerCase()
    const user=message.from,chatId=message.chat.id
    state.visit(user.id,command==='start'?(match[2]||'direct'):undefined)
    if(command==='id')return telegram.send(chatId,`Ваш Telegram ID: <code>${user.id}</code>\nДля статистики автор может указать свой ID в TELEGRAM_OWNER_ID.`)
    if(command==='stats') {
      if(String(user.id)!==config.owner)return telegram.send(chatId,'Статистика доступна автору презентации. Для просмотра проекта отправьте /menu.')
      const s=state.stats()
      return telegram.send(chatId,`<b>Статистика презентации</b>\n\nПосетителей бота: ${s.visitors}\nЗапусков /start: ${s.starts}\nВыдано меню: ${s.menus}\nОткрытий описания: ${s.about}\nПросмотров сценария: ${s.tours}\n\nСчитаются запуски бота, а не сканирования QR. Обычные кнопки-ссылки не присылают событие нажатия боту.`)
    }
    if(command==='about'){state.value.about++;return telegram.send(chatId,aboutProject(),infoKeyboard)}
    if(command==='tour'||command==='help'){state.value.tours++;return telegram.send(chatId,tour,tourKeyboard)}
    return menu(user,chatId)
  }
}
