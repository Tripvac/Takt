import express from 'express';import jwt from 'jsonwebtoken';import assert from 'node:assert/strict';import {randomBytes} from 'node:crypto';import {api} from './src/routes.js';import {db} from './src/db.js';import {handleErrors} from './src/errors.js';
process.env.JWT_SECRET=randomBytes(32).toString('hex');const token=jwt.sign({},process.env.JWT_SECRET,{issuer:'praktika-local',audience:'praktika',subject:'7',algorithm:'HS256'});
const lesson={id:1,title:'SQL',capacity:5,date:new Date('2026-12-07'),courseId:'databases',teacher:{id:2,name:'Ирина'},_count:{bookings:2,grades:0}};let done=false;
db.user.findUnique=async()=>({id:7,role:'user',name:'Даниил'});db.lesson.findMany=async({where})=>where.category?[]:[lesson];db.lesson.findUnique=async({where})=>where.id===1?lesson:null;db.enrollment.findMany=async()=>[];db.submission.findMany=async()=>[];db.lessonProgress.findMany=async()=>done?[{classId:1}]:[];db.$transaction=async fn=>fn({enrollment:{upsert:async()=>{}},lessonProgress:{upsert:async()=>{done=true},deleteMany:async()=>{done=false}}});
const app=express();app.use('/api',express.json(),api);app.use(handleErrors);const srv=app.listen(0,'127.0.0.1');await new Promise(r=>srv.once('listening',r));const root='http://127.0.0.1:'+srv.address().port+'/api';const logs=[];
async function test(name,path,status,pred,body,auth=false){let method=body===undefined?'GET':'PUT';let resp=await fetch(root+path,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});let data=await resp.json();assert.equal(resp.status,status);assert.ok(pred(data));logs.push({name,method,path:'/api'+path,auth,body,status,data})}
try{
await test('Список занятий','/classes',200,x=>x.data[0].availableSeats===3);
await test('Карточка занятия','/classes/1',200,x=>x.data.id===1);
await test('Пустая выборка','/classes?category=net',200,x=>x.data.length===0);
await test('Неизвестная категория','/classes?category=other',400,x=>!!x.message);
await test('Некорректный номер','/classes/0',400,x=>!!x.message);
await test('Отсутствующее занятие','/classes/98765',404,x=>!!x.message);
await test('Кабинет без входа','/learning/me',401,x=>!!x.message);
await test('Отметка без входа','/classes/1/progress',401,x=>!!x.message,{completed:true});
await test('Строка вместо логического значения','/classes/1/progress',400,x=>!!x.message,{completed:'true'},true);
await test('Несуществующий урок','/classes/98765/progress',404,x=>!!x.message,{completed:true},true);
await test('Сохранение отметки','/classes/1/progress',200,x=>x.data.completed&&done,{completed:true},true);
await test('Повторная отметка','/classes/1/progress',200,x=>x.data.completed&&done,{completed:true},true);
await test('Чтение после сохранения','/learning/me',200,x=>x.data.progress.length===1,undefined,true);
await test('Снятие отметки','/classes/1/progress',200,x=>!x.data.completed&&!done,{completed:false},true);
await test('Чтение после снятия','/learning/me',200,x=>x.data.progress.length===0,undefined,true);
console.log(JSON.stringify(logs,null,2))
}finally{srv.close()}
