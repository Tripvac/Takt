-- Стабильные ключи учебных примеров позволяют добавлять новые материалы,
-- не занимая id занятий, уже созданных пользователем через админку.
ALTER TABLE "Lesson" ADD COLUMN "seedKey" TEXT;
CREATE UNIQUE INDEX "Lesson_seedKey_key" ON "Lesson"("seedKey");

-- В предыдущей версии эти id были заняты исходными 20 учебными занятиями.
-- Обновляется только служебный ключ; даты, названия и записи сохраняются.
UPDATE "Lesson"
SET "seedKey" = 'praktika-demo-' || "id"::text
WHERE "id" BETWEEN 1 AND 20;
