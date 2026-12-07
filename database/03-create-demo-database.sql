-- Запустите один раз в Query Tool базы postgres с включённым Auto commit.
-- Это отдельная база для комиссии. Основная praktika_db не меняется.
CREATE DATABASE praktika_demo_db WITH ENCODING = 'UTF8' TEMPLATE = template0;
