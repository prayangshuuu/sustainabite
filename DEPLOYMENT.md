# DigitalOcean Deployment Guide

## Environment Variables

Set the following environment variables in your DigitalOcean App Platform:

### Required Variables

1. **DATABASE_URL**
   - In DigitalOcean, reference your managed database:
   - `DATABASE_URL=${dev-db-692301.DATABASE_URL}`
   - Or use the full connection string from your database settings

2. **JWT_SECRET**
   - Generate a secure random string for JWT token signing
   - Example: `openssl rand -base64 32`

3. **GEMINI_API_KEY**
   - Your Google Gemini API key for recipe generation
   - Get it from: https://makersuite.google.com/app/apikey

4. **NODE_ENV**
   - Set to `production` for production deployments

## Deployment Steps

1. **Connect Repository**
   - Connect your GitHub/GitLab repository to DigitalOcean App Platform

2. **Configure Build Settings**
   
   **Build Command:**
   ```
   npm run build
   ```
   This automatically runs `prisma generate && next build`
   
   **Run Command:**
   ```
   npm start
   ```
   
   **Node Version:** 20.x or later
   
   **Install Command:** (optional, defaults to `npm install`)
   ```
   npm install
   ```

3. **Set Environment Variables**
   - Add all required environment variables in the App Settings
   - Reference the managed database using: `${dev-db-692301.DATABASE_URL}`

4. **Database Setup**
   - The `npm run build` command automatically generates Prisma Client
   - Run migrations as a separate step (see Post-Deployment)

5. **Deploy**
   - Push to your main branch to trigger automatic deployment
   - Or manually deploy from the DigitalOcean dashboard

## Post-Deployment

1. Run database migrations (required):
   ```bash
   npm run prisma:migrate
   ```
   Or use the setup script:
   ```bash
   npm run db:setup
   ```

2. (Optional) Seed the database:
   ```bash
   npm run prisma:seed
   ```

## Available Scripts

- `npm install` - Automatically runs `prisma generate` after install (via postinstall)
- `npm run build` - Generates Prisma Client and builds Next.js app
- `npm run dev` - Generates Prisma Client and starts dev server
- `npm run prisma:migrate` - Deploys database migrations (production)
- `npm run prisma:migrate:dev` - Creates and applies migrations (development)
- `npm run db:setup` - Generates client and runs migrations
- `npm run prisma:studio` - Opens Prisma Studio for database management

## Notes

- Make sure your database allows connections from DigitalOcean IPs
- Check firewall rules if connection issues occur
- Monitor logs in DigitalOcean dashboard for any errors

