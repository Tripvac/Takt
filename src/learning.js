import { z } from 'zod'
import { db } from './db.js'
import { HttpError } from './errors.js'
import {pairedStudentEmail} from './presentation/tickets.js'

const id = z.coerce.number().int().positive().max(2147483647)
const slug = z.string().regex(/^[a-z][a-z0-9-]{0,49}$/)
const enrollmentBody = z.object({ courseId: slug })
const progressBody = z.object({ completed: z.boolean() })
const answerBody = z.object({ answer: z.string().trim().min(20).max(12000) })
const reviewBody = z.object({ score: z.number().int().min(0).max(100), feedback: z.string().trim().min(3).max(3000), submittedAt: z.iso.datetime() })
const send = (res, data, status = 200) => res.status(status).json({ data })

async function courseExists(courseId) {
  const course = await db.course.findUnique({ where: { id: courseId } })
  if (!course) throw new HttpError(404, 'Предмет не найден.')
  return course
}

export async function courses(_req, res) {
  return send(res, await db.course.findMany({
    orderBy: { id: 'asc' },
    include: { teacher: { select: { id: true, name: true } }, _count: { select: { lessons: true } } },
  }))
}

export async function learningState(req, res) {
  const userId = req.user.id
  const [enrollments, progress, submissions] = await Promise.all([
    db.enrollment.findMany({ where: { userId }, select: { courseId: true, createdAt: true } }),
    db.lessonProgress.findMany({ where: { userId }, select: { classId: true, completedAt: true } }),
    db.submission.findMany({ where: { userId }, orderBy: { submittedAt: 'desc' } }),
  ])
  return send(res, { enrollments, progress, submissions })
}

export async function enroll(req, res) {
  const { courseId } = enrollmentBody.parse(req.body)
  await courseExists(courseId)
  return send(res, await db.enrollment.upsert({
    where: { userId_courseId: { userId: req.user.id, courseId } },
    create: { userId: req.user.id, courseId }, update: {},
  }), 201)
}

export async function lessonContent(req, res) {
  const lesson = await db.lesson.findUnique({
    where: { id: id.parse(req.params.id) },
    select: { id: true, content: true, courseId: true },
  })
  if (!lesson) throw new HttpError(404, 'Занятие не найдено.')
  return send(res, lesson)
}

export async function complete(req, res) {
  const classId = id.parse(req.params.id)
  const { completed } = progressBody.parse(req.body)
  const lesson = await db.lesson.findUnique({ where: { id: classId }, select: { courseId: true } })
  if (!lesson) throw new HttpError(404, 'Занятие не найдено.')
  await db.$transaction(async tx => {
    if (lesson.courseId) await tx.enrollment.upsert({
      where: { userId_courseId: { userId: req.user.id, courseId: lesson.courseId } },
      create: { userId: req.user.id, courseId: lesson.courseId }, update: {},
    })
    if (completed) await tx.lessonProgress.upsert({
      where: { userId_classId: { userId: req.user.id, classId } },
      create: { userId: req.user.id, classId }, update: {},
    })
    else await tx.lessonProgress.deleteMany({ where: { userId: req.user.id, classId } })
  })
  return send(res, { classId, completed })
}

export async function submit(req, res) {
  const classId = id.parse(req.params.id)
  const { answer } = answerBody.parse(req.body)
  const lesson = await db.lesson.findUnique({ where: { id: classId } })
  if (!lesson) throw new HttpError(404, 'Занятие не найдено.')
  if (!lesson.content?.task) throw new HttpError(409, 'Для этого занятия задание ещё не опубликовано.')
  const submission = await db.$transaction(async tx => {
    // Одинаковая блокировка сериализует сдачу и проверку одной работы.
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${req.user.id} FOR UPDATE`
    const existing = await tx.submission.findUnique({ where: { userId_classId: { userId: req.user.id, classId } } })
    if (existing?.reviewedAt) throw new HttpError(409, 'Работа уже проверена. Повторная отправка недоступна.')
    if (lesson.courseId) await tx.enrollment.upsert({
      where: { userId_courseId: { userId: req.user.id, courseId: lesson.courseId } },
      create: { userId: req.user.id, courseId: lesson.courseId }, update: {},
    })
    return tx.submission.upsert({
      where: { userId_classId: { userId: req.user.id, classId } },
      create: { userId: req.user.id, classId, answer }, update: { answer, submittedAt: new Date() },
    })
  })
  return send(res, submission, 201)
}

export async function submissions(req, res) {
  const studentEmail=pairedStudentEmail(req)
  return send(res, await db.submission.findMany({
    ...(studentEmail?{where:{user:{email:studentEmail}}}:{}),
    orderBy: [{ reviewedAt: 'asc' }, { submittedAt: 'desc' }],
    take: 200,
    include: { user: { select: { id: true, name: true, email: true } }, lesson: { select: { id: true, title: true, courseId: true } } },
  }))
}

export async function review(req, res) {
  const submissionId = id.parse(req.params.id)
  const { score, feedback, submittedAt } = reviewBody.parse(req.body)
  const submission = await db.$transaction(async tx => {
    const existing = await tx.submission.findUnique({ where: { id: submissionId } })
    if (!existing) throw new HttpError(404, 'Работа не найдена.')
    const studentEmail=pairedStudentEmail(req)
    if(studentEmail){const owner=await tx.user.findUnique({where:{id:existing.userId},select:{email:true}});if(owner?.email!==studentEmail)throw new HttpError(404,'Работа не найдена.')}
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${existing.userId} FOR UPDATE`
    const current = await tx.submission.findUnique({ where: { id: submissionId } })
    if (current.submittedAt.toISOString() !== submittedAt) throw new HttpError(409, 'Студент обновил ответ. Обновите список и откройте работу заново.')
    await tx.grade.upsert({
      where: { userId_classId: { userId: existing.userId, classId: existing.classId } },
      create: { userId: existing.userId, classId: existing.classId, score, gradedAt: new Date() },
      update: { score, gradedAt: new Date() },
    })
    return tx.submission.update({ where: { id: submissionId }, data: { score, feedback, reviewedAt: new Date() } })
  })
  return send(res, submission)
}
