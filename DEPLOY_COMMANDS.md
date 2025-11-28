# Deployment Commands Reference

## 📦 Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your DATABASE_URL and OPENAI_API_KEY

# 3. Run development server
npm run dev

# Server runs on http://localhost:5000 (or your PORT env var)
```

---

## 🔨 Build & Production

```bash
# Build for production (both client + server)
npm run build

# Output:
# - dist/public/   ← Built React frontend
# - dist/index.cjs ← Bundled server code

# Start production server
npm start

# Or with NODE_ENV explicitly set (Windows/PowerShell)
$env:NODE_ENV="production"; npm start

# Or on Linux/Mac
NODE_ENV=production npm start
```

---

## 🗄️ Database Management

```bash
# Create/update database tables (must do after first deploy!)
npm run db:push

# Required environment variables:
# - DATABASE_URL (PostgreSQL connection string)

# This command:
# 1. Reads schema from shared/schema.ts
# 2. Connects to your PostgreSQL database
# 3. Creates/migrates tables as needed
```

---

## 🐳 Docker Commands

```bash
# Build Docker image
docker build -t codecollab:latest .

# Run single container with local PostgreSQL
docker run \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:password@host:5432/db" \
  -e OPENAI_API_KEY="sk-..." \
  codecollab:latest

# Using Docker Compose (includes PostgreSQL)
docker-compose up --build          # Start everything
docker-compose down               # Stop everything
docker-compose logs -f app        # View app logs
docker-compose exec app npm run db:push  # Run migrations

# Clean up Docker
docker-compose down -v            # Remove volumes
docker system prune -a            # Remove unused images
```

---

## 🚀 Platform-Specific Deployment

### Railway
```bash
# 1. Push to GitHub (Railway auto-deploys)
git push origin main

# 2. Set DATABASE_URL in Railway dashboard
# 3. Automatic deployment happens
# 4. Run migrations (in Railway shell):
npm run db:push
```

### Render
```bash
# 1. Connect GitHub repo in Render dashboard
# 2. Set environment variables:
#    - NODE_ENV=production
#    - DATABASE_URL=...
#    - OPENAI_API_KEY=... (optional)

# 3. Push to GitHub (auto-deploys)
git push origin main

# 4. In Render Shell tab, run:
npm run db:push
```

### Vercel (Frontend Only - Not Recommended)
```bash
# Vercel doesn't support full-stack Node.js with WebSocket
# Use Railway or Render instead
# But if you want frontend-only on Vercel:

npm run build
# Deploy dist/public to Vercel as static site
# Deploy server separately
```

### VPS with Docker
```bash
# On your VPS:
sudo docker-compose up -d
sudo docker-compose logs app
# Verify "serving on port" message
```

---

## 🔧 Environment Variables Checklist

### Required
```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:password@host:5432/database
```

### Optional
```bash
OPENAI_API_KEY=sk-your-api-key
PORT=3000  # Default: 5000 (avoid on managed platforms)
```

### Platform Auto-Sets
- **Railway:** PORT (don't set manually)
- **Render:** PORT (don't set manually)
- **DigitalOcean App:** PORT (don't set manually)

---

## ✅ Post-Deployment Verification

```bash
# Check server is running
curl http://localhost:3000
# Should return HTML

# Check API is working
curl http://localhost:3000/api/health
# or similar endpoint

# Check WebSocket connection
# Open browser console and look for WebSocket messages

# Check database connection
# Create a room and verify data persistence
```

---

## 🐛 Troubleshooting Commands

```bash
# Check Node.js version
node --version          # Should be 18+

# Check npm version
npm --version

# Clear node_modules and reinstall
rm -rf node_modules && npm install

# Check for TypeScript errors
npm run check

# View build output
npm run build
ls -la dist/

# Test database connection
DATABASE_URL="your_url" npm run db:push

# View server logs in production
# Use platform dashboard (Railway, Render, etc.)
```

---

## 📝 First-Time Deployment Checklist

```
☐ GitHub repository set up
☐ PostgreSQL database created (Neon recommended)
☐ DATABASE_URL copied to environment
☐ npm install completed locally
☐ npm run build succeeds locally
☐ npm start works locally
☐ Platform account created (Railway, Render, etc.)
☐ GitHub authorization granted to platform
☐ Environment variables set in platform
☐ Build completes on platform
☐ App deployed to public URL
☐ npm run db:push executed on platform
☐ App loads at URL
☐ Test room creation
☐ Test real-time features (cursor sync)
☐ Done! 🎉
```

---

## 🔗 Useful Links

- **PostgreSQL Connection String Generator:** https://www.postgresql.org/docs/current/libpq-connect.html
- **Railway Dashboard:** https://railway.app/dashboard
- **Render Dashboard:** https://dashboard.render.com
- **Neon Database:** https://neon.tech
- **Docker Docs:** https://docs.docker.com
- **Express Deployment:** https://expressjs.com/en/advanced/best-practice-performance.html

---

## 💬 Getting Help

1. **Build fails:** Check build logs in platform dashboard
2. **Runtime error:** Check server logs in platform dashboard
3. **Database error:** Verify DATABASE_URL is correct and database is running
4. **WebSocket fails:** Verify platform supports WebSocket (all modern ones do)
5. **Port error:** Remove PORT from env vars (platforms auto-assign)
6. **Still stuck?** Check DEPLOYMENT.md or QUICK_DEPLOY.md in project root
