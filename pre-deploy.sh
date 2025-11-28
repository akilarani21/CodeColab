#!/bin/bash

# CodeCollab - Pre-Deployment Checklist
# This script helps verify your project is ready for production deployment

echo "🚀 CodeCollab Production Deployment Checklist"
echo "=============================================="
echo ""

# Check Node.js version
echo "✓ Checking Node.js version..."
node_version=$(node -v)
echo "  Node.js version: $node_version"
if [[ "$node_version" == v18* ]] || [[ "$node_version" == v19* ]] || [[ "$node_version" == v20* ]]; then
    echo "  ✅ Node.js version is compatible"
else
    echo "  ⚠️  Warning: Node.js 18+ is recommended"
fi
echo ""

# Check npm
echo "✓ Checking npm..."
npm_version=$(npm -v)
echo "  npm version: $npm_version"
echo ""

# Check if dependencies are installed
echo "✓ Checking if dependencies are installed..."
if [ -d "node_modules" ]; then
    echo "  ✅ node_modules exists"
else
    echo "  ⚠️  node_modules not found. Run: npm install"
fi
echo ""

# Check required files
echo "✓ Checking required configuration files..."
files_to_check=(
    "package.json"
    "vite.config.ts"
    "server/index.ts"
    "drizzle.config.ts"
    "shared/schema.ts"
)

for file in "${files_to_check[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ Missing: $file"
    fi
done
echo ""

# Check build scripts
echo "✓ Checking npm scripts..."
echo "  Available scripts:"
echo "    - npm run build (Build for production)"
echo "    - npm run start (Start production server)"
echo "    - npm run dev (Development mode)"
echo "    - npm run db:push (Push database migrations)"
echo ""

# Environment variables
echo "✓ Environment variables needed for deployment:"
echo "  Required:"
echo "    - DATABASE_URL (PostgreSQL connection string)"
echo "    - NODE_ENV (set to 'production')"
echo "  Optional:"
echo "    - OPENAI_API_KEY (for AI features)"
echo "    - PORT (defaults to 5000)"
echo ""

# Check .env.example
echo "✓ Configuration files:"
if [ -f ".env.example" ]; then
    echo "  ✅ .env.example exists (reference for env vars)"
else
    echo "  ⚠️  .env.example not found"
fi

if [ -f ".dockerignore" ]; then
    echo "  ✅ .dockerignore exists (for Docker deployment)"
else
    echo "  ⚠️  .dockerignore not found"
fi

if [ -f "Dockerfile" ]; then
    echo "  ✅ Dockerfile exists (for Docker deployment)"
else
    echo "  ⚠️  Dockerfile not found"
fi

if [ -f "docker-compose.yml" ]; then
    echo "  ✅ docker-compose.yml exists (for local testing)"
else
    echo "  ⚠️  docker-compose.yml not found"
fi
echo ""

# Summary
echo "=============================================="
echo "📋 Deployment Steps:"
echo ""
echo "1. Install dependencies (if not done):"
echo "   npm install"
echo ""
echo "2. Set up your database:"
echo "   - Create PostgreSQL database (Neon recommended)"
echo "   - Get connection string (DATABASE_URL)"
echo ""
echo "3. Choose deployment platform:"
echo "   - Railway (Recommended): railway.app"
echo "   - Render: render.com"
echo "   - DigitalOcean: digitalocean.com"
echo "   - Docker: npm run build && docker-compose up"
echo ""
echo "4. Configure environment variables:"
echo "   - Set DATABASE_URL"
echo "   - Set NODE_ENV=production"
echo "   - Add OPENAI_API_KEY (optional)"
echo ""
echo "5. Deploy and run migrations:"
echo "   npm run db:push"
echo ""
echo "6. Verify deployment:"
echo "   - Check server logs"
echo "   - Visit your app URL"
echo "   - Create a test room"
echo "   - Test WebSocket connection"
echo ""
echo "=============================================="
