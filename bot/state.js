import {mkdir,readFile,writeFile,rename,open,unlink} from 'node:fs/promises'
import {join} from 'node:path'
import {createHmac,randomBytes} from 'node:crypto'
export class BotState {
  constructor(directory){this.directory=directory;this.file=join(directory,'telegram-state.json');this.value={offset:0,salt:randomBytes(32).toString('hex'),visitors:{},starts:0,menus:0,about:0,tours:0,sources:{}}}
  async load(){await mkdir(this.directory,{recursive:true,mode:0o700});try{const saved=JSON.parse(await readFile(this.file,'utf8'));if(!Number.isSafeInteger(saved.offset)||saved.offset<0||typeof saved.salt!=='string'||saved.salt.length<32)throw new Error('Некорректное состояние');this.value={...this.value,...saved}}catch(e){if(e.code!=='ENOENT')throw new Error('Не удалось прочитать состояние бота. Сохраните копию .runtime и проверьте telegram-state.json.')}return this}
  async save(){const temp=this.file+'.tmp';await writeFile(temp,JSON.stringify(this.value,null,2),{mode:0o600});await rename(temp,this.file)}
  visit(userId,start){const key=createHmac('sha256',this.value.salt).update(String(userId)).digest('hex');if(Object.keys(this.value.visitors).length<10000||this.value.visitors[key])this.value.visitors[key]=true;if(start!==undefined){this.value.starts++;const source=/^[A-Za-z0-9_-]{1,64}$/.test(start)?start:'direct';this.value.sources[source]=(this.value.sources[source]||0)+1}}
  stats(){return {visitors:Object.keys(this.value.visitors).length,starts:this.value.starts,menus:this.value.menus,about:this.value.about,tours:this.value.tours}}
}
export async function acquireLock(directory) {
  await mkdir(directory,{recursive:true,mode:0o700})
  const file=join(directory,'bot.lock')
  try{const handle=await open(file,'wx',0o600);await handle.writeFile(String(process.pid));await handle.close()}
  catch(error) {
    if(error.code!=='EEXIST')throw error
    let pid
    try{pid=Number(await readFile(file,'utf8'))}catch{throw new Error('Не удалось прочитать блокировку бота. Остановите процессы и проверьте .runtime/bot.lock.')}
    if(!Number.isSafeInteger(pid)||pid<1)throw new Error('Блокировка бота ещё записывается или повреждена. Остановите процессы перед удалением .runtime/bot.lock.')
    try{process.kill(pid,0)}catch(probe){
      if(probe.code==='ESRCH'){await unlink(file);return acquireLock(directory)}
      throw new Error('Нельзя проверить процесс бота. Проверьте права на .runtime/bot.lock.')
    }
    throw new Error('Бот уже запущен из этой папки. Оставьте только один процесс.')
  }
  return ()=>unlink(file).catch(()=>{})
}
