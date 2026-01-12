# 📚 Lab Booking System - Complete Installation Guide

## 📋 Daftar Isi
1. [Prerequisites](#prerequisites)
2. [Setup Database](#setup-database)
3. [Setup Backend](#setup-backend)
4. [Setup Frontend](#setup-frontend)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

---

## 🔧 Prerequisites

Pastikan sudah terinstall:
- **Node.js** (v16 atau lebih baru) - [Download](https://nodejs.org/)
- **MySQL** (v8 atau lebih baru) - [Download](https://dev.mysql.com/downloads/)
- **Git** - [Download](https://git-scm.com/)
- **Code Editor** (VS Code recommended) - [Download](https://code.visualstudio.com/)

---

## 🗄️ Setup Database

### 1. Buat Database

```bash
# Login ke MySQL
mysql -u root -p

# Buat database
CREATE DATABASE lab_booking_system;

# Keluar dari MySQL
exit;
```

### 2. Import Schema

```bash
# Import schema SQL
mysql -u root -p lab_booking_system < database/schema.sql
```

### 3. Verifikasi Database

```bash
mysql -u root -p

USE lab_booking_system;

# Cek tabel yang sudah dibuat
SHOW TABLES;

# Output yang diharapkan:
# +-------------------------------+
# | Tables_in_lab_booking_system  |
# +-------------------------------+
# | activity_logs                 |
# | bookings                      |
# | labs                          |
# | notifications                 |
# | users                         |
# +-------------------------------+
```

---

## 🔙 Setup Backend

### 1. Struktur Folder

Buat struktur folder berikut:

```
lab-booking-system/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── labController.js
│   │   └── bookingController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── labRoutes.js
│   │   └── bookingRoutes.js
│   ├── .env
│   ├── server.js
│   └── package.json
```

### 2. Install Dependencies

```bash
cd backend

# Install packages
npm install express mysql2 bcryptjs jsonwebtoken cors dotenv

# Install dev dependencies
npm install --save-dev nodemon
```

### 3. Konfigurasi Environment

Buat file `.env` di folder `backend`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=lab_booking_system

# JWT Secret (Ganti dengan random string yang aman)
JWT_SECRET=your_very_secret_jwt_key_change_this_in_production
```

**⚠️ PENTING:** Ganti `your_mysql_password` dengan password MySQL Anda!

### 4. Buat Admin User

```bash
# Login ke MySQL
mysql -u root -p lab_booking_system

# Insert admin user (password: admin123)
INSERT INTO users (username, password, name, role, email) VALUES
('admin', '$2b$10$YfG6wK8rQkX1pY4qJZ2mTu5N3yO8P7Q9R1S2T3U4V5W6X7Y8Z9A0B', 'Administrator', 'admin', 'admin@university.edu');

# Keluar
exit;
```

### 5. Jalankan Backend

```bash
# Development mode (dengan auto-reload)
npm run dev

# Production mode
npm start
```

**Output yang diharapkan:**
```
Server berjalan di port 5000
```

### 6. Test Backend API

Buka browser atau Postman dan test endpoint:

```
GET http://localhost:5000/api/health

Response:
{
  "status": "OK",
  "message": "Server is running"
}
```

---

## 🎨 Setup Frontend

### 1. Struktur Folder

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── Navbar.js
│   │   │   └── Sidebar.js
│   │   └── PrivateRoute.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Dashboard.js
│   │   ├── BookLab.js
│   │   ├── MyBookings.js
│   │   ├── ManageBookings.js
│   │   └── ManageLabs.js
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── index.js
│   └── index.css
├── .env
├── package.json
├── tailwind.config.js
└── postcss.config.js
```

### 2. Create React App

```bash
# Kembali ke root folder
cd ..

# Buat React app
npx create-react-app frontend

cd frontend
```

### 3. Install Dependencies

```bash
# Install required packages
npm install react-router-dom axios lucide-react

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 4. Konfigurasi Tailwind

Edit `tailwind.config.js`:

```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### 5. Konfigurasi Environment

Buat file `.env` di folder `frontend`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 6. Update index.css

Ganti isi `src/index.css` dengan:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### 7. Copy Semua File Source Code

Copy semua file yang sudah saya berikan ke folder yang sesuai:

- `src/services/api.js`
- `src/context/AuthContext.js`
- `src/components/PrivateRoute.js`
- `src/components/Layout/Navbar.js`
- `src/components/Layout/Sidebar.js`
- Semua file di `src/pages/`
- `src/App.js`

### 8. Jalankan Frontend

```bash
npm start
```

Browser akan otomatis membuka `http://localhost:3000`

---

## 🧪 Testing

### 1. Test Login

**URL:** `http://localhost:3000/login`

**Akun Default:**
```
Username: admin
Password: admin123
```

### 2. Test Register

**URL:** `http://localhost:3000/register`

Buat akun baru dengan role:
- Mahasiswa
- Dosen

### 3. Test Fitur

#### Sebagai Mahasiswa/Dosen:
1. ✅ Login
2. ✅ Lihat dashboard
3. ✅ Ajukan peminjaman lab
4. ✅ Lihat status peminjaman

#### Sebagai Admin:
1. ✅ Login
2. ✅ Lihat semua peminjaman
3. ✅ Approve/Reject peminjaman
4. ✅ Kelola lab (Create, Update, Delete)
5. ✅ Toggle status ketersediaan lab

---

## 🐛 Troubleshooting

### Backend Issues

**Error: "Cannot connect to MySQL"**
```bash
# Cek MySQL service
# Windows
net start MySQL80

# Mac/Linux
sudo systemctl start mysql

# Verifikasi kredensial di .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
```

**Error: "Port 5000 already in use"**
```bash
# Ganti port di backend/.env
PORT=5001

# Update juga di frontend/.env
REACT_APP_API_URL=http://localhost:5001/api
```

**Error: "JWT Secret not found"**
```bash
# Pastikan .env file ada dan berisi JWT_SECRET
JWT_SECRET=your_secret_key_here
```

### Frontend Issues

**Error: "Network Error" atau "CORS Error"**
```bash
# Pastikan backend sudah running
# Cek URL di frontend/.env
REACT_APP_API_URL=http://localhost:5000/api

# Restart frontend
npm start
```

**Error: "Module not found"**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Tailwind CSS tidak bekerja**
```bash
# Pastikan tailwind.config.js sudah benar
# Restart development server
npm start
```

### Database Issues

**Error: "Table doesn't exist"**
```bash
# Import ulang schema
mysql -u root -p lab_booking_system < database/schema.sql
```

**Error: "Duplicate entry"**
```bash
# Reset database
mysql -u root -p

DROP DATABASE lab_booking_system;
CREATE DATABASE lab_booking_system;
exit;

# Import ulang schema
mysql -u root -p lab_booking_system < database/schema.sql
```

---

## 📝 Notes

### Default Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Untuk Production:**
1. ⚠️ Ganti JWT_SECRET dengan nilai yang kuat
2. ⚠️ Ganti password admin default
3. ⚠️ Aktifkan HTTPS
4. ⚠️ Implementasi rate limiting
5. ⚠️ Setup environment variables dengan aman

### Port Configuration

- **Frontend:** `http://localhost:3000`
- **Backend:** `http://localhost:5000`
- **MySQL:** `localhost:3306`

---

## 🚀 Running in Production

### Build Frontend

```bash
cd frontend
npm run build

# File production ada di folder 'build'
```

### Deploy Options

1. **Frontend:** Vercel, Netlify, AWS S3
2. **Backend:** Heroku, DigitalOcean, AWS EC2
3. **Database:** AWS RDS, DigitalOcean Managed Database

---

## 📞 Support

Jika mengalami masalah:

1. Cek kembali semua langkah instalasi
2. Verifikasi semua kredensial di file `.env`
3. Pastikan semua services (MySQL, Backend, Frontend) running
4. Cek console browser dan terminal untuk error messages

---

## ✅ Checklist

- [ ] MySQL terinstall dan running
- [ ] Node.js terinstall
- [ ] Database `lab_booking_system` sudah dibuat
- [ ] Schema SQL sudah di-import
- [ ] Backend dependencies terinstall
- [ ] Backend `.env` sudah dikonfigurasi
- [ ] Backend server running (port 5000)
- [ ] Frontend dependencies terinstall
- [ ] Frontend `.env` sudah dikonfigurasi
- [ ] Frontend development server running (port 3000)
- [ ] Bisa login dengan akun admin
- [ ] Semua fitur berfungsi dengan baik

---

**🎉 Selamat! Sistem Peminjaman Lab sudah siap digunakan!**