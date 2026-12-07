import learning from '../prisma/course-data.js'
import {createDemoLink} from '../src/presentation/tickets.js'
export const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function mainMenu(user,config) {
  const first=escapeHtml(String(user.first_name||'').replace(/[\u0000-\u001f]/g,'').slice(0,60))
  const hello=first?`Здравствуйте, ${first}!`:'Здравствуйте!'
  const expiry=config.ready?'\n\nСсылки действуют 30 минут. Для новых ссылок отправьте /menu.':''
  const status=config.ready?'Выберите роль и исследуйте сайт вместе с автором. Оба кабинета работают с тестовыми данными.':'Описание проекта уже доступно. Кабинеты появятся после подключения демонстрационного сайта.'
  return {text:`<b>Такт · демонстрация проекта</b>\n\n${hello}\n\nПеред вами учебная платформа для записи на занятия, изучения материалов и проверки практических работ.\n\n${status}${expiry}`,keyboard:[[{text:'О проекте',callback_data:'about'}],[config.ready?{text:'Кабинет ученика',url:createDemoLink(user.id,'student',config.env)}:{text:'Кабинет ученика',callback_data:'unavailable'}],[config.ready?{text:'Кабинет администратора',url:createDemoLink(user.id,'admin',config.env)}:{text:'Кабинет администратора',callback_data:'unavailable'}]]}
}
export function aboutProject() {
  const courses=learning.courses.length
  const lessons=new Set(learning.courses.flatMap(c=>c.lessonIds)).size
  const blocks=Object.values(learning.guides||{}).reduce((sum,g)=>sum+g.units.length,0)
  return `<b>Что такое «Такт»</b>\n\nСистема записи на занятия с REST API и личным кабинетом обучающегося. Проект объединяет интерфейс, сервер и PostgreSQL.\n\n<b>Ученик</b>\nВыбирает предметы, записывается и отменяет запись, читает конспекты, сдаёт практические работы и получает оценку с комментарием.\n\n<b>Администратор</b>\nУправляет расписанием, проверяет работы и смотрит журнал API. В демонстрационном кабинете вам показываются работы вашего парного ученика.\n\n<b>Учебная программа</b>\n${courses} предметов · ${blocks} блоков · ${lessons} занятий. Frontend, backend, базы данных, проектирование интерфейсов, QA и сети.\n\n<b>Как это работает</b>\nHTML, CSS и JavaScript → Express → Prisma → PostgreSQL. Авторизация через JWT, права проверяются сервером.\n\nЭто интерактивная демонстрация: записи, работы и оценки сохраняются в отдельной тестовой базе.`
}
export const tour=`<b>Проверка проекта за несколько минут</b>\n\n<b>1. Откройте кабинет ученика.</b>\nВ «Моих курсах» выберите Backend и REST API, затем первое занятие. На вкладке «Практическое задание» отправьте пробный ответ длиной от 20 символов.\n\n<b>2. Проверьте запись.</b>\nОткройте расписание, выберите занятие со свободными местами и запишитесь. В «Моих записях» можно отменить запись.\n\n<b>3. Откройте кабинет администратора.</b>\nВ меню перейдите в «Работы студентов». Найдите отправленный ответ, поставьте балл и напишите комментарий.\n\n<b>4. Вернитесь в кабинет ученика.</b>\nОценка появится в «Моих оценках», а комментарий — внутри задания. Обновите страницу: результат останется.\n\nКнопки в меню бота возвращают вас к той же паре кабинетов. Вкладка браузера использует последнюю выбранную роль.\n\nДля новых ссылок — /menu.`
export const infoKeyboard=[[{text:'Как проверить функции',callback_data:'tour'}],[{text:'Вернуться к выбору роли',callback_data:'menu'}]]
export const tourKeyboard=[[{text:'Открыть меню проекта',callback_data:'menu'}]]
