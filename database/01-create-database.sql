-- ОТДЕЛЬНАЯ БАЗА ДЛЯ УЧЕБНОГО САЙТА «ПРАКТИКА»
-- 1. Подключитесь в pgAdmin к своему серверу PostgreSQL.
-- 2. Откройте Query Tool для существующей служебной базы postgres.
-- 3. Включите Auto commit и выполните этот файл один раз (F5).
-- Команда CREATE DATABASE выполняется отдельно, вне BEGIN / COMMIT.
-- Владельцем новой базы станет пользователь, выполняющий команду.
-- Если praktika_db уже существует, используйте существующую базу.

CREATE DATABASE praktika_db
    WITH ENCODING = 'UTF8'
         TEMPLATE = template0;

-- После выполнения обновите Databases в дереве pgAdmin.
-- В .env проекта укажите имя базы praktika_db, свой логин и пароль.
-- В PowerShell, в папке проекта, выполните:
-- npm run db:setup
-- npm run db:seed
-- npm start
-- Миграции проекта создадут все таблицы и связи внутри praktika_db.
