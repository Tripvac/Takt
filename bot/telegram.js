import {redact} from './config.js'
export class TelegramError extends Error {
  constructor(method,code,description,retryAfter=0) {
    super(`Telegram ${method}: ${description}`)
    this.name='TelegramError';this.code=code;this.retryAfter=retryAfter
  }
}
export class TelegramClient {
  constructor(token,{fetchImpl=fetch,signal}={}){this.token=token;this.fetch=fetchImpl;this.signal=signal}
  async call(method,body={}) {
    if(!/^[A-Za-z][A-Za-z0-9]+$/.test(method))throw new Error('Неизвестный метод Telegram.')
    const controller=new AbortController()
    const onAbort=()=>controller.abort()
    if(this.signal?.aborted)controller.abort()
    else this.signal?.addEventListener('abort',onAbort,{once:true})
    const timer=setTimeout(()=>controller.abort(),method==='getUpdates'?35000:15000)
    try {
      const response=await this.fetch(`https://api.telegram.org/bot${this.token}/${method}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal})
      const payload=await response.json().catch(()=>null)
      if(!response.ok||!payload?.ok)throw new TelegramError(method,payload?.error_code||response.status,redact(payload?.description||'Сервис вернул некорректный ответ.',this.token),Number(payload?.parameters?.retry_after)||0)
      return payload.result
    } catch(error) {
      if(this.signal?.aborted)throw new Error('Остановка бота.')
      if(error instanceof TelegramError)throw error
      // Ошибки fetch могут содержать адрес с токеном: исходное исключение не логируется.
      throw new TelegramError(method,0,'Не удалось связаться с Telegram. Проверьте соединение.')
    } finally {clearTimeout(timer);this.signal?.removeEventListener('abort',onAbort)}
  }
  send(chatId,text,keyboard){return this.call('sendMessage',{chat_id:chatId,text,parse_mode:'HTML',link_preview_options:{is_disabled:true},...(keyboard?{reply_markup:{inline_keyboard:keyboard}}:{})})}
  answer(id){return this.call('answerCallbackQuery',{callback_query_id:id})}
}
