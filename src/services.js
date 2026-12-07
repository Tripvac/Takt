import { db } from './db.js'
import { HttpError } from './errors.js'

const lessonRelations = {
  teacher: { select: { id: true, name: true } },
  _count: { select: { bookings: true, grades: true } },
}
const day = (date) => date.toISOString().slice(0, 10)

function publicLesson(lesson) {
  const { _count, date, content, ...details } = lesson
  return { ...details, date: day(date), availableSeats: lesson.capacity - _count.bookings }
}

export async function listClasses(filters) {
  return (await db.lesson.findMany({
    where: filters,
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }, { id: 'asc' }],
    include: lessonRelations,
  })).map(publicLesson)
}

export async function getClass(id, client = db) {
  const lesson = await client.lesson.findUnique({ where: { id }, include: lessonRelations })
  if (!lesson) throw new HttpError(404, 'Занятие не найдено.')
  return lesson
}

export async function readClass(id) {
  return publicLesson(await getClass(id))
}

function validateFinish(lesson) {
  const [hours, minutes] = lesson.startTime.split(':').map(Number)
  if (hours * 60 + minutes + lesson.durationMinutes >= 24 * 60) {
    throw new HttpError(400, 'Занятие должно завершиться в день начала.')
  }
}

async function lockLesson(tx, id) {
  await tx.$queryRaw`SELECT "id" FROM "Lesson" WHERE "id" = ${id} FOR UPDATE`
  return getClass(id, tx)
}

export async function createClass(fields) {
  validateFinish(fields)
  return publicLesson(await db.lesson.create({ data: fields, include: lessonRelations }))
}

export async function updateClass(id, changes) {
  return db.$transaction(async tx => {
    const lesson = await lockLesson(tx, id)
    const next = { ...lesson, ...changes }
    validateFinish(next)
    if (next.capacity < lesson._count.bookings) {
      throw new HttpError(409, 'Количество мест меньше числа существующих записей.')
    }
    return publicLesson(await tx.lesson.update({
      where: { id }, data: changes, include: lessonRelations,
    }))
  })
}

export async function removeClass(id) {
  return db.$transaction(async tx => {
    const lesson = await lockLesson(tx, id)
    if (lesson._count.bookings || lesson._count.grades || await tx.submission.count({ where: { classId: id } })) {
      throw new HttpError(409, 'У занятия есть записи, работы или оценки.')
    }
    await tx.lesson.delete({ where: { id } })
    return { id }
  })
}

export async function listTeachers() {
  return db.teacher.findMany({ orderBy: { id: 'asc' } })
}

export async function listBookings(userId) {
  const rows = await db.booking.findMany({
    where: { userId }, include: { lesson: { include: lessonRelations } }, orderBy: { id: 'asc' },
  })
  return rows.map(booking => ({ id: booking.id, classId: booking.classId, class: publicLesson(booking.lesson) }))
}

export async function bookClass(userId, classId) {
  return db.$transaction(async tx => {
    const lesson = await lockLesson(tx, classId)
    const duplicate = await tx.booking.findUnique({ where: { userId_classId: { userId, classId } } })
    if (duplicate) throw new HttpError(409, 'Вы уже записаны на это занятие.')
    const available = lesson.capacity - lesson._count.bookings
    if (available <= 0) throw new HttpError(409, 'Свободных мест больше нет.')
    const { id } = await tx.booking.create({ data: { userId, classId } })
    if (lesson.courseId) await tx.enrollment.upsert({
      where: { userId_courseId: { userId, courseId: lesson.courseId } },
      create: { userId, courseId: lesson.courseId }, update: {},
    })
    return { id, classId, availableSeats: available - 1 }
  })
}

export async function cancelBooking(id, userId) {
  const { count } = await db.booking.deleteMany({ where: { id, userId } })
  if (!count) throw new HttpError(404, 'Запись не найдена.')
  return { id, status: 'cancelled' }
}

export async function listGrades(userId) {
  const rows = await db.grade.findMany({
    where: { userId },
    orderBy: [{ gradedAt: 'desc' }, { id: 'desc' }],
    include: { lesson: { select: { title: true, category: true } } },
  })
  return rows.map(({ id, score, gradedAt, lesson }) => ({
    id, score, date: day(gradedAt), title: lesson.title, category: lesson.category,
  }))
}
