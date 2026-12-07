// СВОИ ЗАНЯТИЯ ДЛЯ HTML-МАКЕТА
// date — дата YYYY-MM-DD, time — начало HH:MM, name — название занятия.
// Можно менять строки ниже. Чтобы одинаково обновить HTML и PostgreSQL,
// отредактируйте prisma/demo-data.js и prisma/course-data.js и выполните npm run demo:sync.
// Этот файл содержит только открытый каталог, без аккаунтов, паролей и личных данных.
const seedTeachers = [
  {
    "id": 1,
    "name": "Алексей Морозов",
    "field": "Веб-разработка",
    "initials": "АМ"
  },
  {
    "id": 2,
    "name": "Мария Соколова",
    "field": "Дизайн интерфейсов",
    "initials": "МС"
  },
  {
    "id": 3,
    "name": "Ирина Ким",
    "field": "Базы данных",
    "initials": "ИК"
  },
  {
    "id": 4,
    "name": "Тимур Ахметов",
    "field": "Тестирование",
    "initials": "ТА"
  },
  {
    "id": 5,
    "name": "Дмитрий Волков",
    "field": "Компьютерные сети",
    "initials": "ДВ"
  }
];
const seedCourses = [
  {
    "id": "frontend",
    "title": "Frontend-разработка",
    "description": "Создавайте адаптивные страницы, работайте с данными и проверяйте формы. Соберите интерфейс, который удобно использовать с телефона и компьютера.",
    "category": "dev",
    "level": "Базовый уровень",
    "teacherId": 1,
    "outcomes": [
      "Верстать страницы с Flexbox и Grid",
      "Обрабатывать события и получать данные из API",
      "Показывать ошибки формы и проверять доступность"
    ],
    "lessonIds": [
      1,
      16,
      17,
      24
    ]
  },
  {
    "id": "backend",
    "title": "Backend и REST API",
    "description": "Разработайте сервер на Node.js: от первого маршрута до авторизации. Научитесь обрабатывать запросы, проверять данные и разграничивать доступ.",
    "category": "dev",
    "level": "Базовый уровень",
    "teacherId": 1,
    "outcomes": [
      "Создавать маршруты и контроллеры Express",
      "Проверять входные данные и возвращать статусы HTTP",
      "Настраивать авторизацию и права пользователей"
    ],
    "lessonIds": [
      2,
      9,
      11,
      21
    ]
  },
  {
    "id": "databases",
    "title": "Базы данных и SQL",
    "description": "Разберитесь в таблицах, связях и SQL-запросах. Спроектируйте базу данных, настройте ограничения и научитесь безопасно изменять её структуру.",
    "category": "db",
    "level": "Базовый уровень",
    "teacherId": 3,
    "outcomes": [
      "Получать данные с SELECT, JOIN и GROUP BY",
      "Проектировать таблицы, связи и ограничения",
      "Проводить миграции и объединять изменения в транзакции"
    ],
    "lessonIds": [
      15,
      4,
      7,
      13,
      23
    ]
  },
  {
    "id": "design",
    "title": "Проектирование интерфейсов",
    "description": "Спроектируйте понятный интерфейс в Figma. Поработайте с сеткой, типографикой и компонентами, затем проверьте сценарий в интерактивном прототипе.",
    "category": "design",
    "level": "Базовый уровень",
    "teacherId": 2,
    "outcomes": [
      "Собирать компоненты и варианты состояний в Figma",
      "Настраивать Auto Layout и адаптивные экраны",
      "Проверять сценарий и готовить макет к разработке"
    ],
    "lessonIds": [
      14,
      3,
      6,
      10,
      25
    ]
  },
  {
    "id": "qa",
    "title": "Тестирование ПО",
    "description": "Ищите ошибки в интерфейсах и API. Составляйте проверки, отправляйте запросы в Postman и описывайте дефекты так, чтобы их могли воспроизвести.",
    "category": "qa",
    "level": "Базовый уровень",
    "teacherId": 4,
    "outcomes": [
      "Применять классы эквивалентности и граничные значения",
      "Проверять запросы и ответы API в Postman",
      "Составлять тест-кейсы и воспроизводимые баг-репорты"
    ],
    "lessonIds": [
      5,
      8,
      12,
      22
    ]
  },
  {
    "id": "networks",
    "title": "Компьютерные сети",
    "description": "Проследите путь запроса от браузера до сервера. Изучите IP-адреса, DNS и HTTP, а затем потренируйтесь находить причины проблем с подключением.",
    "category": "net",
    "level": "Базовый уровень",
    "teacherId": 5,
    "outcomes": [
      "Рассчитывать IPv4-подсети и проверять настройки сети",
      "Объяснять работу DNS, TCP и HTTP",
      "Искать сетевые ошибки с ping, nslookup и DevTools"
    ],
    "lessonIds": [
      18,
      19,
      20,
      26
    ]
  }
];
// СВОЯ ПРОГРАММА: инструменты, итоговая работа и порядок блоков предмета.
const seedStudyGuides = {
  "frontend": {
    "tools": "HTML · CSS · JavaScript",
    "result": "Адаптивный веб-интерфейс",
    "summary": "Работающая страница с каталогом, фильтрами и формой. Данные загружаются с сервера, а состояния загрузки и ошибки понятны пользователю.",
    "deliverable": "Ссылка на репозиторий и короткая инструкция запуска.",
    "units": [
      {
        "title": "Структура и адаптация",
        "lessonIds": [
          1,
          16
        ]
      },
      {
        "title": "Данные и формы",
        "lessonIds": [
          17,
          24
        ]
      }
    ]
  },
  "backend": {
    "tools": "Node.js · Express · REST",
    "result": "Сервер приложения на Express",
    "summary": "REST API с каталогом, регистрацией и записью на занятие. В проекте есть валидация данных, единый формат ошибок и проверка прав доступа.",
    "deliverable": "Исходники API и примеры запросов для проверки.",
    "units": [
      {
        "title": "Контракт и маршруты",
        "lessonIds": [
          2,
          9
        ]
      },
      {
        "title": "Ошибки и доступ",
        "lessonIds": [
          11,
          21
        ]
      }
    ]
  },
  "databases": {
    "tools": "PostgreSQL · SQL · Prisma",
    "result": "Реляционная база данных",
    "summary": "Схема PostgreSQL, SQL-запросы к связанным таблицам и миграции Prisma. Ограничения и транзакции предотвращают повторные записи и потерю данных.",
    "deliverable": "Миграции, SQL-запросы и объяснение ограничений.",
    "units": [
      {
        "title": "Запросы и связи",
        "lessonIds": [
          15,
          4,
          7
        ]
      },
      {
        "title": "Изменения и целостность",
        "lessonIds": [
          13,
          23
        ]
      }
    ]
  },
  "design": {
    "tools": "Figma · Auto Layout · UI",
    "result": "Интерактивный прототип в Figma",
    "summary": "Несколько связанных экранов, библиотека компонентов и состояния форм. Сценарий проверяется на экранах телефона и компьютера.",
    "deliverable": "Ссылка на Figma с доступом на просмотр.",
    "units": [
      {
        "title": "Компоненты и структура",
        "lessonIds": [
          14,
          3,
          6
        ]
      },
      {
        "title": "Сценарий и оформление",
        "lessonIds": [
          10,
          25
        ]
      }
    ]
  },
  "qa": {
    "tools": "Postman · Test design · QA",
    "result": "Проверки веб-приложения",
    "summary": "Чек-лист основных сценариев, коллекция Postman и отчёты о дефектах. В проверках учтены пустые поля, неверные данные и одновременная запись на последнее место.",
    "deliverable": "Чек-лист, коллекция запросов и примеры баг-репортов.",
    "units": [
      {
        "title": "Проверки API",
        "lessonIds": [
          5,
          8
        ]
      },
      {
        "title": "Тестовая документация",
        "lessonIds": [
          12,
          22
        ]
      }
    ]
  },
  "networks": {
    "tools": "TCP/IP · DNS · HTTP",
    "result": "Практикум по диагностике сети",
    "summary": "Разбор подключения к сайту с командами, результатами проверок и выводами. Отдельно проверяются IP-адрес, DNS, доступность порта и HTTP-ответ.",
    "deliverable": "Краткий отчёт: команды, наблюдения и выводы.",
    "units": [
      {
        "title": "Устройство сети",
        "lessonIds": [
          18,
          19
        ]
      },
      {
        "title": "Веб и диагностика",
        "lessonIds": [
          20,
          26
        ]
      }
    ]
  }
};
const seedLessons = [
  {
    "id": 1,
    "name": "JavaScript: DOM и события",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-1",
    "date": "2026-12-06",
    "time": "10:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 14,
    "occupied": 7,
    "courseId": "frontend"
  },
  {
    "id": 2,
    "name": "REST API: ресурсы и контракт",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-2",
    "date": "2026-12-07",
    "time": "10:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 16,
    "occupied": 10,
    "courseId": "backend"
  },
  {
    "id": 3,
    "name": "Figma: сетка и типографика",
    "subject": "design",
    "teacherId": 2,
    "seedKey": "praktika-demo-3",
    "date": "2026-12-07",
    "time": "12:30",
    "duration": 60,
    "room": "Ауд. 204",
    "capacity": 12,
    "occupied": 10,
    "courseId": "design"
  },
  {
    "id": 4,
    "name": "SQL: расписание и фильтры",
    "subject": "db",
    "teacherId": 3,
    "seedKey": "praktika-demo-4",
    "date": "2026-12-07",
    "time": "15:00",
    "duration": 90,
    "room": "Ауд. 306",
    "capacity": 12,
    "occupied": 12,
    "courseId": "databases"
  },
  {
    "id": 5,
    "name": "Тестирование: сценарии записи",
    "subject": "qa",
    "teacherId": 4,
    "seedKey": "praktika-demo-5",
    "date": "2026-12-07",
    "time": "17:00",
    "duration": 60,
    "room": "Ауд. 302",
    "capacity": 12,
    "occupied": 8,
    "courseId": "qa"
  },
  {
    "id": 6,
    "name": "Figma: карточка и Auto Layout",
    "subject": "design",
    "teacherId": 2,
    "seedKey": "praktika-demo-6",
    "date": "2026-12-08",
    "time": "14:00",
    "duration": 75,
    "room": "Ауд. 204",
    "capacity": 12,
    "occupied": 7,
    "courseId": "design"
  },
  {
    "id": 7,
    "name": "PostgreSQL: связи и ограничения",
    "subject": "db",
    "teacherId": 3,
    "seedKey": "praktika-demo-7",
    "date": "2026-12-08",
    "time": "16:00",
    "duration": 60,
    "room": "Ауд. 306",
    "capacity": 12,
    "occupied": 6,
    "courseId": "databases"
  },
  {
    "id": 8,
    "name": "Postman: коллекция запросов",
    "subject": "qa",
    "teacherId": 4,
    "seedKey": "praktika-demo-8",
    "date": "2026-12-09",
    "time": "11:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 14,
    "occupied": 9,
    "courseId": "qa"
  },
  {
    "id": 9,
    "name": "Express: маршруты и контроллеры",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-9",
    "date": "2026-12-10",
    "time": "10:00",
    "duration": 90,
    "room": "Ауд. 302",
    "capacity": 16,
    "occupied": 12,
    "courseId": "backend"
  },
  {
    "id": 10,
    "name": "Прототип: от выбора до записи",
    "subject": "design",
    "teacherId": 2,
    "seedKey": "praktika-demo-10",
    "date": "2026-12-11",
    "time": "12:00",
    "duration": 60,
    "room": "Ауд. 204",
    "capacity": 14,
    "occupied": 3,
    "courseId": "design"
  },
  {
    "id": 11,
    "name": "Express: ошибки и статусы HTTP",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-11",
    "date": "2026-12-13",
    "time": "10:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 16,
    "occupied": 8,
    "courseId": "backend"
  },
  {
    "id": 12,
    "name": "Тест-кейсы: отмена записи",
    "subject": "qa",
    "teacherId": 4,
    "seedKey": "praktika-demo-12",
    "date": "2026-12-14",
    "time": "14:30",
    "duration": 60,
    "room": "Ауд. 306",
    "capacity": 14,
    "occupied": 7,
    "courseId": "qa"
  },
  {
    "id": 13,
    "name": "Prisma: миграции без потери данных",
    "subject": "db",
    "teacherId": 3,
    "seedKey": "praktika-demo-13",
    "date": "2026-12-15",
    "time": "13:30",
    "duration": 75,
    "room": "Ауд. 306",
    "capacity": 16,
    "occupied": 4,
    "courseId": "databases"
  },
  {
    "id": 14,
    "name": "UI: компоненты и состояния",
    "subject": "design",
    "teacherId": 2,
    "seedKey": "praktika-demo-14",
    "date": "2026-12-02",
    "time": "12:30",
    "duration": 60,
    "room": "Ауд. 204",
    "capacity": 12,
    "occupied": 0,
    "courseId": "design"
  },
  {
    "id": 15,
    "name": "SQL: JOIN и группировка",
    "subject": "db",
    "teacherId": 3,
    "seedKey": "praktika-demo-15",
    "date": "2026-12-03",
    "time": "15:00",
    "duration": 75,
    "room": "Ауд. 306",
    "capacity": 12,
    "occupied": 0,
    "courseId": "databases"
  },
  {
    "id": 16,
    "name": "CSS: адаптивная сетка",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-16",
    "date": "2026-12-09",
    "time": "14:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 18,
    "occupied": 0,
    "courseId": "frontend"
  },
  {
    "id": 17,
    "name": "JavaScript: данные из API",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-17",
    "date": "2026-12-14",
    "time": "10:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 18,
    "occupied": 0,
    "courseId": "frontend"
  },
  {
    "id": 18,
    "name": "TCP/IP: путь запроса",
    "subject": "net",
    "teacherId": 5,
    "seedKey": "praktika-demo-18",
    "date": "2026-12-08",
    "time": "10:00",
    "duration": 60,
    "room": "Ауд. 310",
    "capacity": 18,
    "occupied": 0,
    "courseId": "networks"
  },
  {
    "id": 19,
    "name": "IPv4: адреса и подсети",
    "subject": "net",
    "teacherId": 5,
    "seedKey": "praktika-demo-19",
    "date": "2026-12-10",
    "time": "13:00",
    "duration": 90,
    "room": "Ауд. 310",
    "capacity": 18,
    "occupied": 0,
    "courseId": "networks"
  },
  {
    "id": 20,
    "name": "DNS и HTTP: разбор в Network",
    "subject": "net",
    "teacherId": 5,
    "seedKey": "praktika-demo-20",
    "date": "2026-12-15",
    "time": "10:00",
    "duration": 75,
    "room": "Ауд. 310",
    "capacity": 18,
    "occupied": 0,
    "courseId": "networks"
  },
  {
    "id": 21,
    "name": "API: вход и права доступа",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-21",
    "date": "2026-12-16",
    "time": "11:00",
    "duration": 90,
    "room": "Ауд. 302",
    "capacity": 16,
    "occupied": 0,
    "courseId": "backend"
  },
  {
    "id": 22,
    "name": "Баг-репорт: проблема со свободными местами",
    "subject": "qa",
    "teacherId": 4,
    "seedKey": "praktika-demo-22",
    "date": "2026-12-16",
    "time": "14:00",
    "duration": 60,
    "room": "Ауд. 306",
    "capacity": 18,
    "occupied": 0,
    "courseId": "qa"
  },
  {
    "id": 23,
    "name": "PostgreSQL: транзакции и последнее место",
    "subject": "db",
    "teacherId": 3,
    "seedKey": "praktika-demo-23",
    "date": "2026-12-17",
    "time": "13:00",
    "duration": 90,
    "room": "Ауд. 306",
    "capacity": 14,
    "occupied": 0,
    "courseId": "databases"
  },
  {
    "id": 24,
    "name": "Формы: ошибки и доступность",
    "subject": "dev",
    "teacherId": 1,
    "seedKey": "praktika-demo-24",
    "date": "2026-12-17",
    "time": "10:00",
    "duration": 75,
    "room": "Ауд. 302",
    "capacity": 18,
    "occupied": 0,
    "courseId": "frontend"
  },
  {
    "id": 25,
    "name": "Две темы: палитра и дизайн-токены",
    "subject": "design",
    "teacherId": 2,
    "seedKey": "praktika-demo-25",
    "date": "2026-12-18",
    "time": "12:00",
    "duration": 75,
    "room": "Ауд. 204",
    "capacity": 16,
    "occupied": 0,
    "courseId": "design"
  },
  {
    "id": 26,
    "name": "Диагностика: процесс, порт и DNS",
    "subject": "net",
    "teacherId": 5,
    "seedKey": "praktika-demo-26",
    "date": "2026-12-18",
    "time": "10:00",
    "duration": 60,
    "room": "Ауд. 310",
    "capacity": 18,
    "occupied": 0,
    "courseId": "networks"
  }
];
