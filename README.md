# Sustainabite 🍎

- **Team:** Off By One
- **Event:** InnovateX Hackathon 2025 (Finalist)
- **Theme:** SDG 2 (Zero Hunger) & SDG 12 (Responsible Consumption)

## 🚀 Project Overview
Sustainabite : Project for InnovateX Hackathon 2025: AI Powered Food Management & Sustainability Platform

## 🛠️ Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS + RetroUI
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** Custom Secure Session (Jose + Bcrypt)
- **Language:** TypeScript

---

## 📋 Prerequisites
Before you begin, ensure you have the following installed on your machine:
1.  **Node.js** (v18.17.0 or higher)
2.  **PostgreSQL** (v14 or higher) - Must be installed and running locally.
3.  **Git** (For cloning the repository)
4.  **Code Editor** (VS Code recommended)

---

## 💿 Setup Instructions

### 1. Clone & Install
Open your terminal and run:

```bash
git clone [https://github.com/prayangshuuu/sustainabite.git](https://github.com/prayangshuuu/sustainabite.git)
cd sustainabite
npm install
```
### 2. Database Configuration (Critical Step)
You must create the specific database user and grant permissions before the app can connect.

**A. Log into the default Postgres user:**
```bash
psql postgres
```

**B. Run these SQL commands exactly (Copy & Paste):**
```bash
CREATE DATABASE sustainabite_db;
CREATE USER sustainabite_user WITH ENCRYPTED PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE sustainabite_db TO sustainabite_user;
ALTER USER sustainabite_user CREATEDB;
\c sustainabite_db
GRANT ALL ON SCHEMA public TO sustainabite_user;
\q
```


### 3. Configure Environment
**Create a .env file in the root directory of the project and add this connection string (matching the credentials above):**
```
DATABASE_URL="postgresql://sustainabite_user:password123@localhost:5432/sustainabite_db?schema=public"
```

### 4. Database Migration & Client Generation
**Initialize the database tables and generate the Prisma client to prevent runtime errors.**

```bash
# 1. Create the database tables from the schema
npx prisma migrate dev --name init

# 2. Generate the Prisma Client (Fixes missing module errors)
npx prisma generate
```

### 5. Seed Data (Demo Users & Items)
**Populate the database with the required 15-20 food items, resources, and demo accounts.**

```bash 
npx prisma db seed
```
If successful, you will see a message: 

- 🌱 Starting Super Seed...
- 👤 Created Admin: admin@prayangshu.com
- 👤 Created User: user@prayangshu.com
- 🍎 Seeded 25 Food Items
- 📚 Seeded 20 Resources
- ✅ Super Seeding completed!
"
cl
### 6. Run the Application
**Start the development server:**
```bash 
npm run dev
```
Open http://localhost:3000 in your browser.

## 🔑 Demo Credentials
Use these accounts to test the Role-Based Access Control (RBAC):

| Role | Email | Password | Description |
|------|-------|----------|-------------|
| **Admin** | `admin@prayangshu.com` | `Pray@XL222` | Has access to Admin Dashboard. |
| **User** | `user@prayangshu.com` | `Pray@XL222` | Has access to Inventory & Profile. |

---

## 📂 Project Structure

- **/app/actions** - Server Actions (Backend Logic & Database Calls)
- **/app/dashboard** - User Inventory, Stats, and Consumption Logging
- **/app/profile** - User Settings (Budget, Diet, Location)
- **/app/resources** - Sustainability Tips & Filtering
- **/app/upload** - Image Scanning Interface
- **/components/retroui** - Custom Neo-Brutalist UI Components
- **/prisma/schema.prisma** - Database Models (User, Inventory, Logs)
- **/prisma/seed.ts** - Data Seeding Script

## ✅ Part 1 Features Completed
- [x] **User Authentication** (Secure Register/Login with Middleware)
- [x] **Role-Based Access** (Admin vs User Dashboards)
- [x] **Inventory Management** (Add Items, View List, Expiry Dates)
- [x] **Consumption Logging** (Track eaten food, Update Inventory)
- [x] **Resource Library** (Sustainability Tips with Category Filters)
- [x] **Profile Management** (Edit Budget, Dietary Preferences, Household Size)
- [x] **Image Upload** (File interface with History tracking - *Simulated for Part 1*)


## Built with ❤️ by Team Off By One