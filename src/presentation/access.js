import {randomBytes} from 'node:crypto'
import {db} from '../db.js'
import {HttpError} from '../errors.js'
import {hashPassword,startSession} from '../security.js'
import {assertDemoServer} from './config.js'
import {verifyDemoTicket,demoEmail} from './tickets.js'
export async function demoSession(req,res) {
  assertDemoServer()
  let access
  try{access=verifyDemoTicket(req.body?.ticket,process.env.DEMO_ACCESS_SECRET)}catch{throw new HttpError(401,'Ссылка недействительна или истекла. Откройте меню Telegram-бота и получите новую ссылку.')}
  const email=demoEmail(access.visitor,access.role)
  const role=access.role==='admin'?'admin':'user'
  const name=(role==='admin'?'Демо-администратор ':'Ученик ')+access.visitor.slice(0,4).toUpperCase()
  let user=await db.user.findUnique({where:{email},select:{id:true,name:true,email:true,role:true}})
  if(!user)user=await db.user.upsert({where:{email},create:{email,name,role,passwordHash:await hashPassword(randomBytes(32).toString('hex'))},update:{},select:{id:true,name:true,email:true,role:true}})
  if(user.role!==role)throw new HttpError(409,'Демонстрационный аккаунт имеет другую роль. Обратитесь к автору проекта.')
  if(role==='user') {
    const courses=await db.course.findMany({where:{id:{in:['frontend','backend','databases']}},select:{id:true}})
    await db.enrollment.createMany({data:courses.map(course=>({userId:user.id,courseId:course.id})),skipDuplicates:true})
  }
  res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer'})
  return startSession(req,res,user,200)
}
