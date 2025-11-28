# Deployment Guide - CodeCollab Room Editor

## Prerequisites

Before deploying, ensure you have:
1. **GitHub account** - For version control and CI/CD integration
2. **PostgreSQL database** (Neon recommended - free serverless tier)
3. **OpenAI API key** (optional but recommended for AI features)
4. **Node.js 18+** (if deploying to traditional VPS)

---

## Quick Start - Recommended Platforms

### 🟢 **Option 1: Railway (Recommended)**

Railway is ideal for this project - handles Node.js, PostgreSQL, and environment variables seamlessly.

#### Steps:
1. **Sign up** at [railway.app](https://railway.app)
2. **Connect GitHub** - Click "New Project" → "GitHub Repo"
3. **Add PostgreSQL** - Click "+" → Select PostgreSQL
4. **Configure Environment:**
   - Go to Variables tab
   - Add `DATABASE_URL` (auto-populated after PostgreSQL setup)
   - Add `OPENAI_API_KEY` (optional)
   - Add `NODE_ENV=production`

5. **Deploy Service:**
   - Click "Deploy" on the Node.js service
   - Railway auto-detects `package.json` and runs `npm run build` then `npm start`

#### Key Railway Settings:
- **Build Command:** Auto-detected from package.json
- **Start Command:** Auto-detected from package.json  
- **Port:** Railway auto-assigns; your app listens on `process.env.PORT || 3000`

📝 **Note:** Add to your server/index.ts:
```typescript
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  log(`Server running on port ${PORT}`);
});
```

---

### 🟣 **Option 2: Render**

Alternative to Railway with similar features.

#### Steps:
1. **Sign up** at [render.com](https://render.com)
2. **Create Web Service** → Connect GitHub repo
3. **Configure:**
   - Environment: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Add environment variables (DATABASE_URL, OPENAI_API_KEY)

4. **Add PostgreSQL** (Render Postgres) from dashboard
5. **Deploy**

---

### 🔵 **Option 3: Replit (Easiest for Dev)**

Your project already includes Replit configuration.

#### Steps:
1. Push code to GitHub
2. Go to [replit.com](https://replit.com)
3. Click "Create Replit" → "Import from GitHub"
4. Select your repository
5. Set environment variables in Replit Secrets
6. Click "Run"

---

### 🟠 **Option 4: DigitalOcean App Platform**

Full control with reasonable pricing.

#### Steps:
1. Sign up at [digitalocean.com](https://www.digitalocean.com/products/app-platform)
2. Create new App → Connect GitHub
3. Configure:
   - **Service:** Node.js
   - **Build:** `npm install && npm run build`
   - **Run:** `npm start`
   - **Environment Variables:** Add DATABASE_URL, OPENAI_API_KEY
   - **Database:** Add Managed Database (PostgreSQL)

4. Deploy

---

## Step-by-Step Setup for Any Platform

### 1. **Prepare Your Code**

Ensure these files exist and are properly configured:

```bash
# These should already exist:
- package.json (with build & start scripts)
- server/index.ts (Express server)
- vite.config.ts (Frontend build)
- drizzle.config.ts (Database configuration)
- shared/schema.ts (Database schema)
```

### 2. **Set Up PostgreSQL Database**

**Recommended: Use Neon (Free tier)**

1. Go to [neon.tech](https://neon.tech)
2. Sign up with GitHub
3. Create a project
4. Get connection string (looks like): 
   ```
   postgresql://user:password@host/database
   ```
5. Save this as `DATABASE_URL` environment variable

**Alternative: Use Platform's Native PostgreSQL**
- Railway: Auto-setup after adding PostgreSQL
- Render: Managed PostgreSQL available
- DigitalOcean: Managed Database option

### 3. **Get OpenAI API Key (Optional)**

1. Go to [platform.openai.com](https://platform.openai.com/api/keys)
2. Create new API key
3. Save as `OPENAI_API_KEY` environment variable

### 4. **Push to GitHub**

```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

### 5. **Deploy Database Schema**

After deployment, run migrations:

```bash
# Set DATABASE_URL environment variable first
npm run db:push
```

This creates tables in your PostgreSQL database based on `shared/schema.ts`.

---

## Environment Variables

### Required
- `DATABASE_URL` - PostgreSQL connection string
  ```
  postgresql://user:password@host:5432/database
  ```
- `NODE_ENV` - Set to `production`

### Optional
- `OPENAI_API_KEY` - For AI features (can work without)
- `PORT` - Server port (defaults to 3000)

### Platform-Specific
- **Railway:** PORT auto-assigned (don't set manually)
- **Render:** PORT auto-assigned (don't set manually)
- **Traditional VPS:** Set `PORT=3000` or any available port

---

## Build & Start Commands

Your project is configured with npm scripts:

```json
{
  "scripts": {
    "build": "tsx script/build.ts",     // Builds client (Vite) + server (esbuild)
    "start": "NODE_ENV=production node dist/index.cjs",  // Runs production build
    "dev": "NODE_ENV=development tsx server/index.ts",   // Development mode
    "db:push": "drizzle-kit push"       // Push DB migrations
  }
}
```

Most platforms will:
1. Run `npm install` (auto)
2. Run `npm run build` (build script)
3. Run `npm start` (start server)

---

## File Structure After Build

```
dist/
├── index.cjs          ← Bundled server (production)
└── public/            ← Built React frontend
    ├── index.html
    ├── assets/
    └── ...
```

Your server serves static files from `dist/public` automatically.

---

## Post-Deployment Checklist

- [ ] Database URL configured
- [ ] Database migrations run (`npm run db:push`)
- [ ] OpenAI API key added (optional)
- [ ] Server logs show "listening on port X"
- [ ] Frontend loads at root URL (`/`)
- [ ] Create a room and test basic features
- [ ] Check WebSocket connection (real-time updates)
- [ ] Test code execution if enabled
- [ ] Monitor server logs for errors

---

## Troubleshooting

### "DATABASE_URL is required"
- Add DATABASE_URL to your platform's environment variables
- Make sure it's a valid PostgreSQL connection string

### "Cannot find module" errors
- Run `npm install` before build
- Most platforms do this automatically

### WebSocket Connection Failed
- Ensure server supports WebSocket upgrade
- Check if port is correctly exposed
- Verify CORS settings in server/index.ts

### Port Already in Use
- Change PORT environment variable
- Or restart the service

### Build Takes Too Long
- esbuild is bundling dependencies (normal first build)
- Subsequent builds cache dependencies
- Can take 2-5 minutes on first deploy

---

## Next Steps

1. **Choose a platform** from options above (Railway recommended)
2. **Create database** (Neon or platform's PostgreSQL)
3. **Set environment variables**
4. **Deploy** 
5. **Run migrations:** `npm run db:push`
6. **Test** at your deployment URL

---

## Additional Resources

- [Railway Docs](https://docs.railway.app)
- [Render Docs](https://render.com/docs)
- [Neon Docs](https://neon.tech/docs)
- [Express Deployment Guide](https://expressjs.com/en/advanced/best-practice-performance.html)

---

## Support

If you encounter issues:
1. Check server logs (available in all platforms)
2. Verify DATABASE_URL is correct
3. Ensure migrations ran successfully
4. Check Node.js version compatibility (18+)
