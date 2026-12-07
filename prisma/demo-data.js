// Исходный набор расписания. Даты существующих занятий сохраняются при повторном заполнении.
export default {
  "teachers": [
    {
      "id": 1,
      "name": "Алексей Морозов",
      "field": "Веб-разработка"
    },
    {
      "id": 2,
      "name": "Мария Соколова",
      "field": "Дизайн интерфейсов"
    },
    {
      "id": 3,
      "name": "Ирина Ким",
      "field": "Базы данных"
    },
    {
      "id": 4,
      "name": "Тимур Ахметов",
      "field": "Тестирование"
    },
    {
      "id": 5,
      "name": "Дмитрий Волков",
      "field": "Компьютерные сети"
    }
  ],
  "lessons": [
    {
      "id": 1,
      "title": "JavaScript: DOM и события",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-06",
      "startTime": "10:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 14,
      "occupied": 7
    },
    {
      "id": 2,
      "title": "REST API: ресурсы и контракт",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-07",
      "startTime": "10:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 16,
      "occupied": 10
    },
    {
      "id": 3,
      "title": "Figma: сетка и типографика",
      "category": "design",
      "teacherId": 2,
      "date": "2026-12-07",
      "startTime": "12:30",
      "durationMinutes": 60,
      "room": "Ауд. 204",
      "capacity": 12,
      "occupied": 10
    },
    {
      "id": 4,
      "title": "SQL: расписание и фильтры",
      "category": "db",
      "teacherId": 3,
      "date": "2026-12-07",
      "startTime": "15:00",
      "durationMinutes": 90,
      "room": "Ауд. 306",
      "capacity": 12,
      "occupied": 12
    },
    {
      "id": 5,
      "title": "Тестирование: сценарии записи",
      "category": "qa",
      "teacherId": 4,
      "date": "2026-12-07",
      "startTime": "17:00",
      "durationMinutes": 60,
      "room": "Ауд. 302",
      "capacity": 12,
      "occupied": 8
    },
    {
      "id": 6,
      "title": "Figma: карточка и Auto Layout",
      "category": "design",
      "teacherId": 2,
      "date": "2026-12-08",
      "startTime": "14:00",
      "durationMinutes": 75,
      "room": "Ауд. 204",
      "capacity": 12,
      "occupied": 7
    },
    {
      "id": 7,
      "title": "PostgreSQL: связи и ограничения",
      "category": "db",
      "teacherId": 3,
      "date": "2026-12-08",
      "startTime": "16:00",
      "durationMinutes": 60,
      "room": "Ауд. 306",
      "capacity": 12,
      "occupied": 6
    },
    {
      "id": 8,
      "title": "Postman: коллекция запросов",
      "category": "qa",
      "teacherId": 4,
      "date": "2026-12-09",
      "startTime": "11:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 14,
      "occupied": 9
    },
    {
      "id": 9,
      "title": "Express: маршруты и контроллеры",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-10",
      "startTime": "10:00",
      "durationMinutes": 90,
      "room": "Ауд. 302",
      "capacity": 16,
      "occupied": 12
    },
    {
      "id": 10,
      "title": "Прототип: от выбора до записи",
      "category": "design",
      "teacherId": 2,
      "date": "2026-12-11",
      "startTime": "12:00",
      "durationMinutes": 60,
      "room": "Ауд. 204",
      "capacity": 14,
      "occupied": 3
    },
    {
      "id": 11,
      "title": "Express: ошибки и статусы HTTP",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-13",
      "startTime": "10:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 16,
      "occupied": 8
    },
    {
      "id": 12,
      "title": "Тест-кейсы: отмена записи",
      "category": "qa",
      "teacherId": 4,
      "date": "2026-12-14",
      "startTime": "14:30",
      "durationMinutes": 60,
      "room": "Ауд. 306",
      "capacity": 14,
      "occupied": 7
    },
    {
      "id": 13,
      "title": "Prisma: миграции без потери данных",
      "category": "db",
      "teacherId": 3,
      "date": "2026-12-15",
      "startTime": "13:30",
      "durationMinutes": 75,
      "room": "Ауд. 306",
      "capacity": 16,
      "occupied": 4
    },
    {
      "id": 14,
      "title": "UI: компоненты и состояния",
      "category": "design",
      "teacherId": 2,
      "date": "2026-12-02",
      "startTime": "12:30",
      "durationMinutes": 60,
      "room": "Ауд. 204",
      "capacity": 12,
      "occupied": 0
    },
    {
      "id": 15,
      "title": "SQL: JOIN и группировка",
      "category": "db",
      "teacherId": 3,
      "date": "2026-12-03",
      "startTime": "15:00",
      "durationMinutes": 75,
      "room": "Ауд. 306",
      "capacity": 12,
      "occupied": 0
    },
    {
      "id": 16,
      "title": "CSS: адаптивная сетка",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-09",
      "startTime": "14:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 17,
      "title": "JavaScript: данные из API",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-14",
      "startTime": "10:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 18,
      "title": "TCP/IP: путь запроса",
      "category": "net",
      "teacherId": 5,
      "date": "2026-12-08",
      "startTime": "10:00",
      "durationMinutes": 60,
      "room": "Ауд. 310",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 19,
      "title": "IPv4: адреса и подсети",
      "category": "net",
      "teacherId": 5,
      "date": "2026-12-10",
      "startTime": "13:00",
      "durationMinutes": 90,
      "room": "Ауд. 310",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 20,
      "title": "DNS и HTTP: разбор в Network",
      "category": "net",
      "teacherId": 5,
      "date": "2026-12-15",
      "startTime": "10:00",
      "durationMinutes": 75,
      "room": "Ауд. 310",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 21,
      "title": "API: вход и права доступа",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-16",
      "startTime": "11:00",
      "durationMinutes": 90,
      "room": "Ауд. 302",
      "capacity": 16,
      "occupied": 0
    },
    {
      "id": 22,
      "title": "Баг-репорт: проблема со свободными местами",
      "category": "qa",
      "teacherId": 4,
      "date": "2026-12-16",
      "startTime": "14:00",
      "durationMinutes": 60,
      "room": "Ауд. 306",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 23,
      "title": "PostgreSQL: транзакции и последнее место",
      "category": "db",
      "teacherId": 3,
      "date": "2026-12-17",
      "startTime": "13:00",
      "durationMinutes": 90,
      "room": "Ауд. 306",
      "capacity": 14,
      "occupied": 0
    },
    {
      "id": 24,
      "title": "Формы: ошибки и доступность",
      "category": "dev",
      "teacherId": 1,
      "date": "2026-12-17",
      "startTime": "10:00",
      "durationMinutes": 75,
      "room": "Ауд. 302",
      "capacity": 18,
      "occupied": 0
    },
    {
      "id": 25,
      "title": "Две темы: палитра и дизайн-токены",
      "category": "design",
      "teacherId": 2,
      "date": "2026-12-18",
      "startTime": "12:00",
      "durationMinutes": 75,
      "room": "Ауд. 204",
      "capacity": 16,
      "occupied": 0
    },
    {
      "id": 26,
      "title": "Диагностика: процесс, порт и DNS",
      "category": "net",
      "teacherId": 5,
      "date": "2026-12-18",
      "startTime": "10:00",
      "durationMinutes": 60,
      "room": "Ауд. 310",
      "capacity": 18,
      "occupied": 0
    }
  ],
  "grades": [
    {
      "classId": 1,
      "score": 94,
      "date": "2026-12-06"
    },
    {
      "classId": 15,
      "score": 87,
      "date": "2026-12-03"
    },
    {
      "classId": 14,
      "score": 91,
      "date": "2026-12-02"
    }
  ]
};
