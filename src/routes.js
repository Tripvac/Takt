import { Router } from 'express'
import * as actions from './controllers.js'
import { register, login, logout, requireAuth, requireAdmin } from './security.js'
import * as learning from './learning.js'
import { recordActivity, readActivity } from './activity.js'
import {demoSession} from './presentation/access.js'

export const api = Router()
api.use(recordActivity)
if(process.env.PRAKTIKA_DEMO_MODE==='1')api.post('/demo/session',demoSession)

api.post('/auth/register', register)
api.post('/auth/login', login)
api.post('/auth/logout', logout)
api.get('/auth/me', requireAuth, actions.profile)

api.get('/teachers', actions.teachers)
api.get('/classes', actions.classes)
api.get('/classes/:id', actions.readClass)
api.post('/classes', requireAuth, requireAdmin, actions.createClass)
api.patch('/classes/:id', requireAuth, requireAdmin, actions.updateClass)
api.delete('/classes/:id', requireAuth, requireAdmin, actions.deleteClass)
api.get('/bookings/me', requireAuth, actions.bookings)
api.post('/bookings', requireAuth, actions.book)
api.delete('/bookings/:id', requireAuth, actions.cancel)
api.get('/grades/me', requireAuth, actions.grades)

api.get('/courses', learning.courses)
api.get('/learning/me', requireAuth, learning.learningState)
api.post('/enrollments', requireAuth, learning.enroll)
api.get('/classes/:id/content', requireAuth, learning.lessonContent)
api.put('/classes/:id/progress', requireAuth, learning.complete)
api.put('/classes/:id/submission', requireAuth, learning.submit)
api.get('/admin/activity', requireAuth, requireAdmin, readActivity)
api.get('/admin/submissions', requireAuth, requireAdmin, learning.submissions)
api.patch('/admin/submissions/:id', requireAuth, requireAdmin, learning.review)
