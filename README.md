# 🚛 CRUSSAN FLEET MANAGER

Apne 12-tire / 10-tire trucks ka pura digital system.
React + Node.js + Express + MongoDB + Tailwind CSS

---

## ✅ FEATURES

- **Dashboard** — Fleet stats, monthly earnings chart, recent trips
- **My Trucks** — Add/edit/delete trucks, driver info, status (Running/Idle/Maintenance)
- **Trips & Challans** — Trip add karo, challan photo upload karo, auto earning calculate
- **Reports** — Monthly bar chart, trip count line chart, truck-wise pie chart, table
- **Sell Truck** — Truck listing add karo with price, year, km details

---

## ⚡ QUICK SETUP

### Step 1: Prerequisites Install Karo
```
Node.js:   https://nodejs.org  (LTS version download karo)
MongoDB:   https://www.mongodb.com/try/download/community
```

### Step 2: Backend Setup
```bash
cd backend
cp .env.example .env        # .env file banao
npm install                 # packages install karo
npm run dev                 # server start karo
```

Server chalega: http://localhost:5000

### Step 3: Frontend Setup
```bash
cd frontend
npm install                 # packages install karo
npm start                   # React app start karo
```

App chalega: http://localhost:3000

### Step 4: MongoDB Start Karo (ek aur terminal mein)
```bash
mongod
```

---

## 🔧 .env CONFIGURATION (backend/.env)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/crussan-fleet
JWT_SECRET=apna_secret_key_yahan_daalo
```

Optional (Cloudinary for cloud image storage):
```
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```
> Without Cloudinary, images local `backend/uploads/` folder mein save hongi.

---

## 📁 PROJECT STRUCTURE

```
crussan/
├── backend/
│   ├── server.js           # Main server file
│   ├── package.json
│   ├── .env.example
│   ├── models/
│   │   ├── Truck.js        # Truck schema
│   │   └── Trip.js         # Trip schema (auto-calculates earning)
│   ├── routes/
│   │   ├── trucks.js       # CRUD for trucks
│   │   ├── trips.js        # CRUD for trips + image upload
│   │   └── dashboard.js    # Stats aggregation
│   ├── middleware/
│   │   └── upload.js       # Multer file upload config
│   └── uploads/            # Challan images stored here
│
└── frontend/
    ├── public/index.html
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.js           # Router + Layout
        ├── index.css        # Tailwind + custom styles
        ├── utils/
        │   └── api.js       # All API calls (axios)
        ├── components/
        │   └── Sidebar.js   # Navigation sidebar
        └── pages/
            ├── Dashboard.js # Stats + charts
            ├── Trucks.js    # Truck management
            ├── Trips.js     # Trip + challan management
            ├── Reports.js   # Annual reports + charts
            └── TruckSale.js # Truck sale listings
```

---

## 🌐 API ENDPOINTS

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard/stats | Dashboard stats |
| GET | /api/trucks | All trucks |
| POST | /api/trucks | Add truck |
| PUT | /api/trucks/:id | Update truck |
| DELETE | /api/trucks/:id | Delete truck |
| GET | /api/trucks/sale/listings | For-sale trucks |
| GET | /api/trips | All trips |
| POST | /api/trips | Add trip (+ image upload) |
| PUT | /api/trips/:id | Update trip |
| DELETE | /api/trips/:id | Delete trip |
| GET | /api/trips/report/monthly | Monthly report |

---

## 📱 TECHNOLOGIES

| Layer | Tech |
|-------|------|
| Frontend | React 18, React Router v6, Tailwind CSS |
| Charts | Recharts |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| File Upload | Multer |
| HTTP Client | Axios |
| Toast Notifications | React Hot Toast |

---

## 🚀 PRODUCTION DEPLOY (Free)

- **Frontend:** Deploy to [Vercel](https://vercel.com) — `cd frontend && vercel`
- **Backend:** Deploy to [Railway](https://railway.app) — MongoDB Atlas ke saath
- **Database:** [MongoDB Atlas](https://www.mongodb.com/atlas) — Free 512MB cluster

---

## 💡 FUTURE FEATURES IDEAS

- [ ] PDF challan report download
- [ ] Login/Auth system (JWT)
- [ ] Driver app (React Native)
- [ ] WhatsApp alerts for trips
- [ ] Fuel expense tracking
- [ ] Maintenance log per truck

---

Made with ❤️ for Crussan Transport
