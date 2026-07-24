# 🖥️ Cyber Cafe Management System — Full Stack Web Application

A modern, production-ready full-stack web application converted from a legacy Java Swing desktop application. Built with **React.js + Ant Design** for the frontend and **Spring Boot + Spring Security (JWT) + MySQL** for the backend.

---

## 📋 Table of Contents
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Default Credentials](#default-credentials)
- [API Documentation](#api-documentation)

---

## 🛠️ Tech Stack

| Layer       | Technology                                         |
|-------------|---------------------------------------------------|
| Frontend    | React.js 18, Ant Design 5, Axios, React Router DOM |
| Backend     | Spring Boot 3.2.5, Spring Security (JWT), JPA      |
| Database    | MySQL 8.x                                         |
| Build Tools | Vite (frontend), Maven (backend)                   |
| Auth        | JWT Bearer Token Authentication                   |

---

## ✨ Features

### 👤 Admin Module
- 📊 **Dashboard** — Live statistics: total customers, computers, active sessions, today's revenue. Revenue/booking bar charts.
- 👥 **Customer Management** — Full CRUD: Add, Edit, Delete, Search customers. Supports Regular/Irregular/None member types.
- 💻 **Computer Management** — Add/Edit/Delete/Update computer terminals. Status tracking: Available / Occupied / Maintenance.
- 📅 **Booking Management** — View all bookings, start sessions (marks computer as Occupied), end sessions (auto-calculates session charges), cancel bookings.
- 🧾 **Billing Management** — Generate invoices with session fee, printout charges, scanning charges, and extras. Printable receipt drawer.
- ⚙️ **Service Management** — Configure pricing rules: computer rental rate (₹/hr), printing rate (₹/page), scanning rate (₹/scan).
- 👮 **User Management** — Create/Manage system user accounts (Admin/Customer roles).
- 📈 **Reports** — Revenue reports, billing audit logs with charts.

### 🙋 Customer Module
- 🖥️ **Dashboard** — Book a computer session, view current booking status.
- 📋 **My Bookings** — View personal booking history.
- 💰 **My Bills** — View personal invoices and bill details.
- 🧑 **Profile** — Update personal info (name, email, mobile, address, date of birth).

### 🔒 Authentication
- JWT-based secure login.
- Role-based access control (ADMIN / CUSTOMER).
- Registration page with field validation.
- Auto-redirect based on role after login.

---

## 📁 Project Structure

```
cyber_cafe_fullstack/
├── backend/                    # Spring Boot Application
│   ├── src/main/java/com/cybercafe/
│   │   ├── config/             # DataInitializer
│   │   ├── controller/         # REST Controllers (Auth, User, Computer, Booking, Bill, Service, Report)
│   │   ├── dto/                # Request/Response DTOs
│   │   ├── entity/             # JPA Entities (User, Computer, Booking, Bill, ServicePrice)
│   │   ├── exception/          # GlobalExceptionHandler
│   │   ├── repository/         # Spring Data JPA Repositories
│   │   └── security/           # JWT Security (UserDetailsImpl, JwtUtils, AuthTokenFilter, SecurityConfig)
│   └── src/main/resources/
│       └── application.properties
│
├── frontend/                   # React.js Application
│   ├── src/
│   │   ├── api/                # Axios config with JWT interceptor
│   │   ├── context/            # AuthContext (global auth state + dark mode)
│   │   ├── components/         # Navbar, Sidebar
│   │   └── pages/              # All page components
│   └── package.json
│
└── database/
    └── schema.sql              # Database schema reference
```

---

## ✅ Prerequisites

Ensure the following are installed on your system:

| Tool        | Version Required |
|-------------|-----------------|
| Java JDK    | 21+             |
| Maven       | 3.8+            |
| Node.js     | 18+             |
| npm         | 9+              |
| MySQL Server| 8.x             |

---

## 🗄️ Database Setup

1. Log into MySQL:
   ```bash
   mysql -u root -p
   ```

2. Create the database:
   ```sql
   CREATE DATABASE IF NOT EXISTS cyber_cafe_management;
   ```

3. The application uses **Spring Hibernate DDL auto** (`update`) — tables are automatically created on first run.

4. *(Optional)* Run `database/schema.sql` to inspect or manually create the schema.

---

## 🚀 Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Update `src/main/resources/application.properties` if needed:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/cyber_cafe_management
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```

3. Build the project:
   ```bash
   mvn clean install -DskipTests
   ```

4. Run the application:
   ```bash
   mvn spring-boot:run
   ```

   Backend starts at: **http://localhost:8080**

---

## 🌐 Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

   Frontend starts at: **http://localhost:5173**

   > The Vite proxy is configured to forward `/api` requests to `http://localhost:8080`.

4. *(Optional)* Build for production:
   ```bash
   npm run build
   ```

---

## 🔑 Default Credentials

| Role     | Username   | Password        |
|----------|-----------|-----------------|
| Admin    | `admin`   | `adminpassword` |
| Customer | `john_doe`| `customerpassword` |

> ⚠️ **Change these credentials immediately in production!**

---

## 📖 API Documentation

Swagger UI is available when the backend is running:

```
http://localhost:8080/swagger-ui/index.html
```

### Key Endpoints

| Method | Endpoint                         | Access       | Description                    |
|--------|----------------------------------|--------------|--------------------------------|
| POST   | `/api/auth/signin`               | Public       | Login (returns JWT token)      |
| POST   | `/api/auth/signup`               | Public       | Register new customer          |
| GET    | `/api/users`                     | ADMIN        | Get all users                  |
| CRUD   | `/api/computers`                 | ADMIN        | Computer management            |
| CRUD   | `/api/bookings`                  | ADMIN/USER   | Booking management             |
| POST   | `/api/bookings/{id}/start`       | ADMIN        | Start a computer session       |
| POST   | `/api/bookings/{id}/end`         | ADMIN        | End session & calculate cost   |
| CRUD   | `/api/bills`                     | ADMIN/USER   | Billing management             |
| GET    | `/api/services`                  | ALL          | Get service pricing            |
| GET    | `/api/reports/summary`           | ADMIN        | Get revenue summary report     |

---

## 💡 Business Rules

- **Computer Rental**: ₹20/hour (configurable via Service Management)
- **Printing**: ₹5/page (configurable)
- **Scanning**: ₹5/scan (configurable)
- **Minutes Surcharge Logic**:
  - ≥ 45 minutes → +₹15
  - ≥ 30 minutes → +₹10
  - ≥ 15 minutes → +₹5

---

## 👨‍💻 Converted From

Original project: **Cyber Cafe Management System** (Java Swing Desktop Application)
- `login1.java` → Authentication Module
- `mainframe.java` → Admin Dashboard + Navigation
- `member.java` → Customer Management
- `addtime.java` → Booking Management
- `balance.java` → Balance & Billing
- `bill.java` → Invoice Generation

---

*Built with ❤️ using React.js, Spring Boot, and MySQL*
