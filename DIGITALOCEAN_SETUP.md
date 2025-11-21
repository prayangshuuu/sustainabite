# DigitalOcean Setup Guide

## 🔧 **Step 1: Set DATABASE_URL Environment Variable** ⚠️ **CRITICAL**

### In DigitalOcean App Platform:

1. Go to your App → **Settings** → **Environment Variables**
2. **Add** the `DATABASE_URL` variable (if it doesn't exist):
   - **Key**: `DATABASE_URL`
   - **Value**: Your PostgreSQL connection string
   - **Scope**: Runtime (or Both)
   - Format: `postgresql://username:password@host:port/database?schema=public`

### Example DATABASE_URL:
```
postgresql://doadmin:your_password@db-postgresql-nyc1-12345.db.ondigitalocean.com:25060/defaultdb?sslmode=require
```

**Important**: 
- Replace `your_password` with your actual database password
- Replace the host/port with your DigitalOcean database details
- The URL **must** start with `postgresql://` or `postgres://`
- **Restart your app** after setting this variable

### How to Find Your Database Connection String:

1. Go to DigitalOcean → **Databases** → Select your database
2. Click **"Connection Details"** or **"Connection String"**
3. Copy the connection string
4. Make sure it starts with `postgresql://`
5. If it shows `postgres://`, change it to `postgresql://`

---

## 🌱 **Step 2: Seed the Database**

After setting `DATABASE_URL`, run these commands in the DigitalOcean console:

```bash
# 1. Deploy migrations
npx prisma migrate deploy

# 2. Seed the database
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

## 🔍 **Troubleshooting**

### Error: "the URL must start with the protocol `postgresql://`"

**Solution**: 
- Check that `DATABASE_URL` is set correctly in DigitalOcean
- Ensure it starts with `postgresql://` (not `postgres://` or anything else)
- Restart your app after setting the environment variable

### Error: "SyntaxError: Expected property name"

**Solution**: 
- This should be fixed in the latest commit
- If you still see it, try running:
  ```bash
  npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
  ```

### Error: "Database connection failed"

**Solution**:
1. Verify database is running in DigitalOcean
2. Check firewall rules allow connections from your app
3. Verify credentials in `DATABASE_URL`
4. Test connection: `npx prisma db pull` (should connect successfully)

---

## ✅ **Verification**

After seeding, verify everything works:

1. **Check if users exist:**
   ```bash
   npm run db:check
   ```

2. **Try logging in:**
   - Email: `admin@prayangshu.com`
   - Password: `Pray@XL222`

3. **Check dashboard loads** with data

---

## 📝 **Quick Checklist**

- [ ] `DATABASE_URL` environment variable set in DigitalOcean
- [ ] `DATABASE_URL` starts with `postgresql://`
- [ ] App restarted after setting environment variable
- [ ] Migrations deployed: `npx prisma migrate deploy`
- [ ] Database seeded: `npm run prisma:seed`
- [ ] Can login with demo credentials
- [ ] Dashboard shows data

