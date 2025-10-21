# MediMantra Setup Script for Windows
# This script sets up the development environment for MediMantra

Write-Host "🏥 Setting up MediMantra - Global Healthcare Platform" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green

# Check if pnpm is installed
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ pnpm is not installed. Please install pnpm first:" -ForegroundColor Red
    Write-Host "npm install -g pnpm" -ForegroundColor Yellow
    exit 1
}

# Check if Docker is installed
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed. Please install Docker first:" -ForegroundColor Red
    Write-Host "https://docs.docker.com/get-docker/" -ForegroundColor Yellow
    exit 1
}

# Check if Docker Compose is installed
if (-not (Get-Command docker-compose -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker Compose is not installed. Please install Docker Compose first:" -ForegroundColor Red
    Write-Host "https://docs.docker.com/compose/install/" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Prerequisites check passed" -ForegroundColor Green

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
pnpm install

# Copy environment file
Write-Host "🔧 Setting up environment variables..." -ForegroundColor Blue
if (-not (Test-Path .env)) {
    Copy-Item env.example .env
    Write-Host "📝 Created .env file from template. Please update with your configuration." -ForegroundColor Yellow
} else {
    Write-Host "📝 .env file already exists. Skipping..." -ForegroundColor Yellow
}

# Start Docker services
Write-Host "🐳 Starting Docker services..." -ForegroundColor Blue
docker-compose up -d postgres mongodb redis kafka zookeeper

# Wait for services to be ready
Write-Host "⏳ Waiting for services to be ready..." -ForegroundColor Blue
Start-Sleep -Seconds 30

# Generate Prisma client
Write-Host "🗄️ Generating Prisma client..." -ForegroundColor Blue
Set-Location packages/db
pnpm prisma generate
Set-Location ../..

# Push database schema
Write-Host "📊 Setting up database schema..." -ForegroundColor Blue
Set-Location packages/db
pnpm prisma db push
Set-Location ../..

# Seed database
Write-Host "🌱 Seeding database..." -ForegroundColor Blue
Set-Location packages/db
pnpm prisma db seed
Set-Location ../..

# Compile smart contracts
Write-Host "⛓️ Compiling smart contracts..." -ForegroundColor Blue
Set-Location packages/smart-contracts
pnpm hardhat compile
Set-Location ../..

Write-Host ""
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 To start the development environment:" -ForegroundColor Cyan
Write-Host "   pnpm dev" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Access points:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   API: http://localhost:3001" -ForegroundColor White
Write-Host "   API Docs: http://localhost:3001/api/docs" -ForegroundColor White
Write-Host "   FHIR Server: http://localhost:8080/fhir" -ForegroundColor White
Write-Host ""
Write-Host "🔐 Demo credentials:" -ForegroundColor Cyan
Write-Host "   Patient: patient@medimantra.com / password123" -ForegroundColor White
Write-Host "   Doctor: doctor@medimantra.com / password123" -ForegroundColor White
Write-Host "   Admin: admin@medimantra.com / password123" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation: README.md" -ForegroundColor Cyan
Write-Host "🐛 Issues: https://github.com/medimantra/medimantra/issues" -ForegroundColor Cyan
Write-Host ""
Write-Host "Happy coding! 🏥✨" -ForegroundColor Green
