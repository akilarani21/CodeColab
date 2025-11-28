@echo off
REM CodeCollab - Pre-Deployment Checklist (Windows)
REM This script helps verify your project is ready for production deployment

echo 🚀 CodeCollab Production Deployment Checklist
echo ============================================
echo.

REM Check Node.js version
echo ✓ Checking Node.js version...
for /f "tokens=*" %%i in ('node -v') do set node_version=%%i
echo   Node.js version: %node_version%
echo.

REM Check npm
echo ✓ Checking npm...
for /f "tokens=*" %%i in ('npm -v') do set npm_version=%%i
echo   npm version: %npm_version%
echo.

REM Check if dependencies are installed
echo ✓ Checking if dependencies are installed...
if exist "node_modules" (
    echo   ✅ node_modules exists
) else (
    echo   ⚠️  node_modules not found. Run: npm install
)
echo.

REM Check required files
echo ✓ Checking required configuration files...
for %%F in (package.json vite.config.ts server\index.ts drizzle.config.ts shared\schema.ts) do (
    if exist "%%F" (
        echo   ✅ %%F
    ) else (
        echo   ❌ Missing: %%F
    )
)
echo.

REM Check configuration files
echo ✓ Configuration files for deployment:
if exist ".env.example" (
    echo   ✅ .env.example exists
) else (
    echo   ⚠️  .env.example not found
)

if exist ".dockerignore" (
    echo   ✅ .dockerignore exists
) else (
    echo   ⚠️  .dockerignore not found
)

if exist "Dockerfile" (
    echo   ✅ Dockerfile exists
) else (
    echo   ⚠️  Dockerfile not found
)

if exist "docker-compose.yml" (
    echo   ✅ docker-compose.yml exists
) else (
    echo   ⚠️  docker-compose.yml not found
)
echo.

REM Summary
echo ============================================
echo 📋 Deployment Steps:
echo.
echo 1. Install dependencies ^(if not done^):
echo    npm install
echo.
echo 2. Set up your database:
echo    - Create PostgreSQL database ^(Neon recommended^)
echo    - Get connection string ^(DATABASE_URL^)
echo.
echo 3. Choose deployment platform:
echo    - Railway ^(Recommended^): railway.app
echo    - Render: render.com
echo    - DigitalOcean: digitalocean.com
echo    - Docker: npm run build ^&^& docker-compose up
echo.
echo 4. Configure environment variables:
echo    - Set DATABASE_URL
echo    - Set NODE_ENV=production
echo    - Add OPENAI_API_KEY ^(optional^)
echo.
echo 5. Deploy and run migrations:
echo    npm run db:push
echo.
echo 6. Verify deployment:
echo    - Check server logs
echo    - Visit your app URL
echo    - Create a test room
echo    - Test WebSocket connection
echo.
echo ============================================
