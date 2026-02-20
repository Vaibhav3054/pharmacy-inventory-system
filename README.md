# 🏥 MediStore — Medical Shop Inventory Management System

A full-stack inventory management system for medical shops with sales, billing, and real-time stock tracking.

## Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js (MVC)
- **Database**: MongoDB (Mongoose)
- **HTTP Client**: Axios

---

## 📁 Project Structure

```
medical-shop/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── medicineController.js
│   │   ├── salesController.js
│   │   └── dashboardController.js
│   ├── models/
│   │   ├── Medicine.js
│   │   └── Sale.js
│   ├── routes/
│   │   ├── medicineRoutes.js
│   │   ├── salesRoutes.js
│   │   └── dashboardRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── index.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Medicines.jsx
│   │   │   └── Sales.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally on port 27017, OR use MongoDB Atlas)
- npm or yarn

### 1. Clone / Extract the project

### 2. Backend Setup

```bash
cd medical-shop/backend
npm install
```

Edit `.env` if needed:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medical_shop
NODE_ENV=development
```

> For MongoDB Atlas, replace MONGODB_URI with your Atlas connection string.

Start backend:
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Backend will run at: **http://localhost:5000**

### 3. Frontend Setup

```bash
cd medical-shop/frontend
npm install
npm run dev
```

Frontend will run at: **http://localhost:3000**

---

## 📡 REST API Endpoints

### Medicines
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/medicines | Get all medicines (supports ?search=&category=) |
| GET | /api/medicines/:id | Get single medicine |
| POST | /api/medicines | Add new medicine |
| PUT | /api/medicines/:id | Update medicine |
| DELETE | /api/medicines/:id | Delete medicine |

### Sales
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/sales | Get all sales |
| GET | /api/sales/:id | Get single sale |
| POST | /api/sales | Create new sale |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard | Get dashboard statistics |

---

## ✨ Features

### Dashboard
- Total medicines count
- Low stock count (< 10 units)
- Expired medicines count
- Today's sales revenue and count
- Live alerts for low stock and expiring medicines

### Medicine Management
- Add, edit, delete medicines
- Search by name, filter by category
- Visual alerts: red for low stock/expired, yellow for expiring soon

### Sales System
- Browse and search medicines
- Add to cart with quantity control
- Auto stock validation
- Atomic transactions (stock deducted only on successful sale)

### Billing
- Auto-generated bill numbers
- Clean A4-formatted invoice
- Print functionality via browser print dialog
- Shows shop details, date/time, bill number, item list, total

---

## 🔧 Environment Variables

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medical_shop
NODE_ENV=development
```

---

## ⚡ Quick Start Commands

```bash
# Terminal 1 - Backend
cd medical-shop/backend && npm install && npm run dev

# Terminal 2 - Frontend  
cd medical-shop/frontend && npm install && npm run dev
```

Then open **http://localhost:3000** in your browser.
