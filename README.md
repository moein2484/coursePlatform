# 🎓 Course Platform API

یک **REST API** برای پلتفرم آموزش آنلاین (شبیه سایت‌های فروش دوره) که با **Node.js**، **Express 5** و **MongoDB (Mongoose)** ساخته شده است.

> این پروژه یک پروژه‌ی **تمرینی** برای یادگیری و تسلط بر توسعه‌ی بک‌اند با Node.js و MongoDB است.

---

## ✨ امکانات

- 🔐 **احراز هویت** با JWT (ثبت‌نام، ورود، گزینه‌ی «مرا به خاطر بسپار»)
- 👑 **نقش‌ها**: `ADMIN` و `USER` — اولین کاربری که ثبت‌نام کند خودکار ادمین می‌شود
- 🚫 **بن کردن کاربران** بر اساس شماره تلفن
- 🗂️ **دسته‌بندی‌ها** (CRUD)
- 📚 **دوره‌ها** با آپلود تصویر کاور
- 🎬 **جلسات (Session)** هر دوره با آپلود ویدئو
- 🧾 **ثبت‌نام کاربر در دوره**
- 💬 **کامنت‌ها** با امتیاز، تأیید/رد توسط ادمین و پاسخ تو در تو
- 🔍 **جستجو** در نام دوره‌ها
- 📨 **فرم تماس با ما** و **خبرنامه**
- 🔔 **اعلان‌ها (Notification)** برای ادمین‌ها
- ✅ **اعتبارسنجی ورودی‌ها** با `fastest-validator`

---

## 🧰 تکنولوژی‌ها

| ابزار | کاربرد |
| --- | --- |
| [Express 5](https://expressjs.com/) | فریم‌ورک وب |
| [Mongoose 9](https://mongoosejs.com/) | ODM برای MongoDB |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | ساخت و بررسی توکن JWT |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | هش کردن رمز عبور |
| [multer](https://github.com/expressjs/multer) | آپلود فایل (کاور و ویدئو) |
| [fastest-validator](https://github.com/icebob/fastest-validator) | اعتبارسنجی داده‌ها |
| [dotenv](https://github.com/motdotla/dotenv) | مدیریت متغیرهای محیطی |
| [cors](https://github.com/expressjs/cors) | فعال‌سازی CORS |

پروژه از **ES Modules** استفاده می‌کند (`"type": "module"` در `package.json`).

---

## 📁 ساختار پروژه

```
coursePlatform/
├── server.js            # نقطه‌ی شروع: اتصال به MongoDB و اجرای سرور
├── app.js               # ساخت اپ Express، میدل‌ورها و ثبت روت‌ها
├── routes/              # تعریف مسیرها (URLها) و میدل‌ورهای هر مسیر
├── controllers/         # منطق اصلی هر endpoint
├── models/              # اسکیمای Mongoose برای هر کالکشن
├── middlewares/
│   ├── auth.js          # بررسی توکن JWT و قرار دادن کاربر در req.user
│   └── isAdmin.js       # اجازه‌ی دسترسی فقط به ADMIN
├── validatoors/         # اسکیماهای fastest-validator
├── utils/
│   ├── auth.js          # هش رمز، ساخت و بررسی توکن
│   └── uploader.js      # تنظیمات multer برای تصویر و ویدئو
└── public/courses/
    ├── covers/          # تصاویر کاور آپلود شده
    └── videos/          # ویدئوهای آپلود شده
```

جریان یک درخواست:

```
Request → app.js → routes/* → middlewares (auth, isAdmin, multer) → controllers/* → models/* → MongoDB
```

---

## 🚀 راه‌اندازی

### پیش‌نیازها

- Node.js نسخه‌ی **20** یا بالاتر
- MongoDB (لوکال یا [MongoDB Atlas](https://www.mongodb.com/atlas))

### مراحل

```bash
# ۱. نصب وابستگی‌ها
npm install

# ۲. ساخت فایل env از روی نمونه و پر کردن مقادیر
cp .env.example .env

# ۳. اجرا در حالت توسعه (nodemon)
npm run dev
```

> اسکریپت `dev` از `nodemon` استفاده می‌کند که در `package.json` نیست. یا آن را نصب کنید (`npm i -D nodemon`) یا مستقیم اجرا کنید: `node server.js`

### متغیرهای محیطی (`.env`)

| متغیر | توضیح | مثال |
| --- | --- | --- |
| `PORT` | پورت اجرای سرور | `4000` |
| `MONGO_URL` | آدرس اتصال به MongoDB | `mongodb://127.0.0.1:27017/coursePlatform` |
| `JST_SECRET` | کلید مخفی امضای JWT (یک رشته‌ی طولانی و تصادفی) | `a-long-random-string` |

> ⚠️ فایل `.env` را هرگز در گیت commit نکنید.

---

## 🔑 احراز هویت

بعد از ورود یا ثبت‌نام، یک `token` دریافت می‌کنید. برای مسیرهای محافظت‌شده آن را در هدر بفرستید:

```
Authorization: Bearer <token>
```

- انقضای توکن به‌طور پیش‌فرض **۱ ساعت** است.
- اگر در ورود `isRememberMe: true` بفرستید، انقضا **۷ روز** می‌شود.

راهنمای ستون «دسترسی» در جدول‌های پایین:
🌐 عمومی  ·  👤 کاربر لاگین‌شده  ·  👑 فقط ادمین

---

## 📡 API Endpoints

### Auth — `/auth`

| متد | مسیر | دسترسی | توضیح |
| --- | --- | --- | --- |
| POST | `/auth/register` | 🌐 | ثبت‌نام |
| POST | `/auth/login` | 🌐 | ورود |

<details>
<summary>نمونه‌ی body</summary>

```jsonc
// POST /auth/register
{
  "name": "Ali Ahmadi",
  "username": "ali",
  "email": "ali@example.com",
  "phone": "09120000000",
  "password": "12345678",
  "confirmPassword": "12345678"
}

// POST /auth/login   (identifier = ایمیل یا نام کاربری)
{
  "identifier": "ali@example.com",
  "password": "12345678",
  "isRememberMe": true
}
```
</details>

### Users — `/user`

| متد | مسیر | دسترسی | توضیح |
| --- | --- | --- | --- |
| GET | `/user` | 👑 | لیست همه‌ی کاربران |
| PUT | `/user` | 👤 | ویرایش اطلاعات خود کاربر (`name`, `username`, `email`, `password`, `phone` — تغییر `role` مجاز نیست) |
| DELETE | `/user/:id` | 👑 | حذف کاربر |
| POST | `/user/ban/:id` | 👑 | بن کردن شماره‌ی کاربر |
| PUT | `/user/role/:id` | 👑 | جابه‌جایی نقش بین `ADMIN` و `USER` |

### Categories — `/category`

| متد | مسیر | دسترسی | توضیح |
| --- | --- | --- | --- |
| GET | `/category` | 🌐 | لیست دسته‌بندی‌ها |
| POST | `/category` | 👑 | ساخت دسته‌بندی (`title`, `href`) |
| PATCH | `/category/:id` | 👑 | ویرایش عنوان |
| DELETE | `/category/:id` | 👑 | حذف |

### Courses — `/course`

| متد | مسیر | دسترسی | توضیح |
| --- | --- | --- | --- |
| POST | `/course` | 👑 | ساخت دوره (`multipart/form-data`) |
| GET | `/course/:href` | 👤 | جزئیات دوره + جلسات + کامنت‌ها |
| GET | `/course/:href/similar` | 👤 | دوره‌های هم‌دسته |
| GET | `/course/category/:href` | 👤 | دوره‌های یک دسته‌بندی |
| DELETE | `/course/:id` | 👑 | حذف دوره (همراه جلسات، کامنت‌ها و فایل‌ها) |
| POST | `/course/register/:id` | 👤 | ثبت‌نام در دوره (قیمت با اعمال تخفیف از دیتابیس محاسبه می‌شود) |
| POST | `/course/session/:id` | 👑 | افزودن جلسه به دوره (`multipart/form-data`) |
| GET | `/course/session` | 👑 | لیست همه‌ی جلسات |
| GET | `/course/:href/:sessionId` | 👤 | اطلاعات یک جلسه + جلسات آن دوره (جلسه‌ی رایگان، یا کاربر ثبت‌نام‌شده/ادمین) |
| DELETE | `/course/session/:sessionId` | 👑 | حذف جلسه |

<details>
<summary>فیلدهای فرم ساخت دوره و جلسه</summary>

**ساخت دوره** — `POST /course`

| فیلد | نوع |
| --- | --- |
| `cover` | فایل JPG/PNG، حداکثر ۳ مگابایت |
| `name`, `description`, `support`, `href`, `status` | متن |
| `price` | عدد |
| `discount` | درصد تخفیف (۰ تا ۱۰۰) |
| `categoryID` | ObjectId دسته‌بندی |

**افزودن جلسه** — `POST /course/session/:courseId`

| فیلد | نوع |
| --- | --- |
| `video` | فایل MP4/WebM/MOV، حداکثر ۱ گیگابایت |
| `title`, `time` | متن |
| `free` | `"0"` یا `"1"` |
</details>

تصاویر کاور از مسیر `GET /courses/covers/<filename>` و ویدئوها از `GET /courses/videos/<filename>` قابل دسترسی‌اند.
نام ویدئو (فیلد `video`) فقط برای جلسات رایگان یا کاربرانی که در دوره ثبت‌نام کرده‌اند در پاسخ API برگردانده می‌شود.

### Comments — `/comment`

| متد | مسیر | دسترسی | توضیح |
| --- | --- | --- | --- |
| POST | `/comment` | 👤 | ثبت کامنت (`body`, `score`, `courseId`) |
| PUT | `/comment/:id/accept` | 👑 | تأیید کامنت |
| PUT | `/comment/:id/reject` | 👑 | رد کامنت |
| POST | `/comment/:id/answer` | 👑 | پاسخ به کامنت (`body`) |
| DELETE | `/comment/:id` | 👑 | حذف کامنت |

### سایر مسیرها

| متد | مسیر | دسترسی | توضیح |
| --- | --- | --- | --- |
| GET | `/search/:keyword` | 🌐 | جستجو در نام دوره‌ها |
| POST | `/contact` | 🌐 | ارسال پیام تماس (`name`, `email`, `phone`, `body`) |
| GET | `/contact` | 👑 | لیست پیام‌ها |
| DELETE | `/contact/:id` | 👑 | حذف پیام |
| POST | `/newsletters` | 🌐 | عضویت در خبرنامه (`email`) |
| GET | `/newsletters` | 👑 | لیست اعضای خبرنامه |
| POST | `/notification` | 👑 | ساخت اعلان (`admin`, `message`) |
| GET | `/notification` | 👑 | لیست اعلان‌ها |

---

## ⚠️ مدیریت خطا

همه‌ی خطاها با فرمت JSON و از طریق یک error handler سراسری در [app.js](app.js) برگردانده می‌شوند:

| وضعیت | زمان |
| --- | --- |
| `400` | JSON نامعتبر، شناسه‌ی نامعتبر، خطای آپلود (مثل حجم زیاد) |
| `401` | توکن ارسال نشده یا نامعتبر |
| `403` | دسترسی ندارید / حساب مسدود شده |
| `404` | مسیر یا رکورد پیدا نشد |
| `409` | اطلاعات تکراری |
| `422` | اعتبارسنجی ناموفق |
| `500` | خطای سرور (جزئیات فقط در لاگ سرور) |

---

## 🗄️ مدل‌های داده

```
User ──< CourseUser >── Course >── Category
                          │
                          ├──< Session
                          └──< Comment ──< Comment (پاسخ‌ها با mainCommentID)
```

| مدل | فیلدهای اصلی |
| --- | --- |
| **User** | `username`, `name`, `email` (یکتا), `password` (هش)، `phone`, `role` |
| **Category** | `title`, `href` |
| **Course** | `name`, `description`, `cover`, `support`, `href`, `price`, `discount`, `status`, `categoryID`, `creator` |
| **Session** | `title`, `time`, `free`, `video`, `course` |
| **CourseUser** | `user`, `course`, `price` — ثبت‌نام کاربر در دوره |
| **Comment** | `body`, `course`, `creator`, `score`, `isAccept`, `isAnswer`, `mainCommentID` |
| **BanPhone** | `phone` |
| **Contact** | `name`, `email`, `phone`, `body`, `answer` |
| **NewsLetter** | `email` |
| **Notification** | `message`, `admin`, `seen` |

---

## 🧪 تست API

برای تست می‌توانید از [Postman](https://www.postman.com/)، [Insomnia](https://insomnia.rest/) یا افزونه‌ی REST Client در VS Code استفاده کنید. ترتیب پیشنهادی:

1. ثبت‌نام اولین کاربر (ادمین می‌شود) و گرفتن توکن
2. ساخت یک دسته‌بندی
3. ساخت دوره با کاور
4. افزودن جلسه با ویدئو
5. ثبت‌نام کاربر دوم، ثبت‌نام در دوره و ثبت کامنت

---

## 🗺️ نقشه‌ی راه / کارهای باقی‌مانده

- [x] بستن دسترسی‌ها: حذف دوره فقط برای ادمین، حذف پیام تماس با احراز هویت، جلوگیری از تغییر `role` توسط خود کاربر
- [x] رفع باگ‌های شناخته‌شده (`return` جاافتاده بعد از پاسخ‌ها، `studentsCount`، بررسی ثبت‌نام کاربر در دوره)
- [x] میدل‌ور سراسری مدیریت خطا و مسیر 404
- [x] جلوگیری از ورود کاربران بن‌شده
- [x] خواندن قیمت دوره از دیتابیس هنگام ثبت‌نام (نه از body)
- [x] دسترسی به ویدئو فقط برای جلسات رایگان یا کاربران ثبت‌نام‌شده
- [ ] ایندکس یکتا برای `username`، `href` دوره و دسته‌بندی، ایمیل خبرنامه
- [ ] اعتبارسنجی ورودی‌های contact، newsletter و notification
- [ ] پیاده‌سازی پاسخ به پیام‌های تماس با `nodemailer`
- [ ] دیدن اعلان‌ها و علامت‌گذاری «خوانده شده»
- [ ] صفحه‌بندی (pagination) برای لیست‌ها
- [ ] نوشتن تست با Jest/Vitest و Supertest
- [ ] مستندسازی با Swagger / OpenAPI

---

## 📝 لایسنس

ISC
