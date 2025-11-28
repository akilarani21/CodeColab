# Quick Deployment Guides

## 🚀 Railway (Recommended - Easiest)

**Time to deploy:** 5 minutes

### Steps:

1. **Sign up** at [railway.app](https://railway.app) with GitHub
   
2. **Create a new project**
   - Click "New Project"
   - Select "GitHub Repo"
   - Authorize Railway to access your GitHub
   - Select your CodeCollab repository

3. **Add PostgreSQL Database**
   - Click the "+" button in Railway
   - Search for "PostgreSQL"
   - Click "Add PostgreSQL"
   - Wait 30 seconds for database to provision

4. **Configure Environment Variables**
   - Click on your Node.js service
   - Go to "Variables" tab
   - Add these variables:
     ```
     NODE_ENV=production
     OPENAI_API_KEY=sk-your-key-here  (optional)
     ```
   - The `DATABASE_URL` is auto-populated from PostgreSQL service

5. **Deploy**
   - Click "Deploy" on the Node.js service
   - Railway auto-detects your build scripts
   - Wait for build to complete (2-3 minutes)
   - Your app is live!

6. **Run Migrations**
   - Click into the deployed service
   - Go to "Logs" tab
   - You should see: "serving on port XXXXX"
   - Your database tables are auto-created

7. **Get Your URL**
   - In Railway dashboard, click your Node.js service
   - Look for "Environment" → "Public Domain"
   - Your app is accessible at that URL

### Troubleshooting:
- **Build fails:** Check "Build Logs" tab
- **Database error:** Verify DATABASE_URL is set
- **Port error:** Railway auto-assigns PORT, should work

---

## 🟠 Render

**Time to deploy:** 5 minutes

### Steps:

1. **Sign up** at [render.com](https://render.com) with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repo
   - Select branch: `main`

3. **Configure Service**
   - Name: `codecollab` (or your choice)
   - Environment: `Node`
   - Region: Closest to you
   - Build Command: 
     ```
     npm install && npm run build
     ```
   - Start Command:
     ```
     npm start
     ```

4. **Add Environment Variables**
   - Click "Environment" tab
   - Add these:
     ```
     NODE_ENV=production
     DATABASE_URL=postgresql://...
     OPENAI_API_KEY=sk-... (optional)
     ```

5. **Create PostgreSQL Database**
   - In Render dashboard, click "New +" → "PostgreSQL"
   - Name: `codecollab-db`
   - Select free tier (if available)
   - Wait for creation
   - Copy the connection string
   - Paste into `DATABASE_URL` in your web service

6. **Deploy**
   - Click "Create Web Service"
   - Wait for deploy to complete
   - URL will be shown at top

7. **Run Migrations**
   - Go to web service
   - Click "Shell" tab
   - Run: `npm run db:push`

---

## 🐳 Docker (Self-Hosted)

**Time to deploy:** 10 minutes (local testing)

### Local Testing with Docker Compose:

```bash
# 1. Build and start everything
docker-compose up --build

# 2. Wait for "serving on port" message
# 3. Visit http://localhost:3000

# 4. In another terminal, run migrations
docker exec codecollab-app npm run db:push

# 5. Stop everything
docker-compose down
```

### Deploy to Production Server (VPS):

1. **Get a VPS** (DigitalOcean, Linode, AWS EC2, etc.)
   - Ubuntu 20.04+ recommended
   - 1GB RAM minimum
   - 1 vCPU minimum

2. **SSH into your server**
   ```bash
   ssh root@your-server-ip
   ```

3. **Install Docker and Docker Compose**
   ```bash
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   sudo usermod -aG docker $USER
   ```

4. **Clone your repository**
   ```bash
   git clone https://github.com/yourusername/CodeCollab.git
   cd CodeCollab
   ```

5. **Create .env file**
   ```bash
   cat > .env << EOF
   NODE_ENV=production
   DATABASE_URL=postgresql://user:password@host:5432/codecollab
   OPENAI_API_KEY=sk-your-key
   EOF
   ```

6. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

7. **Check status**
   ```bash
   docker-compose logs app
   ```

8. **Set up reverse proxy (Nginx)**
   ```bash
   # Install Nginx
   sudo apt install nginx

   # Create config at /etc/nginx/sites-available/codecollab
   sudo tee /etc/nginx/sites-available/codecollab > /dev/null << EOF
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade \$http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host \$host;
           proxy_cache_bypass \$http_upgrade;
           proxy_set_header X-Real-IP \$remote_addr;
           proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
       }
   }
   EOF

   # Enable the site
   sudo ln -s /etc/nginx/sites-available/codecollab /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **Add SSL with Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## 🌐 DigitalOcean App Platform

**Time to deploy:** 10 minutes

### Steps:

1. **Sign up** at [digitalocean.com](https://www.digitalocean.com/products/app-platform)

2. **Create New App**
   - Click "Create" → "Apps"
   - Connect GitHub account
   - Select your CodeCollab repo
   - Click "Edit Plan"

3. **Configure Service**
   - Type: Node.js
   - HTTP Port: 5000 (or default)
   - Build Command:
     ```
     npm install && npm run build
     ```
   - Run Command:
     ```
     npm start
     ```

4. **Add Database**
   - Click "Database" component
   - Select PostgreSQL
   - Choose appropriate plan
   - Name: `codecollab-db`

5. **Configure Environment Variables**
   - In Resources tab, add:
     ```
     NODE_ENV=production
     OPENAI_API_KEY=sk-... (optional)
     ```
   - DATABASE_URL is auto-set by DigitalOcean

6. **Deploy**
   - Click "Create Resources"
   - Wait for app to build and deploy
   - Get your live URL

---

## 💡 Pro Tips

### For All Platforms:

1. **Monitor Logs**
   - Always check deployment logs first for errors
   - Look for "serving on port" confirmation

2. **Database Migrations**
   - Always run `npm run db:push` after first deploy
   - This creates your database tables

3. **Environment Variables**
   - Never commit `.env` file to Git
   - Always use platform's secrets/environment variable UI
   - Double-check DATABASE_URL format

4. **Custom Domain**
   - Most platforms support custom domains
   - Update DNS records to platform's nameservers
   - Enable HTTPS (free with Let's Encrypt)

5. **Performance**
   - First build takes longer (3-5 minutes)
   - Subsequent deploys are faster
   - esbuild bundling is normal part of build

6. **Scale Up**
   - Start with smallest plan (free tier if available)
   - Monitor resource usage
   - Upgrade if needed

### WebSocket Connection Issues?
- Ensure platform supports WebSocket upgrades (all modern platforms do)
- Check if PORT environment variable conflicts
- Verify reverse proxy (if any) forwards WebSocket headers

---

## 📞 Support Resources

- **Railway Issues:** [railway.app/support](https://railway.app)
- **Render Issues:** [render.com/docs](https://render.com/docs)
- **DigitalOcean Issues:** [docs.digitalocean.com](https://docs.digitalocean.com)
- **Docker Issues:** [docker.com/docs](https://docs.docker.com)
- **Project Issues:** Check server logs and DEPLOYMENT.md

---

## Next Steps After Deployment

1. ✅ Verify the app loads at your URL
2. ✅ Create a test room
3. ✅ Invite another user
4. ✅ Test real-time collaboration (code editing)
5. ✅ Test WebSocket (cursor positions should sync)
6. ✅ Test audio call feature
7. ✅ Test code execution (if enabled)
8. ✅ Share the URL with users!

**Congratulations! Your CodeCollab is live! 🎉**
