import { randomBytes } from 'node:crypto'
import fixtures from './demo-data.js'
import learning from './course-data.js'
import previousTitles from './legacy-demo-titles.js'
import { db } from '../src/db.js'
import { hashPassword } from '../src/security.js'

const studentPassword = process.env.DEMO_STUDENT_PASSWORD ?? ''
const adminPassword = process.env.DEMO_ADMIN_PASSWORD ?? ''
if (studentPassword.length < 8 || adminPassword.length < 8 || studentPassword.length > 128 || adminPassword.length > 128) {
  throw new Error('Задайте DEMO_STUDENT_PASSWORD и DEMO_ADMIN_PASSWORD длиной от 8 до 128 символов в .env.')
}
const atMidnight = date => new Date(date + 'T00:00:00Z')

async function insertUser(tx, email, name, role, passwordHash) {
  return tx.user.upsert({
    where: { email },
    create: { email, name, role, passwordHash },
    update: { name, role, passwordHash },
    select: { id: true },
  })
}

try {
  const [studentHash, adminHash, sampleHash] = await Promise.all([
    hashPassword(studentPassword),
    hashPassword(adminPassword),
    hashPassword(randomBytes(24).toString('hex')),
  ])
  await db.$transaction(async tx => {
    for (const teacher of fixtures.teachers) {
      await tx.teacher.upsert({ where: { id: teacher.id }, create: teacher, update: {} })
    }
    for (const { lessonIds, ...course } of learning.courses) {
      await tx.course.upsert({ where: { id: course.id }, create: course, update: course })
    }
    const student = await insertUser(tx, 'student@praktika.local', 'Студент', 'user', studentHash)
    await insertUser(tx, 'admin@praktika.local', 'Администратор', 'admin', adminHash)
    const participants = []
    for (let index = 1; index <= Math.max(...fixtures.lessons.map(l => l.occupied)); index += 1) {
      participants.push(await insertUser(tx, 'sample+' + index + '@praktika.local', 'Участник ' + index, 'user', sampleHash))
    }
    const bookings = []
    const lessonIds = new Map()
    // Сначала синхронизируем последовательность с занятиями, добавленными вручную.
    await tx.$queryRaw`SELECT setval(pg_get_serial_sequence('"Lesson"', 'id'),
      COALESCE((SELECT MAX("id") FROM "Lesson"), 1),
      EXISTS(SELECT 1 FROM "Lesson")
    )`
    // Даты и названия занятий берутся из lessons в файле demo-data.js.
    for (const { occupied, id: fixtureId, ...lesson } of fixtures.lessons) {
      const seedKey = 'praktika-demo-' + fixtureId
      const courseId = learning.courses.find(course => course.lessonIds.includes(fixtureId))?.id ?? null
      const content = learning.contents[fixtureId]
      const saved = await tx.lesson.upsert({ where: { seedKey },
        create: { ...lesson, seedKey, date: atMidnight(lesson.date), courseId, content },
        update: { courseId, ...(content ? { content } : {}) },
      })
      // Обновляем только старую встроенную подпись. Свои названия и даты не трогаем.
      if (previousTitles[fixtureId] && previousTitles[fixtureId] !== lesson.title) {
        await tx.lesson.updateMany({where:{id:saved.id,title:previousTitles[fixtureId]},data:{title:lesson.title}})
      }
      lessonIds.set(fixtureId, saved.id)
      bookings.push(...participants.slice(0, occupied).map(user => ({ userId: user.id, classId: saved.id })))
    }
    if (lessonIds.has(6)) bookings.push({ userId: student.id, classId: lessonIds.get(6) })
    await tx.booking.createMany({ data: bookings, skipDuplicates: true })
    await tx.enrollment.createMany({ data: ['frontend','design','databases'].map(courseId => ({ userId: student.id, courseId })), skipDuplicates: true })
    await tx.grade.createMany({
      data: fixtures.grades.map(({ classId, score, date }) => ({ userId: student.id, classId: lessonIds.get(classId), score, gradedAt: atMidnight(date) })),
      skipDuplicates: true,
    })
    await tx.$queryRaw`SELECT setval(pg_get_serial_sequence('"Lesson"', 'id'), GREATEST(
      (SELECT MAX("id") FROM "Lesson"), (SELECT last_value FROM "Lesson_id_seq")
    ))`
    await tx.$queryRaw`SELECT setval(pg_get_serial_sequence('"Teacher"', 'id'), GREATEST(
      (SELECT MAX("id") FROM "Teacher"), (SELECT last_value FROM "Teacher_id_seq")
    ))`
  }, { timeout: 15000 })
  console.log('Демоданные созданы. Аккаунты: student@praktika.local и admin@praktika.local.')
} finally {
  await db.$disconnect()
}
