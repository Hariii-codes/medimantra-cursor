#!/bin/bash

# MediMantra Setup Script
# This script sets up the development environment for MediMantra

set -e

echo "🏥 Setting up MediMantra - Global Healthcare Platform"
echo "=================================================="

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install pnpm first:"
    echo "npm install -g pnpm"
    exit 1
fi

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first:"
    echo "https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first:"
    echo "https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Copy environment file
echo "🔧 Setting up environment variables..."
if [ ! -f .env ]; then
    cp env.example .env
    echo "📝 Created .env file from template. Please update with your configuration."
else
    echo "📝 .env file already exists. Skipping..."
fi

# Start Docker services
echo "🐳 Starting Docker services..."
docker-compose up -d postgres mongodb redis kafka zookeeper

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
cd packages/db
pnpm prisma generate
cd ../..

# Push database schema
echo "📊 Setting up database schema..."
cd packages/db
pnpm prisma db push
cd ../..

# Seed database
echo "🌱 Seeding database..."
cd packages/db
pnpm prisma db seed
cd ../..

# Compile smart contracts
echo "⛓️ Compiling smart contracts..."
cd packages/smart-contracts
pnpm hardhat compile
cd ../..

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "🚀 To start the development environment:"
echo "   pnpm dev"
echo ""
echo "🌐 Access points:"
echo "   Frontend: http://localhost:3000"
echo "   API: http://localhost:3001"
echo "   API Docs: http://localhost:3001/api/docs"
echo "   FHIR Server: http://localhost:8080/fhir"
echo ""
echo "🔐 Demo credentials:"
echo "   Patient: patient@medimantra.com / password123"
echo "   Doctor: doctor@medimantra.com / password123"
echo "   Admin: admin@medimantra.com / password123"
echo ""
echo "📚 Documentation: README.md"
echo "🐛 Issues: https://github.com/medimantra/medimantra/issues"
echo ""
echo "Happy coding! 🏥✨"
