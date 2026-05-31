# 🎉 Sajilo Events Nepal — Event Management System

Nepal's complete event management platform for discovering, creating and booking events across all 7 provinces. Built with Node.js, Express, and **MongoDB Atlas** — fully compatible with **Vercel**.

![Status](https://img.shields.io/badge/status-working-brightgreen) ![Node](https://img.shields.io/badge/node-%3E%3D14-blue) ![MongoDB](https://img.shields.io/badge/database-MongoDB-green) ![Vercel](https://img.shields.io/badge/deploy-Vercel-black) ![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

### 👤 User Panel (`/`)
- Browse events with **category filters**, district filter, search & sort
- **Featured events** section on homepage
- **Event detail page** — full info, venue, organizer contact, seat progress
- Book events with **ticket quantity** selection
- **Payment methods**: eSewa, Khalti, Cash at Venue (for paid events)
- **My Bookings dashboard** with ticket codes
- Nepal-themed UI with 🇳🇵 flag colors

### 🎭 Organizer Panel
- **Create & manage events** with full details
- Set venue, district, capacity, price in NPR
- **View registrations** per event with attendee info
- Edit/delete own events

### 🔐 Admin Panel (`/admin`)
- Dashboard with live stats (events, bookings, revenue, users)
- **Events by Category** bar chart
- **Feature / Publish / Unpublish / Delete** any event
- View all **bookings** with ticket codes
- Manage all **users** with role filter

---

## 🇳🇵 Nepal-Specific Features
- **20 districts** preloaded (Kathmandu, Pokhara, Chitwan, etc.)
- **7 provinces** of Nepal
- **12 event categories** (Cultural & Festival, Religious & Spiritual, NGO & Public, etc.)
- **Prices in NPR** — eSewa & Khalti payment options
- **8 real sample events** (Indra Jatra, Pokhara Marathon, Nepal Tech Summit, etc.)
- Nepali date formatting

---

## 🚀 Getting Started (Local)

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/sajilo-events.git
cd sajilo-events

# 2. Install
npm install

# 3. Configure
cp .env.example .env
# Add your MongoDB Atlas URI in .env

# 4. Run
npm start
```

Open:
- **Portal:** http://localhost:7000
- **Admin:** http://localhost:7000/admin

---

## ☁️ Deploy to Vercel (Step by Step)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import repo
3. Add these **Environment Variables** in Vercel dashboard:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/sajilo-events` |
| `JWT_SECRET` | Any long random string |

4. Click **Deploy** — done! ✅

> MongoDB Atlas free tier works perfectly. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)

---

## 🔑 Demo Accounts

| Role       | Email                       | Password  |
|------------|-----------------------------|-----------|
| Admin      | admin@sajilo.com.np         | admin123  |
| Organizer  | organizer@sajilo.com.np     | org123    |
| User       | Register freely             | —         |

---

## ⚙️ Environment Variables

| Variable       | Required | Description                   |
|----------------|----------|-------------------------------|
| `MONGODB_URI`  | ✅ Yes   | MongoDB Atlas connection URI  |
| `JWT_SECRET`   | ✅ Yes   | Secret for JWT signing        |
| `PORT`         | No       | Server port (default: 7000)   |

---

## 📡 API Reference

### Auth
| Method | Endpoint             | Description           |
|--------|----------------------|-----------------------|
| POST   | `/api/auth/register` | Register user         |
| POST   | `/api/auth/login`    | Login → JWT           |
| GET    | `/api/auth/me`       | Current user          |

### Events (Public)
| Method | Endpoint                  | Description                        |
|--------|---------------------------|------------------------------------|
| GET    | `/api/events`             | List events (filter/search/sort)   |
| GET    | `/api/events/:slug`       | Event detail (increments views)    |
| GET    | `/api/meta`               | Portal stats + categories          |
| GET    | `/api/categories-count`   | Categories with event counts       |

### Bookings (Auth required)
| Method | Endpoint           | Description           |
|--------|--------------------|-----------------------|
| POST   | `/api/bookings`    | Book an event         |
| GET    | `/api/my-bookings` | My bookings + tickets |

### Organizer (Auth — organizer/admin)
| Method | Endpoint                              | Description            |
|--------|---------------------------------------|------------------------|
| GET/POST | `/api/organizer/events`             | List / Create events   |
| PUT/DELETE | `/api/organizer/events/:id`       | Update / Delete event  |
| GET    | `/api/organizer/events/:id/bookings`  | Event registrations    |

### Admin (Admin JWT)
| Method | Endpoint                        | Description             |
|--------|---------------------------------|-------------------------|
| GET    | `/api/admin/stats`              | Dashboard stats         |
| GET    | `/api/admin/bookings`           | All bookings            |
| GET/DELETE | `/api/admin/users/:id`      | User management         |
| PUT    | `/api/admin/events/:id/feature` | Toggle featured         |
| PUT    | `/api/admin/events/:id/status`  | Change event status     |

---

## 🗂️ Project Structure

```
sajilo-events/
├── lib/
│   ├── db.js           # MongoDB connection (Vercel-optimized)
│   ├── models.js       # Mongoose models (User, Event, Booking)
│   └── auth.js         # JWT helpers
├── public/
│   ├── index.html      # Main portal SPA
│   └── admin/
│       └── index.html  # Admin dashboard SPA
├── server.js           # Express app + all API routes
├── vercel.json         # Vercel deployment config
├── .env.example
├── package.json
└── README.md
```

---

## 🛠️ Tech Stack

| Layer      | Tech                              |
|------------|-----------------------------------|
| Backend    | Node.js, Express                  |
| Database   | MongoDB Atlas + Mongoose          |
| Auth       | JWT, bcryptjs                     |
| Frontend   | Vanilla HTML/CSS/JS (2 SPAs)      |
| Deployment | Vercel (serverless-ready)         |

---

## 📄 License

MIT — Made with ❤️ for Nepal 🇳🇵
