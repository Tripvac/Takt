import { writeFile } from 'node:fs/promises'
import fixtures from '../prisma/demo-data.js'
import learning from '../prisma/course-data.js'

const courses = learning.courses.map(({ lessonIds, ...course }) => ({ ...course, lessonIds }))
const lessons = fixtures.lessons.map(lesson => ({
  id: lesson.id, name: lesson.title, subject: lesson.category, teacherId: lesson.teacherId,
  seedKey: 'praktika-demo-' + lesson.id,
  date: lesson.date, time: lesson.startTime, duration: lesson.durationMinutes,
  room: lesson.room, capacity: lesson.capacity, occupied: lesson.occupied,
  courseId: courses.find(course => course.lessonIds.includes(lesson.id))?.id ?? null,
}))
const teachers = fixtures.teachers.map(teacher => ({
  ...teacher, initials: teacher.name.split(/\s+/).slice(0, 2).map(part => part[0]).join(''),
}))
const serialize = value => JSON.stringify(value, null, 2).replace(/</g, '\\u003c')
await writeFile(new URL('../public/demo-data.js', import.meta.url), [
  '// СВОИ ЗАНЯТИЯ ДЛЯ HTML-МАКЕТА',
  '// date — дата YYYY-MM-DD, time — начало HH:MM, name — название занятия.',
  '// Можно менять строки ниже. Чтобы одинаково обновить HTML и PostgreSQL,',
  '// отредактируйте prisma/demo-data.js и prisma/course-data.js и выполните npm run demo:sync.',
  '// Этот файл содержит только открытый каталог, без аккаунтов, паролей и личных данных.',
  'const seedTeachers = ' + serialize(teachers) + ';',
  'const seedCourses = ' + serialize(courses) + ';',
  '// СВОЯ ПРОГРАММА: инструменты, итоговая работа и порядок блоков предмета.',
  'const seedStudyGuides = ' + serialize(learning.guides || {}) + ';',
  'const seedLessons = ' + serialize(lessons) + ';',
  '',
].join('\n'))
console.log('Каталог HTML обновлён из prisma/demo-data.js и prisma/course-data.js.')
