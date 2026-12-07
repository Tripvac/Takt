import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { db } from './db.js'
import { HttpError } from './errors.js'

const scryptAsync = promisify(scrypt)
const demoMode=process.env.PRAKTIKA_DEMO_MODE==='1'
const cookieName = demoMode?'praktika_demo_session':'praktika_session'
const tokenLifeMs = 2 * 60 * 60 * 1000
const jwtOptions = demoMode?{issuer:'praktika-demo',audience:'praktika-demo-session'}:{issuer:'praktika-local',audience:'praktika'}
const email = z.string().trim().toLowerCase().max(160).pipe(z.email('Укажите корректный e-mail.'))
const password = z.string().min(8, 'Пароль должен содержать минимум 8 символов.').max(128)
const loginBody = z.object({ email, password })
const registerBody = loginBody.extend({ name: z.string().trim().min(2, 'Введите имя: минимум 2 символа.').max(80) })
const safeUser = { id: true, name: true, email: true, role: true }

export async function hashPassword(value) {
  const salt = randomBytes(16).toString('hex')
  const key = await scryptAsync(value, salt, 64)
  return salt + ':' + key.toString('hex')
}

async function verifyPassword(value, hash) {
  const [salt, hexKey] = hash.split(':')
  const expectedKey = Buffer.from(hexKey, 'hex')
  const actualKey = await scryptAsync(value, salt, expectedKey.length)
  return timingSafeEqual(expectedKey, actualKey)
}

function issueToken(user) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    ...jwtOptions, algorithm: 'HS256', subject: String(user.id), expiresIn: tokenLifeMs / 1000,
  })
}

function cookieOptions(req) {
  return { httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/' }
}

export function startSession(req, res, user, status) {
  req.user = user
  const token = issueToken(user)
  return res.cookie(cookieName, token, { ...cookieOptions(req), maxAge: tokenLifeMs })
    .status(status).json({ data: user, token })
}

export async function register(req, res) {
  const { name, email, password } = registerBody.parse(req.body)
  let user
  try {
    user = await db.user.create({
      data: { name, email, passwordHash: await hashPassword(password), role: 'user' },
      select: safeUser,
    })
  } catch (error) {
    if (error.code === 'P2002') throw new HttpError(409, 'Этот e-mail уже зарегистрирован. Войдите в аккаунт.')
    throw error
  }
  return startSession(req, res, user, 201)
}

export async function login(req, res) {
  const { email, password } = loginBody.parse(req.body)
  const user = await db.user.findUnique({ where: { email }, select: { ...safeUser, passwordHash: true } })
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new HttpError(401, 'Неверный e-mail или пароль.')
  }
  const { passwordHash, ...publicUser } = user
  return startSession(req, res, publicUser, 200)
}

export function logout(req, res) {
  return res.clearCookie(cookieName, cookieOptions(req)).json({ data: { signedOut: true } })
}

export async function requireAuth(req, _res, next) {
  const auth = req.get('authorization')
  const cookie = req.headers.cookie?.split(';').map(part => part.trim())
    .find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
  const token = auth ? /^Bearer (\S+)$/i.exec(auth)?.[1] : cookie
  if (!token) throw new HttpError(401, 'Войдите в личный кабинет.')
  let subject
  try {
    subject = jwt.verify(token, process.env.JWT_SECRET, { ...jwtOptions, algorithms: ['HS256'] }).sub
  } catch {
    throw new HttpError(401, 'Сессия истекла. Войдите снова.')
  }
  const id = Number(subject)
  if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(401, 'Недействительная сессия.')
  req.user = await db.user.findUnique({ where: { id }, select: safeUser })
  if (!req.user) throw new HttpError(401, 'Пользователь не найден.')
  return next()
}

export function requireAdmin(req, _res, next) {
  if (req.user.role !== 'admin') throw new HttpError(403, 'Действие доступно администратору.')
  return next()
}
