import { z } from 'zod'
import * as services from './services.js'

const id = z.coerce.number().int().positive().max(2147483647)
const numericId = z.number().int().positive().max(2147483647)
const category = z.enum(['dev', 'design', 'db', 'qa', 'net'])
const content = z.object({
  intro: z.string().trim().min(10).max(3000),
  objectives: z.array(z.string().trim().min(1).max(300)).max(10),
  sections: z.array(z.object({ title: z.string().trim().min(1).max(150), text: z.string().trim().min(1).max(6000), code: z.string().max(6000).optional() })).max(12),
  task: z.object({ title: z.string().trim().min(1).max(150), description: z.string().trim().min(10).max(6000), checklist: z.array(z.string().trim().min(1).max(300)).max(12) }).nullable(),
  resources: z.array(z.object({ title: z.string().trim().min(1).max(150), url: z.url().max(1000).refine(value => value.startsWith('https://'), 'Используйте HTTPS-ссылку.') })).max(10),
})
const date = z.iso.date().transform(value => new Date(value + 'T00:00:00Z'))
const startTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const lessonBody = z.object({
  title: z.string().trim().min(1).max(90),
  category,
  date,
  startTime,
  durationMinutes: z.number().int().min(15).max(240),
  room: z.string().trim().min(1).max(40),
  capacity: z.number().int().min(1).max(100),
  teacherId: numericId,
  courseId: z.string().regex(/^[a-z][a-z0-9-]{0,49}$/).nullable().optional(),
  content: content.nullable().optional(),
})
const filters = z.object({ date: date.optional(), category: category.optional(), teacherId: id.optional() })
const patch = lessonBody.partial().refine(fields => Object.keys(fields).length > 0, 'Укажите поле для изменения.')
const bookingBody = z.object({ classId: numericId })
const send = (res, data, status = 200) => res.status(status).json({ data })

export const classes = async (req, res) => send(res, await services.listClasses(filters.parse(req.query)))
export const readClass = async (req, res) => send(res, await services.readClass(id.parse(req.params.id)))
export const createClass = async (req, res) => send(res, await services.createClass(lessonBody.parse(req.body)), 201)
export const updateClass = async (req, res) => send(res, await services.updateClass(id.parse(req.params.id), patch.parse(req.body)))
export const deleteClass = async (req, res) => send(res, await services.removeClass(id.parse(req.params.id)))
export const teachers = async (_req, res) => send(res, await services.listTeachers())
export const bookings = async (req, res) => send(res, await services.listBookings(req.user.id))
export const book = async (req, res) => send(res, await services.bookClass(req.user.id, bookingBody.parse(req.body).classId), 201)
export const cancel = async (req, res) => send(res, await services.cancelBooking(id.parse(req.params.id), req.user.id))
export const grades = async (req, res) => send(res, await services.listGrades(req.user.id))
export const profile = (req, res) => send(res, req.user)
