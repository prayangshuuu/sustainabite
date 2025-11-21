# DigitalOcean Deployment - Database Seeding Guide

## ⚠️ **CRITICAL: Seed Database After Deployment**

After deploying to DigitalOcean, you **MUST** seed the database to create initial users and data. Without seeding, login will fail because no users exist.

---

## 🔧 **Method 1: Using DigitalOcean Console (Recommended)**

### Step 1: Access Your App's Console
1. Go to your DigitalOcean App Platform dashboard
2. Select your app
3. Click on **"Console"** tab (or use the terminal/SSH option)

### Step 2: Run Database Migrations
```bash
npx prisma migrate deploy
```

### Step 3: Seed the Database
```bash
npm run prisma:seed
```

**Expected Output:**
```
🌱 Starting Super Seed...
👤 Created Admin: admin@prayangshu.com
👤 Created User: user@prayangshu.com
🍎 Seeded 25 Food Items
📚 Seeded 20 Resources
✅ Super Seeding completed!
```

---

## 🔧 **Method 2: Using DigitalOcean Run Command**

### Option A: One-time Run Command
1. In DigitalOcean App Platform, go to your app
2. Navigate to **Settings** → **Run Commands**
3. Add a new run command:
   ```bash
   npm run prisma:seed
   ```
4. Execute it manually

### Option B: Post-Deploy Script
Add this to your `package.json` scripts:
```json
"postdeploy": "prisma migrate deploy && npm run prisma:seed"
```

---

## 🔧 **Method 3: Using DigitalOcean Database Console**

If you have direct database access:

1. Connect to your PostgreSQL database
2. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```
3. Run seed:
   ```bash
   npm run prisma:seed
   ```

---

## 📋 **Demo Credentials (After Seeding)**

Once seeded, you can login with:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@prayangshu.com` | `Pray@XL222` |
| **User** | `user@prayangshu.com` | `Pray@XL222` |

---

## 🐛 **Troubleshooting Login Errors**

### Error: "Something Went Wrong"
**Cause:** Database not seeded or connection issues

**Solution:**
1. Verify database connection in DigitalOcean
2. Check `DATABASE_URL` environment variable is set correctly
3. Run migrations: `npx prisma migrate deploy`
4. Run seed: `npm run prisma:seed`
5. Verify users exist: Check database or try registering a new user

### Error: "Invalid email or password"
**Cause:** Database seeded but wrong credentials

**Solution:**
- Use the exact credentials from seed file:
  - Email: `admin@prayangshu.com` or `user@prayangshu.com`
  - Password: `Pray@XL222`

### Error: Database Connection Failed
**Cause:** Missing or incorrect `DATABASE_URL`

**Solution:**
1. In DigitalOcean App Platform → Settings → Environment Variables
2. Ensure `DATABASE_URL` is set correctly
3. Format: `postgresql://user:password@host:port/database?schema=public`
4. Restart the app after adding/changing environment variables

---

## ✅ **Verification Steps**

After seeding, verify everything works:

1. **Check Database:**
   ```bash
   npx prisma studio
   ```
   (Or use DigitalOcean database console)

2. **Test Login:**
   - Go to your app URL
   - Navigate to `/login`
   - Try logging in with demo credentials

3. **Check Dashboard:**
   - After login, you should see:
     - Inventory stats
     - Recent logs
     - Recommended resources
     - Food items available

---

## 🔄 **Re-seeding (If Needed)**

If you need to reset and re-seed:

```bash
# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Or manually:
npx prisma migrate deploy
npm run prisma:seed
```

---

## 📝 **Quick Checklist**

- [ ] Database migrations run (`prisma migrate deploy`)
- [ ] Database seeded (`npm run prisma:seed`)
- [ ] `DATABASE_URL` environment variable set
- [ ] App restarted after environment changes
- [ ] Can login with demo credentials
- [ ] Dashboard loads with data

---

## 🆘 **Still Having Issues?**

1. Check DigitalOcean app logs for errors
2. Verify Prisma client is generated: `npx prisma generate`
3. Ensure all environment variables are set
4. Check database connection string format
5. Verify database is accessible from your app

