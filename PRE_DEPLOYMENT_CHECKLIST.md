# Pre-Deployment Verification Checklist

## ✅ Local Verification (Do These First)

- [ ] Node.js version 18+ installed (`node --version`)
- [ ] npm installed and updated (`npm --version`)
- [ ] Dependencies installed (`npm install` completes)
- [ ] TypeScript check passes (`npm run check` or just review code)
- [ ] Local build succeeds (`npm run build`)
- [ ] Local dev server works (`npm run dev` or `npm start`)
- [ ] Project structure is intact:
  - [ ] `server/index.ts` exists
  - [ ] `client/src/` exists
  - [ ] `shared/schema.ts` exists
  - [ ] `vite.config.ts` exists
  - [ ] `drizzle.config.ts` exists
  - [ ] `package.json` exists

## 🗄️ Database Preparation

- [ ] PostgreSQL database created (Neon or your choice)
- [ ] Connection string obtained (DATABASE_URL)
- [ ] Format verified: `postgresql://user:password@host:5432/database`
- [ ] Connection tested locally if possible

## 🔑 API Keys (Optional)

- [ ] OpenAI API key obtained (if using AI features)
- [ ] API key format verified: starts with `sk-`
- [ ] Key stored securely (never in Git)

## 🌐 GitHub Repository

- [ ] Repository created on GitHub
- [ ] Code pushed to main branch
- [ ] `.gitignore` includes:
  - [ ] `node_modules/`
  - [ ] `.env`
  - [ ] `dist/`
  - [ ] `*.log`
  - [ ] `.DS_Store`
- [ ] No secrets in committed files

## 📋 Configuration Files

### Required Files Exist
- [ ] `DEPLOYMENT_SUMMARY.md`
- [ ] `DEPLOYMENT.md`
- [ ] `QUICK_DEPLOY.md`
- [ ] `DEPLOY_COMMANDS.md`
- [ ] `.env.example`
- [ ] `Dockerfile`
- [ ] `docker-compose.yml`

### Environment Variables
- [ ] `.env.example` created with required vars
- [ ] `NODE_ENV` included
- [ ] `DATABASE_URL` documented
- [ ] `OPENAI_API_KEY` documented (optional)

## 🚀 Choose Deployment Platform

Select ONE:

### Option A: Railway
- [ ] Railway account created
- [ ] GitHub authorized with Railway
- [ ] Ready to connect repo

### Option B: Render  
- [ ] Render account created
- [ ] GitHub authorized with Render
- [ ] Ready to connect repo

### Option C: DigitalOcean
- [ ] DigitalOcean account created
- [ ] GitHub authorized with DigitalOcean
- [ ] Ready to connect repo

### Option D: Docker/VPS
- [ ] VPS access ready (SSH configured)
- [ ] Docker installed on VPS (or will install)
- [ ] Domain/IP address ready

## 🔐 Security Review

- [ ] No hardcoded secrets in code
- [ ] API keys are environment variables only
- [ ] DATABASE_URL not in version control
- [ ] `.env` file is in `.gitignore`
- [ ] No test/dummy credentials in code
- [ ] CORS configuration ready (if needed)

## 📦 Build Output Verification

After running `npm run build`:

- [ ] `dist/public/` directory created
- [ ] `dist/index.cjs` file created (server bundle)
- [ ] `dist/public/index.html` exists
- [ ] `dist/public/assets/` has JavaScript files
- [ ] Build size is reasonable (not > 1GB)
- [ ] No critical errors in build output

## 🔗 Port Configuration

- [ ] Server uses `process.env.PORT || 5000`
- [ ] Not hardcoding port 3000 or 8080
- [ ] Ready for platform auto-assignment

## 📝 Pre-Deployment Monitoring Setup

- [ ] Plan to check deployment logs
- [ ] Know platform's log viewer location:
  - [ ] Railway: Logs tab in service
  - [ ] Render: Logs tab in service
  - [ ] DigitalOcean: Logs section
  - [ ] VPS: `docker-compose logs app`

## 🚀 Ready to Deploy!

Once all above are checked:

### For Railway/Render/DigitalOcean:
1. Go to platform dashboard
2. Select "New Project" or "Create App"
3. Connect GitHub repo
4. Set environment variables (DATABASE_URL, NODE_ENV, etc.)
5. Deploy button
6. Wait for "serving on port X" in logs
7. Visit your app URL
8. Run `npm run db:push` (in platform shell)

### For Docker:
1. Run: `docker-compose up --build`
2. Wait for "serving on port" message
3. Visit `http://localhost:3000`
4. In another terminal: `docker-compose exec app npm run db:push`

## ✅ Post-Deployment Testing

After deployment, verify:

- [ ] App loads at deployment URL
- [ ] No 404 or 500 errors
- [ ] Create a test room
- [ ] Can view room code
- [ ] WebSocket indicator shows connected
- [ ] Chat works (if enabled)
- [ ] Can invite another user
- [ ] Real-time features work (cursors sync)
- [ ] No console errors in browser DevTools
- [ ] Server logs show API calls
- [ ] Database is persisting data (create room, refresh, room still exists)

## 📊 Performance Checks

After deployment is live:

- [ ] Homepage loads in < 3 seconds
- [ ] API responses < 500ms
- [ ] No repeated error logs
- [ ] Memory usage stable
- [ ] Database connections healthy

## 🎉 Deployment Complete!

Once all tests pass:

- [ ] Document deployment URL
- [ ] Test with another user
- [ ] Share URL with users
- [ ] Monitor logs for errors over 24 hours
- [ ] Set up monitoring alerts (if available)
- [ ] Backup database connection string
- [ ] Save all credentials in secure location

---

## 📞 Troubleshooting Quick Reference

| Problem | Likely Cause | Solution |
|---------|--------------|----------|
| Build fails | Missing dependency | `npm install` |
| "Cannot find DATABASE_URL" | Env var not set | Add to platform env vars |
| Server won't start | Port in use | Platform auto-assigns, don't force |
| WebSocket fails | Platform issue | Use Railway/Render/DigitalOcean |
| Build takes 5+ min | First build/bundling | Normal, subsequent builds faster |
| App loads blank | Static files not served | Check `dist/public/` exists |
| Database error | Connection string wrong | Verify DATABASE_URL format |
| 404 on routes | Frontend routing issue | Check vite.config.ts |
| CORS errors | Cross-origin requests | Check Express CORS config |

---

## 💾 Save This Checklist

- Print this document
- Check off as you progress
- Keep handy during deployment
- Use for team reference

---

**Last Updated:** November 28, 2025
**Project:** CodeCollab Room-Based Code Editor
**Next Step:** Choose platform → Follow QUICK_DEPLOY.md
