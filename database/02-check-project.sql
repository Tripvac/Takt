-- Откройте Query Tool именно для базы praktika_db.
-- Выполняйте после npm run db:setup и npm run db:seed.
-- Запросы показывают структуру и учебное наполнение проекта.

SELECT current_database() AS database_name,
       current_user AS database_user;

-- Девять таблиц приложения. Prisma также создаёт служебную _prisma_migrations.
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  AND table_name <> '_prisma_migrations'
ORDER BY table_name;

-- После первого заполнения ожидаются 6 предметов, 26 занятий и 5 преподавателей.
SELECT (SELECT COUNT(*) FROM "Course") AS courses,
       (SELECT COUNT(*) FROM "Lesson") AS lessons,
       (SELECT COUNT(*) FROM "Teacher") AS teachers;

-- Программа каждого предмета и его преподаватель.
SELECT c.title AS course,
       t.name AS teacher,
       COUNT(l.id) AS lessons
FROM "Course" AS c
JOIN "Teacher" AS t ON t.id = c."teacherId"
LEFT JOIN "Lesson" AS l ON l."courseId" = c.id
GROUP BY c.id, c.title, t.name
ORDER BY c.title;
