import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import jwt from 'jsonwebtoken'
import {publicDemoUrl,databaseIdentity,demoChildEnv,assertDemoServer} from '../src/presentation/config.js'
import {createDemoLink,verifyDemoTicket,visitorKey} from '../src/presentation/tickets.js'
import {mainMenu,aboutProject} from '../bot/content.js'
import {readBotConfig,redact} from '../bot/config.js'
import {TelegramClient,TelegramError} from '../bot/telegram.js'
import {BotState,acquireLock} from '../bot/state.js'
import {createHandler} from '../bot/handler.js'

const secret='test-access-only-'.repeat(4)
const env={TELEGRAM_BOT_TOKEN:'123456789:FAKE_TEST_TOKEN_NOT_A_REAL_SECRET',DATABASE_URL:'postgresql://qa:unused@localhost:5432/praktika',DEMO_DATABASE_URL:'postgresql://qa:unused@127.0.0.1:5432/praktika_demo',DEMO_PUBLIC_URL:'https://demo.example.org',DEMO_ACCESS_SECRET:secret,DEMO_JWT_SECRET:'test-session-only-'.repeat(4),JWT_SECRET:'test-primary-only-'.repeat(4)}
const user={id:123456,first_name:'<Daniil & Co>'}
const tokenFrom=link=>new URLSearchParams(new URL(link).hash.slice(1)).get('ticket')
const claims={purpose:'presentation-access',visitor:visitorKey(user.id,secret),role:'student'}
const ticketOptions={issuer:'praktika-presentation-bot',audience:'praktika-demo-access',algorithm:'HS256'}

test('Main menu has exactly three working buttons; name is escaped',()=>{
 const view=mainMenu(user,readBotConfig(env))
 assert.equal(view.keyboard.flat().length,3)
 assert.equal(view.keyboard[0][0].callback_data,'about')
 assert.match(view.text,/&lt;Daniil &amp; Co&gt;/)
 for(const [index,role] of [[1,'student'],[2,'admin']]) {
  const link=view.keyboard[index][0].url
  assert.equal(new URL(link).origin,env.DEMO_PUBLIC_URL)
  assert.equal(new URL(link).search,'')
  assert.equal(verifyDemoTicket(tokenFrom(link),secret).role,role)
  assert.ok(!link.includes(String(user.id)))
 }
})

test('Description matches real curriculum; fallback buttons explain missing site',()=>{
 assert.match(aboutProject(),/6 предметов · 12 блоков · 26 занятий/)
 const config=readBotConfig({TELEGRAM_BOT_TOKEN:env.TELEGRAM_BOT_TOKEN})
 assert.equal(config.ready,false)
 const buttons=mainMenu(user,config).keyboard.flat()
 assert.equal(buttons[1].callback_data,'unavailable')
 assert.ok(buttons.every(b=>!b.url))
})

test('Tickets preserve visitor identity between roles and reject altered, expired and foreign tokens',()=>{
 const a=verifyDemoTicket(tokenFrom(createDemoLink(user.id,'student',env)),secret)
 const b=verifyDemoTicket(tokenFrom(createDemoLink(user.id,'admin',env)),secret)
 assert.equal(a.visitor,b.visitor)
 assert.notEqual(a.visitor,visitorKey(user.id+1,secret))
 assert.throws(()=>verifyDemoTicket(jwt.sign(claims,'other'.repeat(10),ticketOptions),secret))
 assert.throws(()=>verifyDemoTicket(jwt.sign(claims,secret,{...ticketOptions,expiresIn:-1}),secret))
 for(const value of [{...claims,role:'root'},{...claims,purpose:'login'},{...claims,visitor:'123'},claims]) {
  const opts=value===claims?{...ticketOptions,audience:'other'}:ticketOptions
  assert.throws(()=>verifyDemoTicket(jwt.sign(value,secret,opts),secret))
 }
 assert.throws(()=>verifyDemoTicket('x'.repeat(2049),secret))
 assert.throws(()=>createDemoLink(user.id,'root',env))
})

test('Public origin requires HTTPS, with an explicit local testing exception',()=>{
 for(const value of ['http://example.org','https://demo.example.org/path','https://user:password@demo.example.org','https://demo.example.org?key=x','https://demo.example.org#fragment'])assert.throws(()=>publicDemoUrl({DEMO_PUBLIC_URL:value}))
 assert.equal(publicDemoUrl({DEMO_PUBLIC_URL:'http://127.0.0.1:3001',DEMO_ALLOW_LOCAL:'true'}),'http://127.0.0.1:3001')
 assert.equal(publicDemoUrl({}),null)
})

test('Demo launcher rejects primary database even when credentials, schema or loopback alias differ',()=>{
 const same={...env,DEMO_DATABASE_URL:'postgresql://other:different@127.0.0.1:5432/praktika?schema=other'}
 assert.throws(()=>demoChildEnv(same),/основную базу/)
 assert.equal(databaseIdentity('postgresql://u:p@[::1]:5432/praktika'),databaseIdentity(env.DATABASE_URL))
 const child=demoChildEnv(env)
 assert.equal(child.DATABASE_URL,env.DEMO_DATABASE_URL)
 assert.equal(child.JWT_SECRET,env.DEMO_JWT_SECRET)
 assert.equal(child.PRAKTIKA_PRIMARY_DATABASE_URL,env.DATABASE_URL)
 assert.equal(child.PRAKTIKA_DEMO_MODE,'1')
 assertDemoServer(child)
 assert.throws(()=>assertDemoServer(env))
 assert.throws(()=>assertDemoServer({...child,DATABASE_URL:env.DATABASE_URL}))
 assert.throws(()=>demoChildEnv({...env,DEMO_PORT:'0'}))
})

test('Telegram adapter sends structured buttons and hides network URLs and secrets',async()=>{
 const calls=[]
 const telegram=new TelegramClient(env.TELEGRAM_BOT_TOKEN,{fetchImpl:async(url,request)=>{calls.push(JSON.parse(request.body));return {ok:true,json:async()=>({ok:true,result:{message_id:1}})}}})
 await telegram.send(user.id,'<b>Hello</b>',[[{text:'About',callback_data:'about'}]])
 assert.equal(calls[0].parse_mode,'HTML')
 assert.equal(calls[0].reply_markup.inline_keyboard[0][0].callback_data,'about')
 const broken=new TelegramClient(env.TELEGRAM_BOT_TOKEN,{fetchImpl:async()=>{throw Error('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/getMe')}})
 await assert.rejects(()=>broken.call('getMe'),e=>e instanceof TelegramError&&!e.message.includes(env.TELEGRAM_BOT_TOKEN))
 const limited=new TelegramClient(env.TELEGRAM_BOT_TOKEN,{fetchImpl:async()=>({ok:false,status:429,json:async()=>({ok:false,error_code:429,description:'Too many requests',parameters:{retry_after:2}})})})
 await assert.rejects(()=>limited.call('getMe'),e=>e.code===429&&e.retryAfter===2)
 assert.ok(!redact('secret '+env.TELEGRAM_BOT_TOKEN,env.TELEGRAM_BOT_TOKEN).includes(env.TELEGRAM_BOT_TOKEN))
})

test('Handler starts menu, answers callbacks first, rejects groups and protects author stats',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'praktika-handler-'))
 try {
  const state=await new BotState(directory).load()
  const calls=[]
  const telegram={send:async(...args)=>calls.push(['send',...args]),answer:async(...args)=>calls.push(['answer',...args])}
  const handle=createHandler({telegram,config:readBotConfig({...env,TELEGRAM_OWNER_ID:String(user.id)}),state})
  const message=(text,from=user,type='private')=>({message:{from,chat:{id:from.id,type},text}})
  await handle(message('/start defense'))
  assert.equal(state.value.starts,1)
  assert.equal(state.value.sources.defense,1)
  assert.equal(calls.at(-1)[3].flat().length,3)
  await handle({callback_query:{id:'callback-test',data:'about',from:user,message:{chat:{id:user.id,type:'private'}}}})
  assert.equal(calls.at(-2)[0],'answer')
  assert.match(calls.at(-1)[2],/Что такое/)
  await handle(message('/stats',{id:654321}))
  assert.match(calls.at(-1)[2],/доступна автору/)
  await handle(message('/stats'))
  assert.match(calls.at(-1)[2],/Посетителей бота/)
  const count=calls.length
  await handle(message('/start',user,'group'))
  assert.equal(calls.length,count)
  await state.save()
  const raw=await readFile(join(directory,'telegram-state.json'),'utf8')
  assert.ok(!raw.includes(String(user.id)))
  assert.ok(!raw.includes(user.first_name))
  assert.equal((await new BotState(directory).load()).value.starts,1)
 } finally {await rm(directory,{recursive:true,force:true})}
})

test('Only one bot process owns a state directory; stale locks recover',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'praktika-lock-'))
 try {
  const release=await acquireLock(directory)
  await assert.rejects(()=>acquireLock(directory),/уже запущен/)
  await release()
  await writeFile(join(directory,'bot.lock'),'2147483647')
  const releaseStale=await acquireLock(directory)
  await releaseStale()
 } finally {await rm(directory,{recursive:true,force:true})}
})
