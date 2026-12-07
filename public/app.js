
'use strict';

const icons = {
  network: '<rect x="8" y="3" width="8" height="5" rx="1"/><rect x="2" y="16" width="8" height="5" rx="1"/><rect x="14" y="16" width="8" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  book: '<path d="M4 19V6a2 2 0 0 1 2-2h13v16H6a2 2 0 0 1 0-4h13M8 8h7m-7 4h5"/>',
  grades: '<path d="M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5"/>',
  logout: '<path d="M13 5H5v14h8m-2-7h10m-4-4 4 4-4 4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6"/><circle cx="10" cy="7" r="4"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  chevRight: '<path d="m9 18 6-6-6-6"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  design: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11m4-7h4m-4 3h3"/>',
  filter: '<path d="M4 7h16M7 12h10m-7 5h4"/>',
};
function icon(name, className = '') {
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}
let teachers = structuredClone(seedTeachers);
const subjects = {dev:{name:'Разработка',icon:'code'},design:{name:'Дизайн',icon:'design'},db:{name:'Базы данных',icon:'database'},qa:{name:'Тестирование',icon:'grades'},net:{name:'Сети',icon:'network'}};
// СВОЯ ДАТА: YYYY-MM-DD для открытия календаря; пустая строка — сегодняшний день.
const calendarStart = '';
const calendarNow = new Date();
const campusClock = Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Almaty',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(calendarNow).map(part=>[part.type,part.value]));
const sampleDay = calendarStart || `${campusClock.year}-${campusClock.month}-${campusClock.day}`;
const connected = document.querySelector('meta[name="praktika-api"]').content === 'server';
const personalPages = new Set(['profile','courses','grades','bookings','lesson']);
const adminPages = new Set(['admin','api','submissions']);
const initialData = () => ({lessons:structuredClone(seedLessons), courses:structuredClone(seedCourses), bookings:[], grades:[], enrollments:[], progress:[], submissions:[]});
let data = initialData();
const helpSections = [['account','Вход и регистрация'],['courses','Предметы и обучение'],['bookings','Запись на занятия'],['assignments','Практические работы'],['grades','Оценки и обратная связь'],['appearance','Тема оформления']];
const screens = {help:'Помощь',catalog:'Предметы', profile:'Личный кабинет', courses:'Мои курсы', grades:'Мои оценки', schedule:'Расписание', bookings:'Мои записи', teachers:'Преподаватели', admin:'Управление занятиями', api:'Журнал API', submissions:'Работы студентов', course:'Предмет', lesson:'Занятие'};
function parseRoute(value) {
  const [page, argument] = value.replace(/^#/, '').split('/');
  if(page==='help')return {page:'help',helpSection:helpSections.some(([key])=>key===argument)?argument:null};
  if (page === 'course' && /^[a-z][a-z0-9-]{0,49}$/.test(argument || '')) return {page,course:argument};
  if (page === 'lesson' && /^[1-9][0-9]{0,8}$/.test(argument || '')) return {page,lessonId:Number(argument)};
  return {page:Object.hasOwn(screens,page) && !['course','lesson'].includes(page) ? page : 'catalog'};
}
const state = {
  ...parseRoute(location.hash), role:'guest', selected:sampleDay, filter:'all', teacher:null, courseQuery:'', courseFilter:'all',
  logs:[], logId:0, openLogs:new Set(), profile:null, loading:connected, error:'', saving:false,
  lessonTab:'notes', contentCache:new Map(), activity:[], adminSubmissions:[], routeBusy:false,
};
const totals = (lesson) => connected ? lesson.occupied :
  lesson.occupied + data.bookings.filter(b => b.classId === lesson.id).length;
const booked = (id) => data.bookings.find(b => b.classId === id);
const teacherOf = (lesson) => teachers.find(teacher => teacher.id === lesson.teacherId);
const findLesson = (id) => data.lessons.find(lesson => lesson.id === id);
const orderLessons = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
const main = document.querySelector('#main');
const dialog = document.querySelector('#dialog');
const menu = document.querySelector('#menu');
const toast = document.querySelector('#toast');
let toastTimer;
let dialogTrigger;

function escapeText(value) {
  const escapes = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
  return String(value).replace(/[&<>"']/g, char => escapes[char]);
}
const asDate = (day) => new Date(day + 'T00:00:00Z');
function dateText(day, options) {
  return new Intl.DateTimeFormat('ru-RU', {...options, timeZone: 'UTC'}).format(asDate(day));
}
function offsetDay(day, days) {
  const date = asDate(day);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
const dayLabel = (day) => dateText(day, {day: 'numeric', month: 'long'});
const weekday = (day) => dateText(day, {weekday: 'long'});
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);
function weekOf(day) {
  const offset = (asDate(day).getUTCDay() + 6) % 7;
  return Array.from({length: 7}, (_, index) => offsetDay(day, index - offset));
}
function weekLabel(days) {
  const [first, last] = [days[0], days[6]];
  const start = first.slice(0, 7) === last.slice(0, 7) ? Number(first.slice(-2)) : dayLabel(first);
  return `${start}–${dayLabel(last)} ${last.slice(0, 4)}`;
}
function endTime(lesson) {
  const [hours, minutes] = lesson.time.split(':').map(Number);
  const finish = hours * 60 + minutes + lesson.duration;
  return `${String(Math.floor(finish / 60)).padStart(2, '0')}:${String(finish % 60).padStart(2, '0')}`;
}
function plural(number, words) {
  const tens = number % 100;
  if (tens >= 11 && tens <= 14) return words[2];
  const last = number % 10;
  return last === 1 ? words[0] : last >= 2 && last <= 4 ? words[1] : words[2];
}
function publicLesson(lesson) {
  return {
    id: lesson.id, title: lesson.name, category: lesson.subject,
    date: lesson.date, startTime: lesson.time, durationMinutes: lesson.duration,
    room: lesson.room, capacity: lesson.capacity, availableSeats: lesson.capacity - totals(lesson),
    teacher: {id: teacherOf(lesson).id, name: teacherOf(lesson).name},
  };
}
function log(method, path, status, response, request) {
  if (state.role !== 'admin') return;
  const id = ++state.logId;
  state.logs.unshift({id, method, path, status, response, request});
  if (state.logs.length > 20) state.openLogs.delete(state.logs.pop().id);
}
function listedLessons() {
  return data.lessons.filter(l => l.date === state.selected &&
    (state.filter === 'all' || state.filter === l.subject) &&
    (!state.teacher || state.teacher === l.teacherId)).sort(orderLessons);
}
function logSchedule() {
  if (connected) return;
  const params = new URLSearchParams({date: state.selected});
  if (state.filter !== 'all') params.set('category', state.filter);
  if (state.teacher) params.set('teacherId', state.teacher);
  log('GET', '/api/classes?' + params, 200, {data: listedLessons().map(publicLesson)});
}
function logPage() {
  if (connected) return;
  if (state.page === 'schedule') logSchedule();
  if (state.page === 'admin') log('GET', '/api/classes', 200, {data: [...data.lessons].sort(orderLessons).map(publicLesson)});
  if (state.page === 'grades') log('GET', '/api/grades/me', 200, {data: grades()});
  if (state.page === 'teachers') log('GET', '/api/teachers', 200, {data: teachers.map(({id, name, field}) => ({id, name, field}))});
  if (state.page === 'bookings') log('GET', '/api/bookings/me', 200, {data: data.bookings.map(b => ({id: b.id, class: publicLesson(findLesson(b.classId))}))});
}
function navButton(page, pictogram, count = '') {
  const title = page === 'admin' ? 'Управление' : screens[page];
  return `<button type="button" class="nav-item" data-page="${page}" ${state.page === page ? 'aria-current="page"' : ''}>${icon(pictogram)}<span>${title}</span>${count}</button>`;
}

function renderNav() {
  const presentationNotice = document.querySelector('#presentation-notice');
  if (presentationNotice) presentationNotice.hidden = document.querySelector('meta[name="praktika-presentation"]')?.content !== 'true';
  const notice=document.querySelector('#presentation-notice');
  if(notice)notice.hidden=document.querySelector('meta[name="praktika-presentation"]')?.content!=='true';
  const signedIn = Boolean(state.profile);
  document.querySelector('.masthead').classList.toggle('is-signed-in', signedIn);
  const pages = signedIn ? ['profile','courses','catalog','schedule','grades'] : ['catalog','schedule','teachers'];
  const active = ['course','lesson'].includes(state.page) ? 'catalog' : state.page;
  document.querySelector('#mobile-current-page').textContent = screens[active] || 'Учебный кабинет';
  document.querySelectorAll('.help-link').forEach(link => {if(state.page==='help')link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  document.querySelector('#primary-nav').innerHTML = pages.map(page =>
    `<button type="button" class="primary-link" data-page="${page}" ${active === page ? 'aria-current="page"' : ''}>${screens[page]}</button>`).join('');
  const mobile = pages.map(page => navButton(page, {profile:'user',courses:'book',catalog:'grid',schedule:'calendar',grades:'grades',teachers:'users'}[page])).join('');
  const personal = signedIn ? navButton('bookings','bookmark',data.bookings.length ? `<span class="nav-count">${data.bookings.length}</span>` : '') + navButton('teachers','users') : '';
  const admin = state.role === 'admin' ? `<div class="menu-group"><span class="menu-caption">Администрирование</span>${navButton('admin','grid')}${navButton('submissions','grades')}${navButton('api','code')}</div>` : '';
  const account = signedIn ? `<button class="nav-item" type="button" data-action="sign-out">${icon('logout')}Выйти из аккаунта</button>` : `<button class="nav-item" type="button" data-action="sign-in">${icon('user')}Войти в кабинет</button>`;
  document.querySelector('#nav').innerHTML = `<div class="menu-group menu-mobile">${mobile}</div>${personal ? `<div class="menu-group">${personal}</div>` : ''}${admin}<div class="menu-group">${account}</div>`;
  menu.classList.toggle('has-active-page', ['bookings','teachers',...adminPages].includes(state.page));
  const identity = document.querySelector('#identity');
  identity.hidden = !signedIn;
  const name = state.profile?.name || '';
  identity.innerHTML = signedIn ? `<span class="avatar" aria-hidden="true">${escapeText(name[0]?.toUpperCase() || '')}</span><span class="identity-name">${escapeText(name)}${state.role === 'admin' ? '<small>Администратор</small>' : ''}</span>` : '';
  document.querySelector('#auth-buttons').hidden = signedIn;
  document.querySelectorAll('#auth-buttons button').forEach(button => { button.disabled = state.loading; });
}
function grades() { return data.grades; }
function studyGuide(courseId) { return seedStudyGuides[courseId] || null; }
function courseLessons(courseId) {
  const order=(studyGuide(courseId)?.units || []).flatMap(unit=>unit.lessonIds);
  const rank=new Map(order.map((id,index)=>['praktika-demo-'+id,index]));
  return data.lessons.filter(lesson=>lesson.courseId===courseId).sort((a,b)=>
    (rank.get(a.seedKey) ?? Number.MAX_SAFE_INTEGER)-(rank.get(b.seedKey) ?? Number.MAX_SAFE_INTEGER) || orderLessons(a,b));
}
function syllabusRows(items, allLessons, grouped=false) {
  return items.map(lesson=>{
    const index=allLessons.findIndex(item=>item.id===lesson.id);
    const done=data.progress.some(item=>item.classId===lesson.id);
    const submitted=data.submissions.find(item=>item.classId===lesson.id);
    const heading=grouped?'h4':'h3';
    return `<button type="button" class="syllabus-row" data-lesson="${lesson.id}"><span class="lesson-number ${done?'done':''}">${done?icon('check'):String(index+1).padStart(2,'0')}</span><div><${heading}>${escapeText(lesson.name)}</${heading}><p>Конспект и практика · ${lesson.duration} мин.</p></div><span class="syllabus-state">${submitted?.reviewedAt ? 'Проверено' : submitted ? 'На проверке' : done ? 'Изучено' : ''}</span>${icon('chevRight')}</button>`;
  }).join('');
}
function courseSyllabus(course, lessons) {
  if(!lessons.length)return '<p class="empty">Программа готовится к публикации.</p>';
  const guide=studyGuide(course.id);
  if(!guide)return syllabusRows(lessons,lessons);
  const assigned=new Set();
  const groups=guide.units.map(unit=>{
    const keys=new Set(unit.lessonIds.map(id=>'praktika-demo-'+id));
    const items=lessons.filter(lesson=>keys.has(lesson.seedKey));
    items.forEach(lesson=>assigned.add(lesson.id));
    return {...unit,items};
  }).filter(unit=>unit.items.length);
  const ownLessons=lessons.filter(lesson=>!assigned.has(lesson.id));
  if(ownLessons.length)groups.push({title:'Дополнительные занятия',items:ownLessons});
  return groups.map((unit,index)=>`<section class="syllabus-unit"><div class="syllabus-unit-heading"><span>Блок ${index+1}</span><h3>${escapeText(unit.title)}</h3></div>${syllabusRows(unit.items,lessons,true)}</section>`).join('');
}
function projectBrief(course) {
  const guide=studyGuide(course.id);
  if(!guide)return '';
  return `<section class="panel course-project"><span class="project-kicker">Итог предмета</span><h2>${escapeText(guide.result)}</h2><p>${escapeText(guide.summary)}</p><div class="project-deliverable"><strong>Формат работы</strong><p>${escapeText(guide.deliverable)}</p></div></section>`;
}
function courseProgress(courseId) {
  const lessons = courseLessons(courseId);
  const completed = lessons.filter(lesson => data.progress.some(item => item.classId === lesson.id)).length;
  return {completed,total:lessons.length,percent:lessons.length ? Math.round(completed / lessons.length * 100) : 0};
}
function courseItems() {
  return data.courses.filter(course => data.enrollments.some(item => item.courseId === course.id));
}

function profilePage() {
  const name = state.profile.name;
  const upcoming = myLessons().filter(({lesson}) => lesson.date >= sampleDay).slice(0, 3);
  const scores = grades();
  const average = scores.length ? Math.round(scores.reduce((sum, grade) => sum + grade.score, 0) / scores.length) : '—';
  const cards = upcoming.map(({lesson}) => `<article class="dashboard-lesson">
    <div class="dashboard-date"><strong>${Number(lesson.date.slice(-2))}</strong><span>${dateText(lesson.date, {month: 'short'})}</span></div>
    <div class="dashboard-lesson-info"><p>${capitalize(weekday(lesson.date))} · ${lesson.time}–${endTime(lesson)}</p>
      <button type="button" class="lesson-title" data-action="detail" data-id="${lesson.id}">${escapeText(lesson.name)}</button>
      <span>${teacherOf(lesson).name} · ${escapeText(lesson.room)}</span></div>
    ${button('Моя запись', 'data-page="bookings"', 'chevRight')}
  </article>`).join('');
  return header('Личный кабинет', button('Открыть расписание', 'data-page="schedule"', 'calendar'), `Здравствуйте, ${escapeText(name)}.`) +
    `<section class="dashboard-stats" aria-label="Учебная сводка">
      <div><span>Мои курсы</span><strong>${courseItems().length}</strong></div>
      <div><span>Записи на занятия</span><strong>${data.bookings.length}</strong></div>
      <div><span>Средний балл</span><strong>${average}<small>${scores.length ? ' / 100' : ''}</small></strong></div>
    </section>
    <div class="dashboard-columns">
      <section class="panel dashboard-next" aria-labelledby="dashboard-next-title">
        <div class="dashboard-section-head"><h2 id="dashboard-next-title">Ближайшие занятия</h2>
          <button type="button" class="text-button" data-page="bookings">Все записи </button></div>
        ${cards || `<div class="empty"><b>Предстоящих записей нет</b>${button('Выбрать занятие', 'data-page="schedule"')}</div>`}
      </section>
      <section class="panel dashboard-grades" aria-labelledby="dashboard-grades-title">
        <div class="dashboard-section-head"><h2 id="dashboard-grades-title">Последние оценки</h2></div>
        ${scores.slice(0, 3).map(grade => `<div class="dashboard-grade"><div><p>${escapeText(grade.title)}</p><span>${dayLabel(grade.date)}</span></div><strong>${grade.score}</strong></div>`).join('') || '<p class="empty">Оценок пока нет.</p>'}
        <button type="button" class="text-button grades-link" data-page="grades">Все оценки </button>
      </section>
    </div>
    <section class="profile-courses" aria-label="Ваши курсы"><div class="dashboard-section-head"><h2>Мои курсы</h2>
      <button type="button" class="text-button" data-page="courses">Обзор курсов </button></div>
      <div class="course-grid">${courseCards('', true)}</div></section>`;
}

function courseVisual(course) {
  const fallback = { dev:'frontend', design:'design', db:'databases', qa:'qa', net:'networks' };
  return UI_ASSETS[course.id] || UI_ASSETS[fallback[course.category]] || UI_ASSETS.frontend;
}
function courseCover(course) {
  const visual = courseVisual(course);
  return `<div class="course-cover"><img src="${visual.image}" width="960" height="500" alt="${escapeText(visual.alt || visual.label)}" loading="lazy" decoding="async"></div>`;
}
function courseTools(course) {
  return (courseVisual(course).tools || '').split(' · ').filter(Boolean);
}
function stackTags(course, className = '') {
  return `<ul class="stack-tags ${className}" aria-label="Изучаемые технологии">${courseTools(course).map(tool=>`<li>${escapeText(tool)}</li>`).join('')}</ul>`;
}
function lessonTools(lesson) {
  const title = lesson.name.toLowerCase();
  if(title.includes('css'))return ['HTML','CSS','Flexbox','Grid'];
  if(title.includes('javascript')||title.includes('формы:'))return ['JavaScript','DOM','Fetch API'];
  if(title.includes('figma')||lesson.subject==='design')return ['Figma','Auto Layout','Прототипирование'];
  if(title.includes('prisma'))return ['Prisma','PostgreSQL','SQL'];
  if(lesson.subject==='db')return ['PostgreSQL','SQL','pgAdmin'];
  if(title.includes('postman')||lesson.subject==='qa')return ['Postman','DevTools','Тест-дизайн'];
  if(lesson.subject==='net')return ['TCP/IP','DNS','HTTP'];
  if(lesson.subject==='dev' && lesson.courseId==='backend')return ['Node.js','Express','REST API'];
  return courseTools(data.courses.find(c=>c.id===lesson.courseId)||{});
}
function lessonEditor(lesson, course, content) {
  const tools=lessonTools(lesson);
  return `<section class="panel lesson-stack"><span class="eyebrow">Инструменты занятия</span><h2>С чем будем работать</h2><ul class="stack-tags">${tools.map(tool=>`<li>${escapeText(tool)}</li>`).join('')}</ul>${content?.objectives?.length?`<p>${escapeText(content.objectives[0])}</p>`:''}<span class="lesson-format">${icon('clock')}${lesson.duration} минут · теория и практика</span></section>`;
}
function courseCards(search = state.courseQuery, mine = false) {
  const query = search.trim().toLocaleLowerCase('ru-RU');
  const courses = (mine ? courseItems() : data.courses).filter(course =>
    (state.courseFilter === 'all' || mine || state.courseFilter === course.category) &&
    (course.title + ' ' + course.description + ' ' + courseTools(course).join(' ')).toLocaleLowerCase('ru-RU').includes(query));
  return courses.map(course => {
    const progress = courseProgress(course.id);
    const instructor = teachers.find(t => t.id === course.teacherId);
    const enrolled = data.enrollments.some(item => item.courseId === course.id);
    const visual=courseVisual(course);
    return `<article class="course-card" data-subject="${escapeText(course.category)}">
      <button class="cover-link" type="button" data-course="${course.id}" aria-label="Открыть предмет ${escapeText(course.title)}">${courseCover(course)}<span class="photo-subject">${escapeText(visual.label)}</span></button>
      <div class="course-body"><p class="course-category">${escapeText(subjects[course.category]?.name || course.level)}${enrolled ? '<span class="enrolled-dot">В моих курсах</span>' : ''}</p>
        <h3><button type="button" class="course-name" data-course="${course.id}">${escapeText(course.title)}</button></h3>
        <p class="course-description">${escapeText(course.description)}</p>
        ${stackTags(course)}
        <div class="course-meta"><span>${progress.total} ${plural(progress.total,['занятие','занятия','занятий'])}</span><span>${(Math.round(courseLessons(course.id).reduce((sum,l)=>sum+l.duration,0)/60*10)/10).toLocaleString('ru-RU')} ч практики</span></div>
        <p class="course-teacher">${escapeText(instructor?.name || 'Преподаватель')}</p>
        ${enrolled ? `<div class="course-progress"><div><span>Изучено ${progress.completed} из ${progress.total}</span><b>${progress.percent}%</b></div><progress value="${progress.completed}" max="${progress.total || 1}" aria-label="Прогресс по предмету ${escapeText(course.title)}"></progress></div>` : ''}
        <button type="button" class="text-button course-open" data-course="${course.id}">${enrolled ? 'Продолжить обучение' : 'Программа предмета'}</button>
      </div></article>`;
  }).join('') || `<div class="empty catalog-empty">${icon('book')}<b>${query ? 'Ничего не нашлось' : 'Пока нет выбранных предметов'}</b><p>${query ? 'Попробуйте название технологии, например JavaScript или SQL.' : 'Выберите предмет в каталоге — здесь появятся его материалы и ваш прогресс.'}</p>${button(query ? 'Сбросить поиск' : 'Выбрать предмет', query ? 'data-action="clear-search"' : 'data-page="catalog"', '', 'primary')}</div>`;
}
function extraPractice() {
  const current = sampleDay + `${campusClock.hour}:${campusClock.minute}`;
  const lessons = data.lessons.filter(lesson=>lesson.date+lesson.time>=current).sort(orderLessons).slice(0,3);
  if (!lessons.length) return '';
  return `<section class="practice-section" aria-labelledby="practice-title"><div class="practice-heading"><div><span class="eyebrow">Встречаемся на занятиях</span><h2 id="practice-title">Ближайшая практика</h2></div>${button('Открыть расписание','data-page="schedule"')}</div><div class="practice-grid">${lessons.map(lesson=>`<article class="practice-card"><div class="practice-date"><strong>${dateText(lesson.date,{day:'numeric',month:'short'})}</strong><span>${lesson.time} · ${lesson.duration} мин.</span></div><span class="practice-kind">${escapeText(subjects[lesson.subject].name)} · ${escapeText(lesson.room)}</span><h3>${escapeText(lesson.name)}</h3><ul class="stack-tags">${lessonTools(lesson).slice(0,3).map(tool=>`<li>${escapeText(tool)}</li>`).join('')}</ul><p>${escapeText(teacherOf(lesson).name)}</p><div class="practice-actions">${seatLabel(lesson.capacity-totals(lesson),booked(lesson.id))}${booked(lesson.id)?button('Вы записаны','data-page="bookings"'):button('Записаться',`data-action="book" data-id="${lesson.id}" ${lesson.capacity-totals(lesson)<=0?'disabled':''}`,'','primary')}</div></article>`).join('')}</div></section>`;
}
function catalogPage() {
  const filters = [['all','Все предметы'],...Object.entries(subjects).map(([key,s])=>[key,s.name])];
  return `<section class="campus-hero" aria-labelledby="hero-title"><div class="hero-copy"><span class="hero-eyebrow">ТАКТ / СТУДЕНЧЕСКИЙ ПОРТАЛ</span><h1 id="hero-title">Учёба, в которой<br>есть <span>практика.</span></h1><p>Разбирайтесь в технологиях, решайте задачи и встречайтесь с преподавателями. Ваша программа и запись на занятия — здесь.</p><div class="hero-actions">${button('Выбрать предмет','data-action="browse-courses"','','primary')}${button('Расписание занятий','data-page="schedule"')}</div><div class="hero-facts"><span><strong>${data.courses.length}</strong> предметов</span><span><strong>${data.lessons.length}</strong> занятий с практикой</span><span>Конспекты и обратная связь</span></div></div><figure class="hero-photo"><img src="./assets/images/photos/campus.jpg" alt="Студенты вместе разбирают задачу за ноутбуками" width="1400" height="933" fetchpriority="high"><figcaption><span>Учиться проще, когда можно спросить</span><span>Самостоятельно и с преподавателем</span></figcaption></figure></section>
    <div class="subject-ribbon" aria-label="Технологии программы"><span>JavaScript</span><span>PostgreSQL</span><span>Figma</span><span>Node.js</span><span>Postman</span><span>TCP/IP</span></div>
    <section class="catalog-section" id="subjects" aria-labelledby="subjects-title"><div class="catalog-heading"><div><span class="eyebrow">Учебная программа</span><h2 id="subjects-title">Что будем изучать</h2></div><p>Выберите предмет, посмотрите темы<br>и запишитесь на удобное занятие.</p></div>
    <div class="catalog-toolbar"><div class="catalog-filters" aria-label="Направления">${filters.map(([key,title])=>`<button type="button" class="filter-chip" data-category="${key}" aria-pressed="${state.courseFilter === key}">${title}</button>`).join('')}</div><label class="course-search">${icon('search')}<input type="search" id="course-search" aria-label="Поиск по предметам и технологиям" placeholder="Предмет или технология" value="${escapeText(state.courseQuery)}" maxlength="100"></label></div>
    <div class="course-grid" id="course-grid">${courseCards()}</div></section>${extraPractice()}
    <section class="how-study" aria-labelledby="how-title"><div class="how-intro"><span class="eyebrow">От темы к результату</span><h2 id="how-title">Как проходит обучение</h2><p>Материалы остаются в кабинете — к ним можно вернуться перед занятием или во время работы.</p></div><div class="study-steps"><article>${icon('book')}<h3>Разберите тему</h3><p>Прочитайте конспект, изучите примеры и документацию к инструментам.</p></article><article>${icon('calendar')}<h3>Приходите на практику</h3><p>Выберите время в расписании. В карточке занятия видны преподаватель и свободные места.</p></article><article>${icon('grades')}<h3>Получите обратную связь</h3><p>Отправьте решение преподавателю. Оценка и комментарий появятся рядом с заданием.</p></article></div></section>
    ${!state.profile ? `<section class="guest-invite"><div><span class="eyebrow">Личный кабинет</span><h2>Продолжайте с того места,<br>где остановились</h2><p>Ваши предметы, записи на занятия, работы и оценки.</p></div>${button('Создать аккаунт','data-action="register"','','primary')}</section>` : ''}`;
}
function coursesPage() {
  return header('Мои курсы',button('Добавить предмет','data-page="catalog"','plus'), 'Предметы, которые вы выбрали для изучения.') +
    `<div class="catalog-toolbar"><p class="list-count">${courseItems().length} ${plural(courseItems().length,['предмет','предмета','предметов'])}</p><label class="course-search">${icon('search')}<input type="search" id="course-search" aria-label="Поиск по моим курсам" placeholder="Найти в моих курсах" value="${escapeText(state.courseQuery)}" maxlength="100"></label></div><div class="course-grid" id="course-grid">${courseCards(state.courseQuery,true)}</div>`;
}
function coursePage() {
  const course = data.courses.find(item => item.id === state.course);
  if (!course) return notFound('Предмет не найден');
  const lessons = courseLessons(course.id);
  const instructor = teachers.find(item => item.id === course.teacherId);
  const enrolled = data.enrollments.some(item => item.courseId === course.id);
  const progress = courseProgress(course.id);
  return `<nav class="breadcrumbs" aria-label="Навигационная цепочка"><button type="button" data-page="catalog">Предметы</button>${icon('chevRight')}<span>${escapeText(course.title)}</span></nav>
    <section class="course-intro"><img class="subject-photo" src="${courseVisual(course).image}" width="1000" height="667" alt="${escapeText(courseVisual(course).alt)}" decoding="async"><div class="course-intro-text"><span class="eyebrow">Учебная программа · ${escapeText(course.level)}</span><h1>${escapeText(course.title)}</h1><p>${escapeText(course.description)}</p>${stackTags(course)}<div class="intro-meta"><span>${icon('user')}${escapeText(instructor?.name || '')}</span><span>${icon('book')}${lessons.length} ${plural(lessons.length,['занятие','занятия','занятий'])}</span><span>${icon('calendar')}Конспекты и практические работы</span></div></div></section>
    <div class="learning-layout"><section class="panel syllabus"><div class="dashboard-section-head"><h2>Программа предмета</h2><span class="list-count">${lessons.length} ${plural(lessons.length,['тема','темы','тем'])}</span></div>
      ${courseSyllabus(course,lessons)}</section>
      <aside class="course-aside">${projectBrief(course)}<section class="panel course-about"><h2>Чему вы научитесь</h2><ul>${course.outcomes.map(item=>`<li>${icon('check')}<span>${escapeText(item)}</span></li>`).join('')}</ul>
        ${enrolled ? `<div class="course-progress"><div><span>Ваш прогресс</span><b>${progress.percent}%</b></div><progress value="${progress.completed}" max="${progress.total||1}" aria-label="Прогресс обучения"></progress><small>Изучено ${progress.completed} из ${progress.total} занятий</small></div>${button('Продолжить',`data-lesson="${lessons.find(l=>!data.progress.some(p=>p.classId===l.id))?.id || lessons[0]?.id || ''}"`,'arrow','primary full-width')}` : button('Добавить в мои курсы',`data-action="enroll" data-course-id="${course.id}"`,'plus','primary full-width')}
        <p class="aside-note">${enrolled?'Отмечайте изученные темы, чтобы видеть свой прогресс.':'Предмет появится в личном кабинете. Можно начать с любой темы.'}</p></section>
        <section class="panel course-about instructor"><div class="avatar">${escapeText(instructor?.initials || '')}</div><div><span>Преподаватель</span><strong>${escapeText(instructor?.name || '')}</strong><p>${escapeText(instructor?.field || '')}</p></div></section></aside></div>`;
}
function lessonPage() {
  const lesson = findLesson(state.lessonId);
  if (!lesson) return notFound('Занятие не найдено');
  const course = data.courses.find(item=>item.id===lesson.courseId);
  const content = state.contentCache.get(lesson.id);
  const submission = data.submissions.find(item=>item.classId===lesson.id);
  const done = data.progress.some(item=>item.classId===lesson.id);
  const lessons = course ? courseLessons(course.id) : [lesson];
  const index = lessons.findIndex(item=>item.id===lesson.id);
  const tabs=[['notes','Конспект'],['task','Практическое задание'],['materials','Материалы']];
  let body='';
  if (!content) body='<div class="empty"><b>Материалы ещё не опубликованы</b>Вы можете записаться на занятие и вернуться к материалам позже.</div>';
  else if (state.lessonTab==='notes') body=`<div class="reading-intro">${escapeText(content.intro)}</div><section class="lesson-objectives"><h2>После занятия вы сможете</h2><ul>${content.objectives.map(item=>`<li>${escapeText(item)}</li>`).join('')}</ul></section>${content.sections.map((section,index)=>`<section class="reading-section"><span class="section-kicker">${String(index+1).padStart(2,'0')}</span><h2>${escapeText(section.title)}</h2><p>${escapeText(section.text)}</p>${section.code?`<pre class="code-block"><code>${escapeText(section.code)}</code></pre>`:''}</section>`).join('')}<div class="reading-footer"><p>Разобрались с темой? Перейдите к практическому заданию.</p>${button('К заданию','data-tab="task"','arrow','primary')}</div>`;
  else if (state.lessonTab==='task') body=content.task ? `<span class="eyebrow">Самостоятельная работа</span><h2 class="task-title">${escapeText(content.task.title)}</h2><p class="task-description">${escapeText(content.task.description)}</p><div class="task-checklist"><h3>Перед отправкой проверьте</h3><ul>${content.task.checklist.map(item=>`<li>${icon('check')}${escapeText(item)}</li>`).join('')}</ul></div>${submission ? `<div class="submission-status ${submission.reviewedAt?'reviewed':''}"><span class="status-label">${icon(submission.reviewedAt?'check':'clock')}${submission.reviewedAt?'Работа проверена':'Работа отправлена на проверку'}</span><p>${submission.reviewedAt ? `Оценка: <strong>${submission.score} / 100</strong>` : 'Пока работа не проверена, вы можете обновить ответ.'}</p>${submission.feedback?`<div class="teacher-feedback"><b>Комментарий преподавателя</b><p>${escapeText(submission.feedback)}</p></div>`:''}</div>`:''}<form id="submission-form"><label for="answer" class="answer-label">${submission?.reviewedAt?'Ваш ответ':'Ваше решение'}</label><textarea id="answer" name="answer" rows="9" minlength="20" maxlength="12000" ${submission?.reviewedAt?'readonly':''} required placeholder="Опишите решение, вставьте код или ссылку на репозиторий. Проверьте доступ к материалам по ссылке.">${escapeText(submission?.answer || '')}</textarea><div class="answer-help"><span>От 20 до 12 000 символов. Ответ сохраняется в вашем аккаунте.</span><span id="answer-count">${submission?.answer.length || 0} / 12 000</span></div><p class="inline-error" role="alert" hidden></p>${submission?.reviewedAt?'':`<div class="answer-actions"><button type="submit" class="btn primary">${submission?'Обновить ответ':'Отправить на проверку'}</button></div>`}</form>` : '<p class="empty">Для этого занятия практическое задание не предусмотрено.</p>';
  else body=`<h2 class="task-title">Материалы к занятию</h2><p class="task-description">Сохраните конспект и используйте документацию для самостоятельной работы.</p><button type="button" class="resource-row" data-action="download-notes"><span class="resource-icon">${icon('download')}</span><span><strong>Конспект занятия</strong><small>Текстовый файл · можно читать без интернета</small></span></button>${content.resources.map(resource=>`<a class="resource-row" href="${escapeText(resource.url)}" target="_blank" rel="noopener noreferrer"><span class="resource-icon">${icon('book')}</span><span><strong>${escapeText(resource.title)}</strong><small>${escapeText(new URL(resource.url).hostname)}</small></span></a>`).join('')}`;
  return `<nav class="breadcrumbs" aria-label="Навигационная цепочка"><button type="button" data-page="catalog">Предметы</button>${icon('chevRight')}${course?`<button type="button" data-course="${course.id}">${escapeText(course.title)}</button>${icon('chevRight')}`:''}<span>Занятие ${index+1}</span></nav>
    <div class="page-head"><div><span class="eyebrow">${course?escapeText(course.title):'Учебное занятие'} · Тема ${index+1} из ${lessons.length}</span><h1 class="lesson-heading">${escapeText(lesson.name)}</h1><p>${escapeText(teacherOf(lesson).name)} · ${lesson.duration} мин.</p><ul class="stack-tags">${lessonTools(lesson).map(tool=>`<li>${escapeText(tool)}</li>`).join('')}</ul></div>${button(done?'Изучено':'Отметить изученным',`data-action="complete" data-id="${lesson.id}" aria-pressed="${done}"`,'check',done?'completed-btn':'')}</div>
    <div class="learning-layout"><section class="panel lesson-content"><div class="lesson-tabs" role="tablist" aria-label="Содержание занятия">${tabs.map(([key,title])=>`<button type="button" role="tab" id="tab-${key}" aria-controls="lesson-body" aria-selected="${state.lessonTab===key}" tabindex="${state.lessonTab===key?'0':'-1'}" data-tab="${key}">${title}${key==='task'&&submission?'<span class="tab-dot"></span>':''}</button>`).join('')}</div><div class="reading" id="lesson-body" role="tabpanel" aria-labelledby="tab-${state.lessonTab}">${body}</div></section>
      <aside class="course-aside">${lessonEditor(lesson,course,content)}<section class="panel course-about"><h2>Занятие по расписанию</h2><div class="session-info"><p>${icon('calendar')}${dayLabel(lesson.date)}</p><p>${icon('clock')}${lesson.time}–${endTime(lesson)}</p><p>${icon('users')}${escapeText(lesson.room)}</p></div>${booked(lesson.id)?button('Вы записаны','data-page="bookings"','check','full-width'):lesson.capacity-totals(lesson)>0?button('Записаться',`data-action="book" data-id="${lesson.id}"`,'plus','primary full-width'):button('Свободных мест нет','disabled','','full-width')}<p class="aside-note">Конспект доступен независимо от записи на очное занятие.</p></section>
      <section class="panel lesson-outline"><h2>Программа предмета</h2>${lessons.map((item,i)=>`<button type="button" data-lesson="${item.id}" class="outline-row" ${item.id===lesson.id?'aria-current="page"':''}><span class="outline-number">${data.progress.some(p=>p.classId===item.id)?icon('check'):String(i+1).padStart(2,'0')}</span><span>${escapeText(item.name)}</span></button>`).join('')}</section></aside></div>
      <nav class="lesson-pagination" aria-label="Другие занятия">${index>0?button('Предыдущее занятие',`data-lesson="${lessons[index-1].id}"`,'chevLeft'):'<span></span>'}${index<lessons.length-1?button('Следующее занятие',`data-lesson="${lessons[index+1].id}"`,'chevRight'):course?button('К программе предмета',`data-course="${course.id}"`,'book'):''}</nav>`;
}
function notFound(message) {
  return `<section class="panel empty"><b>${message}</b>${button('Открыть предметы','data-page="catalog"')}</section>`;
}

function gradesPage() {
  const rows = grades().map(grade => `<tr>
    <td><span class="name-cell">${escapeText(grade.title)}</span><span class="cell-sub mobile-meta">${subjects[grade.category].name}</span></td>
    <td class="grade-category">${subjects[grade.category].name}</td><td class="nowrap">${dayLabel(grade.date)}</td>
    <td class="end-cell nowrap"><span class="grade-score">${grade.score}</span> / 100</td>
  </tr>`).join('');
  return header('Мои оценки') +
    `<section class="panel list-panel" aria-label="Оценки за занятия">${rows ? `<table class="table"><thead><tr>
      <th scope="col">Занятие</th><th scope="col" class="grade-category">Направление</th><th scope="col">Дата</th><th scope="col" class="end-cell">Балл</th>
      </tr></thead><tbody>${rows}</tbody></table>` :
      '<p class="empty">Оценки появятся после проверки работ.</p>'}
    </section>`;
}
function button(label, attributes, pictogram = '', kind = '') {
  if (pictogram === 'arrow') pictogram = '';
  return `<button type="button" class="btn ${kind}" ${attributes}>${pictogram ? icon(pictogram) : ''}${label}</button>`;
}
function header(title, action = '', subtitle = '') {
  const crumbs = ['profile','catalog'].includes(state.page) ? `<span>${state.profile?'Учебный кабинет':'Такт'}</span>` :
    `<button type="button" data-page="${state.profile?'profile':'catalog'}">${state.profile?'Личный кабинет':'Предметы'}</button>${icon('chevRight')}<span>${title}</span>`;
  return `<nav class="breadcrumbs" aria-label="Навигационная цепочка">${crumbs}</nav><div class="page-head"><div><h1>${title}</h1>${subtitle ? `<p>${subtitle}</p>` : ''}</div>${action}</div>`;
}

function apiPage() {
  const entries = state.activity.map(entry=>`<tr><td><time>${new Date(entry.at).toLocaleTimeString('ru-RU')}</time><span class="cell-sub">${entry.durationMs} мс</span></td><td><span class="http-method">${entry.method}</span></td><td><code class="request-path">${escapeText(entry.path)}</code><span class="cell-sub">${entry.actor?escapeText(entry.actor.name):'Гость'}</span></td><td class="end-cell"><span class="http-status ${entry.status>=400?'is-error':''}">${entry.status}</span></td></tr>`).join('');
  return header('Журнал API',button('Обновить','data-action="refresh-admin"'), 'Запросы к серверу за текущий запуск. Доступ только у администратора.')+`<section class="panel list-panel admin-log"><table class="table"><thead><tr><th>Время</th><th>Метод</th><th>Маршрут и пользователь</th><th class="end-cell">Статус</th></tr></thead><tbody>${entries||'<tr><td colspan="4" class="empty">Запросов пока нет.</td></tr>'}</tbody></table></section>`;
}
function submissionsPage() {
  return header('Работы студентов',button('Обновить','data-action="refresh-admin"'),'Ответы на практические задания и обратная связь.')+`<section class="panel list-panel"><table class="table"><thead><tr><th>Студент</th><th>Задание</th><th class="teacher-cell">Отправлено</th><th class="end-cell">Проверка</th></tr></thead><tbody>${state.adminSubmissions.map(item=>`<tr><td><span class="name-cell">${escapeText(item.user.name)}</span><span class="cell-sub">${escapeText(item.user.email)}</span></td><td>${escapeText(item.lesson.title)}<span class="cell-sub">${item.reviewedAt?'Проверено · '+item.score+' / 100':'Ожидает проверки'}</span></td><td class="teacher-cell">${new Date(item.submittedAt).toLocaleDateString('ru-RU')}</td><td class="end-cell">${button(item.reviewedAt?'Посмотреть':'Проверить',`data-action="review" data-id="${item.id}"`,'',item.reviewedAt?'':'primary')}</td></tr>`).join('') || '<tr><td colspan="4"><div class="empty"><b>Новых работ пока нет</b>Здесь появятся решения, которые ученики отправят из занятия.</div></td></tr>'}</tbody></table></section>`;
}

function seatLabel(seats, hasBooking, className = '') {
  const label = hasBooking ? 'Вы записаны' : seats ? `${seats} ${plural(seats, ['место','места','мест'])}` : 'Мест нет';
  const status = hasBooking ? 'booked' : seats === 0 ? 'full' : seats <= 2 ? 'low' : '';
  return `<span class="seats ${status} ${className}">${label}</span>`;
}
function lessonRow(lesson) {
  const seats = lesson.capacity - totals(lesson);
  const hasBooking = booked(lesson.id);
  const action = hasBooking ? button('Моя запись', 'data-page="bookings"') :
    seats ? button('Записаться', `data-action="book" data-id="${lesson.id}"`, '', 'enroll') :
    button('Записаться', 'disabled aria-label="Запись недоступна, свободных мест нет"');
  const name = escapeText(lesson.name);
  const room = escapeText(lesson.room);
  const teacher = teacherOf(lesson).name;
  return `<tr class="lesson">
    <td class="time"><b>${lesson.time}</b><span class="cell-sub">${endTime(lesson)}</span></td>
    <td><button type="button" class="lesson-title" data-action="detail" data-id="${lesson.id}">${name}</button>
      <span class="cell-sub lesson-tools">${lessonTools(lesson).map(escapeText).join(' · ')}</span>
      <span class="cell-sub mobile-meta">${teacher} · ${room}</span></td>
    <td class="teacher-cell">${teacher}<span class="room-compact cell-sub">${room}</span></td>
    <td class="room-cell">${room}</td>
    <td class="seats-cell">${seatLabel(seats, hasBooking)}</td>
    <td class="end-cell lesson-action">${seatLabel(seats, hasBooking, 'mobile-seats')}${action}</td>
  </tr>`;
}
function myLessons() {
  return data.bookings.map(booking => ({booking, lesson: findLesson(booking.classId)})).sort((a, b) => orderLessons(a.lesson, b.lesson));
}
function upcomingPanel() {
  const next = myLessons().find(({lesson}) => lesson.date >= sampleDay)?.lesson;
  return `<aside class="panel next" aria-labelledby="next-title"><h2 id="next-title">Ближайшая запись</h2>
    ${next ? `<div class="next-class">
      <p class="next-time">${dayLabel(next.date)} · ${next.time}–${endTime(next)}</p>
      <h3>${escapeText(next.name)}</h3>
      <p>${teacherOf(next).name}<br>${escapeText(next.room)}</p></div>
      <button type="button" class="text-button" data-page="bookings">Мои записи </button>` :
      '<p class="next-empty">Предстоящих записей нет.</p>'}
  </aside>`;
}
function schedulePage() {
  const days = weekOf(state.selected);
  const lessons = listedLessons();
  const options = Object.entries(subjects).map(([key, val]) => `<option value="${key}" ${key === state.filter ? 'selected' : ''}>${val.name}</option>`).join('');
  const weekdays = days.map(day => {
    const hasLessons = data.lessons.some(l => l.date === day);
    return `<button type="button" class="day" data-day="${day}" aria-pressed="${day === state.selected}" aria-label="${weekday(day)}, ${dayLabel(day)}${hasLessons ? ', есть занятия' : ''}">
      <span><span class="long-day">${weekday(day)}</span><span class="short-day">${dateText(day, {weekday:'short'})}</span></span>
      <span class="day-date"><b>${Number(day.slice(-2))}</b>${hasLessons ? '<i aria-hidden="true"></i>' : ''}</span>
    </button>`;
  }).join('');
  return header('Расписание', '', 'Выберите день и занятие. Время указано по Казахстану (UTC+5).') +
    `<section class="panel week-panel" aria-labelledby="week-title">
      <div class="week-bar">
        <h2 id="week-title">${weekLabel(days)}</h2>
        <div class="week-actions">
          ${state.selected === sampleDay ? '' : button('К ' + dayLabel(sampleDay), 'data-action="sample-day"')}
          ${button('', 'data-shift="-7" aria-label="Предыдущая неделя"', 'chevLeft', 'icon-btn')}
          ${button('', 'data-shift="7" aria-label="Следующая неделя"', 'chevRight', 'icon-btn')}
        </div>
      </div>
      <div class="week">${weekdays}</div>
    </section>
    <div class="columns">
      <section class="panel" aria-labelledby="schedule-title">
        <div class="section-head">
          <div><h2 id="schedule-title">${capitalize(weekday(state.selected))}, ${dayLabel(state.selected)}</h2>
          ${state.teacher ? `<button class="text-button filter-reset" type="button" data-action="clear-teacher" aria-label="Сбросить фильтр преподавателя">${teachers.find(t => t.id === state.teacher).name} ${icon('x')}</button>` : ''}</div>
          <label class="select with-icon">${icon('filter','select-icon')}<select id="subject-filter" aria-label="Направление занятий">
            <option value="all">Все направления</option>${options}
          </select>${icon('chevDown','down')}</label>
        </div>
        ${lessons.length ? `<table class="table" aria-labelledby="schedule-title">
          <thead><tr><th scope="col">Время</th><th scope="col">Занятие</th><th scope="col" class="teacher-cell">Преподаватель</th>
          <th scope="col" class="room-cell">Аудитория</th><th scope="col" class="seats-cell">Свободно</th><th scope="col" class="end-cell">Запись</th></tr></thead>
          <tbody>${lessons.map(lessonRow).join('')}</tbody>
        </table>` : `<div class="empty"><b>Занятий нет</b>Выберите другой день или направление.
          ${state.filter !== 'all' || state.teacher ? '<br>' + button('Сбросить фильтры', 'data-action="clear-filters"') : ''}</div>`}
      </section>
      ${upcomingPanel()}
    </div>`;
}
function bookingPage() {
  const rows = myLessons().map(({lesson, booking}) => `<tr class="booking-card">
    <td class="time"><b>${dayLabel(lesson.date)}</b><span class="cell-sub">${lesson.time}–${endTime(lesson)}</span></td>
    <td><div class="name-cell">${escapeText(lesson.name)}</div><span class="cell-sub">${escapeText(lesson.room)}</span>
      <span class="cell-sub mobile-meta">${teacherOf(lesson).name}</span></td>
    <td class="teacher-cell">${teacherOf(lesson).name}</td>
    <td class="end-cell lesson-action">${button('Отменить запись', `data-action="cancel" data-id="${booking.id}"`, '', 'negative')}</td>
  </tr>`).join('');
  return header('Мои записи') +
    `<section class="panel list-panel" aria-label="Список записей">${rows ? `<table class="table"><thead><tr>
      <th scope="col">Дата и время</th><th scope="col">Занятие</th><th scope="col" class="teacher-cell">Преподаватель</th>
      <th scope="col" class="end-cell">Запись</th></tr></thead><tbody>${rows}</tbody></table>` :
    `<div class="empty"><b>У вас пока нет записей</b>${button('Выбрать занятие', 'data-page="schedule"', 'arrow', 'primary')}</div>`}
    </section>`;
}
function teachersPage() {
  const rows = teachers.map(t => `<tr>
    <td><div class="teacher-name"><div class="avatar" aria-hidden="true">${t.initials}</div>
      <div><div class="name-cell">${t.name}</div><span class="cell-sub mobile-meta">${t.field}</span></div></div></td>
    <td class="specialty-cell">${t.field}</td>
    <td class="end-cell"><button class="text-button" type="button" data-teacher="${t.id}" aria-label="Расписание преподавателя: ${t.name}">Расписание </button></td>
  </tr>`).join('');
  return header('Преподаватели') + `<section class="panel list-panel" aria-label="Список преподавателей">
    <table class="table"><thead><tr><th scope="col">Имя</th><th scope="col" class="specialty-cell">Направление</th>
    <th scope="col" class="end-cell">Занятия</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}
function adminPage() {
  const rows = [...data.lessons].sort(orderLessons).map(lesson => `<tr class="admin-card">
    <td class="time"><b>${dayLabel(lesson.date)}</b><span class="cell-sub">${lesson.time}–${endTime(lesson)}</span></td>
    <td><div class="name-cell">${escapeText(lesson.name)}</div><span class="cell-sub">${escapeText(lesson.room)}</span>
      <span class="cell-sub mobile-meta">${teacherOf(lesson).name} · ${totals(lesson)} из ${lesson.capacity}</span></td>
    <td class="teacher-cell">${teacherOf(lesson).name}</td>
    <td class="seats-cell nowrap">${totals(lesson)} из ${lesson.capacity}</td>
    <td class="end-cell"><div class="admin-actions">${button('Изменить', `data-action="edit" data-id="${lesson.id}"`)}
      ${button('', `data-action="delete" data-id="${lesson.id}" aria-label="Удалить: ${escapeText(lesson.name)}"`, 'trash', 'icon-btn negative')}</div></td>
  </tr>`).join('');
  return header('Управление занятиями', button('Новое занятие', 'data-action="add"', 'plus', 'primary')) +
    `<section class="panel list-panel" aria-label="Управление расписанием">${rows ? `<table class="table">
      <thead><tr><th scope="col">Дата и время</th><th scope="col">Занятие</th><th scope="col" class="teacher-cell">Преподаватель</th>
      <th scope="col" class="seats-cell">Записано</th><th scope="col" class="end-cell">Действия</th></tr></thead>
      <tbody>${rows}</tbody></table>` : '<p class="empty">В расписании пока нет занятий.</p>'}</section>`;
}
const renderers = {help:helpPage,catalog:catalogPage, course:coursePage, lesson:lessonPage, submissions:submissionsPage, profile: profilePage, courses: coursesPage, grades: gradesPage, schedule: schedulePage, bookings: bookingPage, teachers: teachersPage, admin: adminPage, api: apiPage};

function render(focusSelector) {
  renderNav();
  document.title = `${state.page==='course'?(data.courses.find(c=>c.id===state.course)?.title || 'Предмет'):state.page==='lesson'?(findLesson(state.lessonId)?.name || 'Занятие'):screens[state.page]} — Такт`;
  if (state.page==='help') main.innerHTML=helpPage();
  else if (state.loading || state.routeBusy) main.innerHTML='<div class="loading-state" role="status"><span class="loading-spinner"></span>Загружаем учебное пространство…</div>';
  else if (state.error) main.innerHTML=`<div class="panel empty"><b>Не удалось загрузить данные</b><p>${escapeText(state.error)}</p>${button('Повторить','data-action="retry"')}</div>`;
  else if (adminPages.has(state.page) && state.role!=='admin') main.innerHTML=notFound('Раздел доступен администратору');
  else if (personalPages.has(state.page) && !state.profile) main.innerHTML=notFound('Войдите в учебный кабинет');
  else main.innerHTML=renderers[state.page]();
  if (focusSelector) document.querySelector(focusSelector)?.focus({preventScroll:true});
}
function currentRoute() {
  return state.page==='help'?'help'+(state.helpSection?'/'+state.helpSection:''):state.page==='course'?'course/'+state.course:state.page==='lesson'?'lesson/'+state.lessonId:state.page;
}
function focusRoute() {
  const section=state.page==='help' && state.helpSection ? document.querySelector('#help-'+state.helpSection) : null;
  if(section){section.scrollIntoView?.({block:'start'});section.focus({preventScroll:true});}
  else {window.scrollTo(0,0);main.focus({preventScroll:true});}
}
async function loadRouteData() {
  if (state.page==='lesson') {
    const result=await apiRequest('GET',`/api/classes/${state.lessonId}/content`);
    state.contentCache.set(result.id,result.content);
  }
  if (state.page==='api') state.activity=await apiRequest('GET','/api/admin/activity',undefined,false);
  if (state.page==='submissions') state.adminSubmissions=await apiRequest('GET','/api/admin/submissions');
}
async function go(route, origin, historyMode='push') {
  const target=parseRoute(route);
  const trigger=menu.open?menu.querySelector('summary'):origin;
  menu.open=false;
  if (!state.profile && personalPages.has(target.page)) return authDialog(trigger,route);
  if (adminPages.has(target.page) && state.role!=='admin') { notify('Раздел доступен администратору.'); return; }
  Object.assign(state,target);
  if (target.page==='lesson') state.lessonTab='notes';
  state.error='';
  const url='#'+currentRoute();
  if (location.hash!==url) history[historyMode==='replace'?'replaceState':'pushState'](null,'',url);
  const requested=currentRoute();
  state.routeBusy=connected && ['lesson','api','submissions'].includes(state.page);
  render();
  try { if(state.routeBusy) await loadRouteData(); }
  catch(error) { if(currentRoute()===requested) state.error=error.message; }
  finally { if(currentRoute()===requested) { state.routeBusy=false; render(); focusRoute(); } }
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.innerHTML = icon('check') + `<span>${escapeText(message)}</span>`;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3700);
}
function showDialog(title, content, origin) {
  dialog.classList.remove('auth-dialog','review-dialog','search-dialog');
  if (!dialog.open) dialogTrigger = origin;
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2>
    ${button('', 'data-action="dismiss" aria-label="Закрыть"', 'x', 'icon-btn')}</div>${content}`;
  if (!dialog.open) dialog.showModal();
}
function lessonSummary(lesson) {
  return `<div class="dialog-summary"><strong>${escapeText(lesson.name)}</strong>
    <span>${dayLabel(lesson.date)} · ${lesson.time}–${endTime(lesson)} · ${escapeText(lesson.room)}</span>
    <p>${teacherOf(lesson).name}</p></div>`;
}
function bookDialog(lesson, origin) {
  if (!state.profile) return authDialog(origin, 'lesson/'+lesson.id);
  if (!connected) log('GET', '/api/classes/' + lesson.id, 200, {data: publicLesson(lesson)});
  showDialog('Запись на занятие', `<div class="dialog-body">${lessonSummary(lesson)}
    <p class="form-error" role="alert" hidden></p></div><div class="dialog-actions">
    ${button('Назад', 'data-action="dismiss"')}
    ${button('Подтвердить запись', `data-action="confirm-book" data-id="${lesson.id}"`, 'check', 'primary')}</div>`, origin);
}
function cancelDialog(booking, origin) {
  showDialog('Отменить запись?', `<div class="dialog-body">${lessonSummary(findLesson(booking.classId))}
    <p>Ваше место снова станет доступно в расписании.</p><p class="form-error" role="alert" hidden></p></div><div class="dialog-actions">
    ${button('Оставить запись', 'data-action="dismiss"')}
    ${button('Отменить запись', `data-action="confirm-cancel" data-id="${booking.id}"`, '', 'negative')}</div>`, origin);
}
function detailDialog(lesson,origin) { return go('lesson/'+lesson.id,origin); }
function editDialog(lesson, origin) {
  const isNew = !lesson;
  const fields = lesson || {id: '', name: '', teacherId: 1, subject: 'dev', date: state.selected, time: '10:00', duration: 60, room: '', capacity: 12};
  const options = (values, selected) => values.map(([id, name]) =>
    `<option value="${id}" ${id === selected ? 'selected' : ''}>${name}</option>`).join('');
  if (lesson) {
    if (!connected) log('GET', '/api/classes/' + lesson.id, 200, {data: publicLesson(lesson)});
  }
  showDialog(isNew ? 'Новое занятие' : 'Изменить занятие',
    `<form id="lesson-form" data-id="${fields.id}">
      <div class="form-grid">
        <label class="wide">Название<input name="name" required maxlength="90" value="${escapeText(fields.name)}" autofocus></label>
        <label>Преподаватель<select name="teacherId">${options(teachers.map(t => [t.id,t.name]),fields.teacherId)}</select></label>
        <label>Направление<select name="subject">${options(Object.entries(subjects).map(([id,s]) => [id,s.name]),fields.subject)}</select></label>
        <label>Дата<input type="date" name="date" required min="2026-01-01" max="2099-12-31" value="${fields.date}"></label>
        <label>Время начала<input type="time" name="time" required value="${fields.time}"></label>
        <label>Длительность, мин<input type="number" name="duration" min="15" max="240" required value="${fields.duration}"></label>
        <label>Количество мест<input type="number" name="capacity" min="1" max="100" required value="${fields.capacity}"></label>
        <label class="wide">Предмет<select name="courseId"><option value="">Без предмета</option>${data.courses.map(course=>`<option value="${course.id}" ${course.id===fields.courseId?'selected':''}>${escapeText(course.title)}</option>`).join('')}</select></label>
        <label class="wide">Аудитория<input name="room" maxlength="40" required value="${escapeText(fields.room)}"></label>
      </div>
      <p class="form-error" role="alert" hidden></p>
      <div class="dialog-actions">${button('Отмена', 'data-action="dismiss"')}
        <button class="btn primary" type="submit">${isNew ? 'Создать занятие' : 'Сохранить изменения'}</button></div>
    </form>`, origin);
}
function deleteDialog(lesson, origin) {
  showDialog('Удалить занятие?', `<div class="dialog-body">${lessonSummary(lesson)}
    <p>Занятие можно удалить, если на него никто не записан.</p><p class="form-error" role="alert" hidden></p></div>
    <div class="dialog-actions">${button('Назад', 'data-action="dismiss"')}
    ${button('Удалить', `data-action="confirm-delete" data-id="${lesson.id}"`, '', 'negative')}</div>`, origin);
}
function dialogError(message) {
  const error = dialog.querySelector('.form-error');
  error.textContent = message;
  error.hidden = false;
}

function createBooking(id) {
  if (!state.profile) return authDialog(dialogTrigger,'lesson/'+id);
  return updateFromApi('POST','/api/bookings',{classId:id},'Запись подтверждена');
}

function finish(message, focusSelector) {
  dialog.close();
  render(focusSelector || 'main h1');
  if (!focusSelector) main.focus({preventScroll: true});
  notify(message);
}

function deleteLesson(id) {
  if (state.role!=='admin') return;
  return updateFromApi('DELETE','/api/classes/'+id,undefined,'Занятие удалено','[data-action="add"]');
}

async function apiRequest(method, path, request, record = true) {
  const response = await fetch(path, {
    method,
    ...(request ? {headers: {'Content-Type': 'application/json'}, body: JSON.stringify(request)} : {}),
  }).catch(() => { throw new Error('Сервер недоступен. Проверьте, что проект запущен.'); });
  const body = await response.json().catch(() => ({message: 'Сервер вернул неожиданный ответ.'}));
  if (record) log(method, path, response.status, body, request);
  if (!response.ok || !('data' in body)) {
    throw Object.assign(new Error(body.message || 'Не удалось выполнить запрос.'), {status: response.status});
  }
  return body.data;
}

async function fetchSnapshot(knownProfile) {
  const userRequest=knownProfile!==undefined?Promise.resolve(knownProfile):apiRequest('GET','/api/auth/me',undefined,false).catch(error=>{if(error.status===401)return null;throw error;});
  const [user,classes,instructors,courses]=await Promise.all([userRequest,apiRequest('GET','/api/classes'),apiRequest('GET','/api/teachers'),apiRequest('GET','/api/courses')]);
  const [bookings,grades,learning]=user?await Promise.all([apiRequest('GET','/api/bookings/me'),apiRequest('GET','/api/grades/me'),apiRequest('GET','/api/learning/me')]):[[],[],{enrollments:[],progress:[],submissions:[]}];
  teachers=instructors.map(t=>({...t,initials:t.name.split(/\s+/).slice(0,2).map(part=>part[0]).join('')}));
  data={courses,bookings,grades,...learning,lessons:classes.map(l=>({id:l.id,name:l.title,subject:l.category,teacherId:l.teacherId,date:l.date,time:l.startTime,duration:l.durationMinutes,room:l.room,capacity:l.capacity,occupied:l.capacity-l.availableSeats,courseId:l.courseId,seedKey:l.seedKey}))};
  state.profile=user;
  state.role=user?.role==='admin'?'admin':user?'student':'guest';
}
async function loadConnected() {
  state.loading=true;state.error='';render();
  try {
    await fetchSnapshot();
    if (adminPages.has(state.page)&&state.role!=='admin' || personalPages.has(state.page)&&!state.profile) Object.assign(state,{page:'catalog'});
    history.replaceState(null,'','#'+currentRoute());
    if(['lesson','api','submissions'].includes(state.page)) await loadRouteData();
  } catch(error) { state.error=error.message; }
  finally { state.loading=false;render();if(state.page==='help')focusRoute(); }
}

async function updateFromApi(method, path, request, message, focusSelector) {
  if (state.saving) return;
  setDialogBusy(true);
  try {
    await apiRequest(method, path, request);
  } catch (error) {
    dialogError(error.message);
    return setDialogBusy(false);
  }
  try {
    await fetchSnapshot(state.profile);
  } catch (error) {
    state.error = error.message;
  } finally {
    setDialogBusy(false);
  }
  finish(message, focusSelector);
}
function setDialogBusy(busy) {
  state.saving = busy;
  dialog.querySelectorAll('button, input, select').forEach(control => { control.disabled = busy; });
}

function authDialog(origin,page='profile',mode='login') {
  const isRegister=mode==='register';
  state.authPage=page;
  showDialog(isRegister?'Создать аккаунт':'С возвращением',`<p class="auth-description">${isRegister?'Ваши предметы, занятия и результаты — в одном кабинете.':'Войдите, чтобы продолжить обучение.'}</p><div class="auth-tabs" role="group" aria-label="Вход или регистрация">${button('Вход','data-action="auth-login" aria-pressed="'+!isRegister+'"','',!isRegister?'active':'')}${button('Регистрация','data-action="auth-register" aria-pressed="'+isRegister+'"','',isRegister?'active':'')}</div>
    ${!connected?'<div class="offline-note"><b>Вход доступен в полной версии портала</b><p>Сейчас открыт просмотр учебной программы. Для работы с личным кабинетом откройте адрес портала, который выдал преподаватель.</p></div>':''}
    <form id="auth-form" data-mode="${mode}"><div class="form-grid auth-fields">
    ${isRegister?'<label for="auth-name">Имя и фамилия<input id="auth-name" name="name" autocomplete="name" minlength="2" maxlength="80" placeholder="Как к вам обращаться" required></label>':''}
    <label for="auth-email">E-mail<input id="auth-email" name="email" type="email" autocomplete="username" maxlength="160" placeholder="you@example.com" required></label>
    <label for="auth-password">Пароль<span class="password-field"><input id="auth-password" name="password" type="password" autocomplete="${isRegister?'new-password':'current-password'}" minlength="8" maxlength="128" required><button type="button" class="password-toggle" data-action="toggle-password" data-field="auth-password" aria-label="Показать пароль" aria-pressed="false">${icon('eye')}</button></span>${isRegister?'<small class="field-help">Не менее 8 символов</small>':''}</label>
    ${isRegister?'<label for="auth-confirm">Повторите пароль<input id="auth-confirm" name="confirm" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label>':''}</div>
    <p class="form-error" role="alert" hidden></p><div class="dialog-actions"><button class="btn primary full-width" type="submit" ${!connected?'disabled':''}>${isRegister?'Зарегистрироваться':'Войти в кабинет'}</button></div></form>`,origin);
  dialog.classList.add('auth-dialog');
  dialog.querySelector(isRegister?'[name="name"]':'[name="email"]').focus();
}
async function submitAuth(form) {
  if(state.saving||!connected)return;
  const body=Object.fromEntries(new FormData(form));
  if(form.dataset.mode==='register'&&body.password!==body.confirm) {dialogError('Пароли не совпадают.');form.querySelector('[name="confirm"]').focus();return;}
  delete body.confirm;
  setDialogBusy(true);
  const submit=form.querySelector('[type="submit"]');
  const original=submit.textContent;submit.textContent='Подождите…';
  try {
    const user=await apiRequest('POST','/api/auth/'+form.dataset.mode,body,false);
    await fetchSnapshot(user);
    const target=state.authPage || 'profile';
    dialog.close();
    await go(target);
    notify(form.dataset.mode==='register'?'Аккаунт создан. Добро пожаловать!':'Вы вошли в кабинет');
  } catch(error) {dialogError(error.message);}
  finally {setDialogBusy(false);submit.textContent=original;}
}
async function signOut() {
  try {
    await apiRequest('POST','/api/auth/logout',undefined,false);
    state.profile=null;state.role='guest';state.logs=[];state.activity=[];state.adminSubmissions=[];state.contentCache.clear();state.openLogs.clear();
    data.bookings=[];data.grades=[];data.enrollments=[];data.progress=[];data.submissions=[];
    state.page='catalog';history.replaceState(null,'','#catalog');
    await loadConnected();notify('Вы вышли из аккаунта');
  } catch(error) {notify(error.message);}
}
async function learningAction(method,path,input,message) {
  if(state.saving)return;
  state.saving=true;
  const controls=[...main.querySelectorAll('[data-action="enroll"],[data-action="complete"],#submission-form button[type="submit"]')];
  controls.forEach(control=>{control.disabled=true;});
  try {
    await apiRequest(method,path,input);
    await fetchSnapshot(state.profile);
    render();notify(message);
  } catch(error) {
    const inline=main.querySelector('.inline-error');
    if(inline){inline.textContent=error.message;inline.hidden=false;}else notify(error.message);
  } finally {state.saving=false;controls.forEach(control=>{if(control.isConnected)control.disabled=false;});}
}
function reviewDialog(id,origin) {
  const item=state.adminSubmissions.find(item=>item.id===id);
  if(!item||state.role!=='admin')return;
  showDialog('Проверка работы',`<div class="review-summary"><b>${escapeText(item.user.name)}</b><p>${escapeText(item.lesson.title)}</p></div><pre class="student-answer">${escapeText(item.answer)}</pre><form id="review-form" data-id="${id}" data-version="${item.submittedAt}"><div class="form-grid"><label class="wide">Оценка от 0 до 100<input type="number" name="score" min="0" max="100" value="${item.score??''}" required></label><label class="wide">Комментарий<textarea name="feedback" rows="4" minlength="3" maxlength="3000" required>${escapeText(item.feedback||'')}</textarea></label></div><p class="form-error" role="alert" hidden></p><div class="dialog-actions">${button('Отмена','data-action="dismiss"')}<button class="btn primary" type="submit">Сохранить оценку</button></div></form>`,origin);
  dialog.classList.add('review-dialog');
}
function downloadNotes() {
  const lesson=findLesson(state.lessonId),content=state.contentCache.get(state.lessonId);
  if(!state.profile||!lesson||!content)return;
  const text=[lesson.name,teacherOf(lesson).name,'',content.intro,'',...content.sections.flatMap(section=>[section.title,section.text,section.code||'','']),content.task?'ПРАКТИКА: '+content.task.title:'',content.task?.description||''].join('\n');
  const url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='praktika-lesson-'+lesson.id+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}


function searchResults(query) {
  const normalized = query.trim().toLocaleLowerCase('ru-RU');
  const courses = data.courses.filter(item=>(item.title+' '+item.description).toLocaleLowerCase('ru-RU').includes(normalized));
  const lessons = normalized ? data.lessons.filter(item=>item.name.toLocaleLowerCase('ru-RU').includes(normalized)).slice(0,8) : [];
  return courses.map(course=>`<button type="button" class="search-result" data-course="${course.id}" data-search-result="true">${icon('book')}<span><strong>${escapeText(course.title)}</strong><small>Предмет · ${courseLessons(course.id).length} ${plural(courseLessons(course.id).length,['занятие','занятия','занятий'])}</small></span></button>`).join('') + lessons.map(lesson=>`<button type="button" class="search-result" data-lesson="${lesson.id}" data-search-result="true">${icon('calendar')}<span><strong>${escapeText(lesson.name)}</strong><small>Занятие · ${dayLabel(lesson.date)} · ${lesson.time}</small></span></button>`).join('') || '<p class="empty">Ничего не найдено. Попробуйте другое название.</p>';
}
function globalSearch(origin) {
  if (state.loading) return;
  showDialog('Поиск в учебном пространстве', `<label class="global-search-field">${icon('search')}<input type="search" id="global-search" aria-label="Поиск по предметам и занятиям" placeholder="Предмет или тема занятия" maxlength="100" autocomplete="off"></label><p class="search-hint">Например: SQL, Figma или тестирование. Быстрый вызов — Ctrl+K.</p><div class="search-results" id="global-results">${searchResults('')}</div>`,origin);
  dialog.classList.add('search-dialog');
  dialog.querySelector('#global-search').focus();
}
function helpPage() {
  const blocks = [
    `<p>Чтобы сохранять предметы, записываться на занятия и отправлять работы, нужен личный аккаунт. Нажмите «Регистрация», укажите имя, e-mail и придумайте пароль не короче 8 символов.</p><p>Если аккаунт уже есть, нажмите «Войти» и введите свой e-mail и пароль. После входа в шапке появится ваше имя, а в меню — личные разделы.</p><p>Если войти не получается, проверьте раскладку клавиатуры, Caps Lock и адрес почты. Кнопка с глазом в поле пароля позволяет проверить введённые символы.</p>`,
    `<p>В разделе «Предметы» выберите направление и откройте программу. В карточке видно, сколько занятий входит в предмет и кто его ведёт.</p><p>Нажмите «Добавить в мои курсы», чтобы предмет появился в вашем кабинете. Открывайте темы в удобном порядке: внутри находятся конспект, практическое задание и полезные материалы.</p><p>Когда закончите читать тему, нажмите «Отметить изученным». Это отметка вашего прогресса; оценка за работу появится после проверки преподавателем.</p><a class="help-inline-link" href="#catalog" data-page="catalog">Открыть предметы ${icon('chevRight')}</a>`,
    `<p>Откройте расписание, выберите день и подходящее занятие. В строке указаны время, преподаватель, аудитория и количество свободных мест.</p><p>Нажмите «Записаться» и подтвердите выбор. После успешной записи появится уведомление, а занятие будет доступно в разделе «Мои записи» в меню аккаунта.</p><p>Если планы изменились, откройте «Мои записи» и отмените запись. Место снова станет доступным другим ученикам. Повторно записаться на одно и то же занятие нельзя.</p><a class="help-inline-link" href="#schedule" data-page="schedule">Перейти к расписанию ${icon('chevRight')}</a>`,
    `<p>Откройте нужное занятие и вкладку «Практическое задание». Прочитайте условие и список того, что нужно проверить перед отправкой.</p><p>В поле «Ваше решение» можно вставить текст, код или ссылку на репозиторий. Объём ответа — от 20 до 12 000 символов. Если отправляете ссылку, убедитесь, что преподаватель сможет открыть её.</p><p>Нажмите «Отправить на проверку» и дождитесь уведомления об успешной отправке. До проверки ответ можно обновить. После выставления оценки работа доступна для чтения вместе с комментарием преподавателя.</p>`,
    `<p>Оценки находятся в разделе «Мои оценки». Результат работы отображается по шкале от 0 до 100 баллов.</p><p>Подробную обратную связь можно посмотреть в самом занятии, на вкладке «Практическое задание». Там сохраняются ваш ответ, выставленный балл и комментарий преподавателя.</p><p>Если оценки пока нет, работа ещё не проверена. Отметка «Изучено» показывает самостоятельный прогресс и не заменяет проверку задания.</p>`,
    `<p>Кнопка с луной или солнцем в шапке переключает светлую и тёмную тему. Выбор сохраняется в этом браузере и применяется при следующем посещении.</p><p>В меню можно выбрать режим «Как на устройстве» — тогда оформление будет следовать системной теме. Цветовые темы редактора на обложках относятся к предметам и занятиям и работают отдельно.</p>`,
  ];
  return header('Помощь с обучением',button('К предметам','data-page="catalog"','chevLeft'),'Как устроен кабинет: от первого входа до проверки практической работы.') +
    `<div class="help-layout"><aside class="help-contents"><p class="help-contents-label">НА ЭТОЙ СТРАНИЦЕ</p><nav aria-label="Содержание помощи">${helpSections.map(([id,title],index)=>`<a href="#help/${id}" data-page="help/${id}" ${state.helpSection===id?'aria-current="location"':''}><span>${String(index+1).padStart(2,'0')}</span>${title}</a>`).join('')}</nav><p class="help-contents-note">Руководство по учебному кабинету «Такт»</p></aside><article class="help-document" aria-label="Руководство пользователя"><div class="help-document-intro"><span class="help-document-label">Учебное пространство</span><p>Всё необходимое для учёбы — в одном кабинете. Здесь собраны ответы о предметах, расписании, работах и результатах.</p></div>${helpSections.map(([id,title],index)=>`<section class="help-section" id="help-${id}" tabindex="-1"><div class="help-section-heading"><span>${String(index+1).padStart(2,'0')}</span><h2>${title}</h2></div>${blocks[index]}</section>`).join('')}<div class="help-document-end"><span>${icon('check')}</span><p>Можно возвращаться к этому руководству в любой момент. Ссылка «Помощь» всегда находится в шапке и внизу сайта.</p></div></article></div>`;
}
dialog.addEventListener('input',event=>{
  if (event.target.id === 'global-search') dialog.querySelector('#global-results').innerHTML = searchResults(event.target.value);
});
dialog.addEventListener('keydown',event=>{
  if (event.target.id === 'global-search' && event.key === 'Enter') {
    event.preventDefault();
    dialog.querySelector('.search-result')?.click();
  }
});
document.addEventListener('keydown',event=>{
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (state.saving || dialog.open && !dialog.classList.contains('search-dialog')) return;
    globalSearch(document.querySelector('[data-action="global-search"]'));
  }
});

// Ссылки #course/backend и #lesson/2 можно сохранять и открывать повторно.
function restoreRoute() {
  const route=location.hash.slice(1);
  if(route!==currentRoute())go(route,undefined,'replace');
}
window.addEventListener('popstate',restoreRoute);
window.addEventListener('hashchange',restoreRoute);
history.replaceState(null,'','#'+currentRoute());

menu.querySelector('summary').insertAdjacentHTML('afterbegin', icon('menu'));
document.addEventListener('click', event => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => {
  if (menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
dialog.addEventListener('cancel', event => {
  if (state.saving) event.preventDefault();
});
main.addEventListener('input', event => {
  if(event.target.id==='answer'){ document.querySelector('#answer-count').textContent=event.target.value.length+' / 12 000'; return; }
  if (event.target.id !== 'course-search') return;
  state.courseQuery = event.target.value;
  document.querySelector('#course-grid').innerHTML = courseCards(state.courseQuery,state.page==='courses');
});
main.addEventListener('change', event => {
  if (event.target.id !== 'subject-filter') return;
  state.filter = event.target.value;
  logSchedule();
  render('#subject-filter');
});
main.addEventListener('toggle', event => {
  const target = event.target;
  if (!target.isConnected) return;
  if (target.dataset.log) {
    const id = Number(target.dataset.log);
    if (target.open) state.openLogs.add(id);
    else state.openLogs.delete(id);
  }
}, true);
dialog.addEventListener('close', () => {
  dialog.classList.remove('auth-dialog','review-dialog','search-dialog');
  if (dialogTrigger?.isConnected) dialogTrigger.focus({preventScroll: true});
  dialogTrigger = null;
});
document.addEventListener('click', event => {
  const target = event.target.closest('button, a[data-page]');
  if (!target || target.disabled) return;
  if(target.tagName==='A'){if(event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;event.preventDefault();}
  const {page, day, shift, action, id, teacher, course, lesson, tab, category} = target.dataset;
  if (target.dataset.searchResult) dialog.close();
  if(lesson)return go('lesson/'+lesson,target);
  if(tab){state.lessonTab=tab;render('#tab-'+tab);return;}
  if(category){state.courseFilter=category;render('[data-category="'+category+'"]');return;}
  if (page) return go(page, target);
  if (course) return go('course/'+course,target);
  if (day || shift) {
    state.selected = day || offsetDay(state.selected, Number(shift));
    logSchedule();
    return render(day ? `[data-day="${day}"]` : `[data-shift="${shift}"]`);
  }
  if (teacher) {
    state.teacher = Number(teacher);
    state.filter = 'all';
    const firstLesson = [...data.lessons].sort(orderLessons).find(l => l.teacherId === state.teacher && l.date >= sampleDay);
    state.selected = firstLesson?.date || sampleDay;
    return go('schedule');
  }
  switch (action) {
    case 'global-search': return globalSearch(target);
    case 'help': return go('help',target);
    case 'sign-in': return authDialog(target, 'profile');
    case 'register': return authDialog(target,'profile','register');
    case 'toggle-password': { const input=document.getElementById(target.dataset.field);const show=input.type==='password';input.type=show?'text':'password';target.setAttribute('aria-pressed',String(show));target.setAttribute('aria-label',show?'Скрыть пароль':'Показать пароль');return; }
    case 'enroll': if(!state.profile)return authDialog(target,'course/'+target.dataset.courseId,'register');return learningAction('POST','/api/enrollments',{courseId:target.dataset.courseId},'Предмет добавлен в мои курсы');
    case 'complete': return learningAction('PUT','/api/classes/'+id+'/progress',{completed:!data.progress.some(p=>p.classId===Number(id))},'Прогресс сохранён');
    case 'download-notes': return downloadNotes();
    case 'refresh-admin': return go(state.page);
    case 'review': return reviewDialog(Number(id),target);
    case 'auth-login': return authDialog(dialogTrigger, state.authPage);
    case 'auth-register': return authDialog(dialogTrigger, state.authPage, 'register');
    case 'sign-out':
      menu.open = false;
      return signOut();
    case 'retry': return loadConnected();
    case 'clear-search':
      state.courseQuery = '';
      return render('#course-search');
    case 'sample-day':
      state.selected = sampleDay;
      logSchedule();
      render('[data-day="' + sampleDay + '"]');
      break;
    case 'clear-filters':
      state.filter = 'all';
      state.teacher = null;
      logSchedule();
      return render('#subject-filter');
    case 'clear-teacher':
      state.teacher = null;
      logSchedule();
      render('#subject-filter');
      break;
    case 'book': bookDialog(findLesson(Number(id)), target); break;
    case 'detail': detailDialog(findLesson(Number(id)), target); break;
    case 'cancel': cancelDialog(data.bookings.find(b => b.id === Number(id)), target); break;
    case 'dismiss': dialog.close(); break;
    case 'confirm-book': createBooking(Number(id)); break;
    case 'confirm-cancel': return updateFromApi('DELETE','/api/bookings/'+Number(id),undefined,'Запись отменена');
    case 'add': if (state.role === 'admin') editDialog(null,target); break;
    case 'edit': if (state.role === 'admin') editDialog(findLesson(Number(id)),target); break;
    case 'delete': if (state.role === 'admin') deleteDialog(findLesson(Number(id)),target); break;
    case 'confirm-delete': if (state.role === 'admin') deleteLesson(Number(id)); break;
  }
});
dialog.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'auth-form') return submitAuth(event.target);
  if(event.target.id==='review-form' && state.role==='admin'){const f=event.target;const fields=new FormData(f);return updateFromApi('PATCH','/api/admin/submissions/'+f.dataset.id,{score:Number(fields.get('score')),feedback:fields.get('feedback'),submittedAt:f.dataset.version},'Оценка сохранена').then(async()=>{if(state.page==='submissions'){await go('submissions');}});}
  if (state.role !== 'admin' || event.target.id !== 'lesson-form') return;
  const form = event.target;
  const fields = new FormData(form);
  const currentLesson = findLesson(Number(form.dataset.id));
  const id = currentLesson?.id;
  const draft = {
    id, name: fields.get('name').trim(), subject: fields.get('subject'), teacherId: Number(fields.get('teacherId')),
    date: fields.get('date'), time: fields.get('time'), duration: Number(fields.get('duration')),
    room: fields.get('room').trim(), capacity: Number(fields.get('capacity')), occupied: currentLesson?.occupied || 0, courseId:fields.get('courseId') || null,
  };
  const request = {
    title: draft.name, teacherId: draft.teacherId, category: draft.subject,
    date: draft.date, startTime: draft.time, durationMinutes: draft.duration,
    room: draft.room, capacity: draft.capacity, courseId:draft.courseId,
  };
  const method = currentLesson ? 'PATCH' : 'POST';
  const path = currentLesson ? '/api/classes/' + id : '/api/classes';
  const validationError = !draft.name || !draft.room ? 'Укажите название занятия и аудиторию.' :
    endTime(draft) >= '24:00' ? 'Занятие должно завершиться в день начала.' : '';
  const conflict = currentLesson && draft.capacity < totals(currentLesson) ?
    'Количество мест меньше числа существующих записей.' : '';
  const error = validationError || conflict;
  if (error) {
    if (!connected) log(method, path, validationError ? 400 : 409, {message: error}, request);
    dialogError(error);
    return;
  }
  return updateFromApi(method, path, request,
    currentLesson ? 'Изменения сохранены' : 'Занятие создано',
    currentLesson ? `[data-action="edit"][data-id="${id}"]` : '[data-action="add"]');
});
main.addEventListener('submit',event=>{
  if(event.target.id!=='submission-form')return;
  event.preventDefault();
  if(!event.target.reportValidity())return;
  return learningAction('PUT','/api/classes/'+state.lessonId+'/submission',{answer:new FormData(event.target).get('answer')},'Работа отправлена на проверку');
});
main.addEventListener('keydown',event=>{
  if(!event.target.matches('[role="tab"]')||!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
  event.preventDefault();
  const tabs=['notes','task','materials'];const i=tabs.indexOf(state.lessonTab);
  state.lessonTab=event.key==='Home'?'notes':event.key==='End'?'materials':tabs[(i+(event.key==='ArrowRight'?1:2))%3];
  render('#tab-'+state.lessonTab);
});
if(connected)loadConnected();
else{if(personalPages.has(state.page)||adminPages.has(state.page))state.page='catalog';history.replaceState(null,'','#'+currentRoute());render();if(state.page==='help')focusRoute();}

document.addEventListener('click',event=>{if(event.target.closest('[data-action="browse-courses"]'))document.querySelector('#subjects')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
