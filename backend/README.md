# 🍫 Невский — Backend API

## Полный бэкенд для приложения «Невский» на Node.js + Express + MongoDB

---

## Быстрый старт

### 1. MongoDB Atlas (бесплатная база данных)

1. Зайди на **https://cloud.mongodb.com** → зарегистрируйся
2. **Create Cluster** → выбери **FREE (M0)** → регион **Frankfurt** (ближе к России)
3. **Database Access** → **Add Database User**:
   - Username: `nevsky`
   - Password: придумай пароль (запомни!)
4. **Network Access** → **Add IP Address** → **Allow Access from Anywhere** (0.0.0.0/0)
5. **Connect** → **Connect your application** → скопируй строку:
   ```
   mongodb+srv://nevsky:ТВОЙ_ПАРОЛЬ@cluster0.xxxxx.mongodb.net/nevsky?retryWrites=true&w=majority
   ```

### 2. Яндекс.Карты API ключ

1. Зайди на **https://developer.tech.yandex.ru/services**
2. Нажми **«Подключить API»** → выбери **«JavaScript API и HTTP Геокодер»**
3. Скопируй API-ключ

### 3. Локальная разработка

```bash
# Установи зависимости
npm install

# Создай .env файл (скопируй из .env.example)
cp .env.example .env

# Заполни .env своими данными:
# - MONGODB_URI (из шага 1)
# - YANDEX_MAPS_API_KEY (из шага 2)

# Запусти сервер
npm run dev

# Заполни базу товарами (один раз)
curl -X POST http://localhost:5000/api/products/seed
```

Сервер запустится на **http://localhost:5000**

### 4. Деплой на Render.com (бесплатно)

1. Залей код на **GitHub** (создай репозиторий `nevsky-backend`)
2. Зайди на **https://render.com** → **New Web Service**
3. Подключи GitHub репозиторий
4. Настройки:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. **Environment Variables** — добавь:
   - `MONGODB_URI` = строка из MongoDB Atlas
   - `JWT_SECRET` = любая длинная строка
   - `CLIENT_URL` = https://твой-сайт.netlify.app
   - `YANDEX_MAPS_API_KEY` = ключ из Яндекс
6. Нажми **Deploy** → через 2-3 минуты получишь URL:
   `https://nevsky-backend.onrender.com`

---

## API Endpoints

### Auth
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/auth/register` | Регистрация |
| POST | `/api/auth/login` | Вход |
| GET | `/api/auth/me` | Профиль (🔐) |
| PUT | `/api/auth/me` | Обновить профиль (🔐) |
| PUT | `/api/auth/password` | Сменить пароль (🔐) |
| POST | `/api/auth/favorites/:id` | Избранное (🔐) |
| DELETE | `/api/auth/me` | Удалить аккаунт (🔐) |

### Orders
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/orders` | Создать заказ (🔐) |
| GET | `/api/orders` | Мои заказы (🔐) |
| GET | `/api/orders/:id` | Детали заказа (🔐) |
| POST | `/api/orders/:id/cancel` | Отменить заказ (🔐) |
| GET | `/api/orders/stats/summary` | Статистика (🔐) |

### Products
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/products` | Все товары |
| GET | `/api/products/:id` | Товар по ID |
| POST | `/api/products/seed` | Заполнить БД товарами |

🔐 = требуется JWT токен в заголовке: `Authorization: Bearer <token>`

---

## Структура проекта

```
backend/
├── server.js              # Главный файл сервера
├── package.json
├── .env.example           # Шаблон переменных
├── .gitignore
├── config/
│   └── db.js              # Подключение к MongoDB
├── middleware/
│   └── auth.js            # JWT авторизация
├── models/
│   ├── User.js            # Модель пользователя
│   ├── Order.js           # Модель заказа
│   └── Product.js         # Модель товара
└── routes/
    ├── auth.js            # Маршруты авторизации
    ├── orders.js          # Маршруты заказов
    └── products.js        # Маршруты товаров
```
