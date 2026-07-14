# Windedly: Getting Started

Welcome to **Windedly** — AI Documentation Summarizer for Web3.

This guide will help you:
1. Understand the project structure
2. Set up the development environment
3. Run the documentation summarizer
4. Test the API endpoints

---

## What is Windedly?

Windedly solves **developer friction in Web3** by using AI to summarize long, complex documentation.

**Problem**: New developers struggle with sprawling docs (50+ page API references, wiki pages, integration guides)  
**Solution**: Windedly condenses docs into digestible summaries, accelerating "time-to-hello-world"

**Target Users**: Ecosystem foundations (Stellar, Filecoin, Optimism) that fund developer growth initiatives.

---

## Project Structure

```
windedly/
├── README.md                           # Main project overview
├── DOCUMENTATION_SUMMARIZER.md         # Feature documentation
├── REBRANDING_SUMMARY.md              # Complete change log
├── GETTING_STARTED.md                 # This file
│
├── backend/                            # NestJS API server
│   ├── src/modules/
│   │   └── doc-summarizer/            # 🆕 Documentation Summarizer module
│   │       ├── doc-summarizer.controller.ts
│   │       ├── doc-summarizer.service.ts
│   │       ├── doc-summarizer.module.ts
│   │       ├── entities/
│   │       ├── services/
│   │       └── dto/
│   ├── package.json
│   └── README.md
│
├── frontend/                           # React/Next.js UI
│   ├── package.json
│   └── README.md
│
├── contract/                           # Stellar smart contracts
│   └── scripts/
│       ├── deploy.sh
│       └── verify-deploy.sh
│
└── scripts/                            # Deployment & ops
    ├── backup.sh
    ├── restore.sh
    └── stellar-wave/
```

---

## Prerequisites

### Required
- **Node.js** v18+ and npm v9+
- **Docker** (for PostgreSQL)
- **Git**

### Optional
- **Docker Desktop** (easier than manual Docker)
- **curl** or **Postman** (for API testing)
- **VS Code** with REST Client extension

### Installation

#### macOS
```bash
# Install Homebrew (if not already installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node

# Install Docker
brew install --cask docker

# Open Docker to complete installation
open /Applications/Docker.app
```

#### Linux (Ubuntu/Debian)
```bash
# Update package manager
sudo apt update

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Docker
sudo apt install -y docker.io docker-compose
sudo usermod -aG docker $USER
newgrp docker
```

#### Windows
1. Install [Node.js v18+ LTS](https://nodejs.org/)
2. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)
3. Open PowerShell as Administrator and run:
   ```powershell
   npm install -g npm@latest
   ```

---

## Setup Development Environment

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/windedly.git
cd windedly
```

### 2. Install Root Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

### 4. Install Frontend Dependencies
```bash
cd frontend
npm install --legacy-peer-deps
cd ..
```

### 5. Set Up PostgreSQL

#### Option A: Docker Compose (Recommended)
```bash
cd backend
docker-compose up -d
```

This starts a PostgreSQL container on `localhost:5432`

#### Option B: Local PostgreSQL
```bash
# macOS
brew install postgresql
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Windows: Download from https://www.postgresql.org/download/windows/
```

Create the development database:
```bash
psql -U postgres -c "CREATE DATABASE windedly_dev;"
psql -U windedly_dev -d windedly_dev < scripts/seed-test-db.sh
```

### 6. Configure Environment

Create `.env` files:

**backend/.env**
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=windedly_dev

# Application
NODE_ENV=development
PORT=3000

# AI Model Configuration
OPENAI_API_KEY=sk-your-key-here  # Optional: needed for summarization
DEFAULT_AI_MODEL=gpt-4

# Logging
LOG_LEVEL=debug
```

**frontend/.env.local**
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Windedly
```

---

## Running the Project

### Backend (API Server)

#### Start Development Server
```bash
cd backend
npm run start:dev
```

Output:
```
[Nest] 1234  - 01/15/2024, 10:30:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 1234  - 01/15/2024, 10:30:01 AM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 1234  - 01/15/2024, 10:30:01 AM     LOG [RoutesResolver] AppController {/}:
[Nest] 1234  - 01/15/2024, 10:30:01 AM     LOG Server running on http://localhost:3000
```

#### Test Backend Health
```bash
curl http://localhost:3000/api/v1/summaries/health
```

Expected response:
```json
{
  "status": "ok",
  "service": "documentation-summarizer",
  "message": "Windedly Documentation Summarizer is running..."
}
```

### Frontend (React/Next.js)

#### Start Development Server
```bash
cd frontend
npm run dev
```

Output:
```
  ▲ Next.js 14.0.0
  - Local:        http://localhost:3000
  - Environments: .env.local

 ✓ Ready in 3.2s
```

Open http://localhost:3000 in your browser.

### Run All Servers Together
```bash
npm run dev:all
```

---

## Testing the Documentation Summarizer API

### 1. Create a Summary

```bash
curl -X POST http://localhost:3000/api/v1/summaries \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryUrl": "https://github.com/stellar/stellar-core",
    "sourcePath": "README.md",
    "sourceContent": "# Stellar Core\n\nStellar Core is a distributed ledger implementing the Stellar Consensus Protocol...",
    "aiModel": "gpt-4"
  }'
```

### 2. Get Repository Summaries

```bash
curl "http://localhost:3000/api/v1/summaries/repository/https%3A%2F%2Fgithub.com%2Fstellar%2Fstellar-core"
```

### 3. Search Summaries

```bash
curl "http://localhost:3000/api/v1/summaries/search?q=consensus&limit=5"
```

### 4. Scan a Repository (Coming Soon)

```bash
curl -X POST http://localhost:3000/api/v1/summaries/scan \
  -H "Content-Type: application/json" \
  -d '{
    "repositoryUrl": "https://github.com/stellar/stellar-core",
    "aiModel": "gpt-4"
  }'
```

---

## Database Migrations

### Run Pending Migrations
```bash
cd backend
npm run migration:run
```

### Generate New Migration
```bash
npm run migration:generate -- -n DescriptiveNameHere
```

Example:
```bash
npm run migration:generate -- -n CreateDocumentationSummariesTables
```

### Revert Last Migration
```bash
npm run migration:revert
```

---

## Running Tests

### Backend Unit Tests
```bash
cd backend
npm test
```

### Backend Integration Tests
```bash
cd backend
npm run test:e2e
```

### Frontend Tests
```bash
cd frontend
npm run test
```

### Full Test Suite
```bash
npm run test:all
```

---

## Code Quality & Linting

### Check Code Quality
```bash
cd backend
npm run lint
```

### Auto-fix Linting Issues
```bash
npm run lint -- --fix
```

---

## Building for Production

### Build Backend
```bash
cd backend
npm run build
npm run start:prod
```

### Build Frontend
```bash
cd frontend
npm run build
npm run start
```

### Build Everything
```bash
npm run build:all
```

---

## Common Issues & Troubleshooting

### Issue: Port 3000 already in use
**Solution**: Kill the process or use a different port
```bash
# macOS/Linux
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue: PostgreSQL connection failed
**Solution**: Check connection string and ensure database is running
```bash
# Test connection
psql postgresql://postgres:postgres@localhost:5432/windedly_dev

# If using Docker, check container is running
docker ps | grep postgres
docker logs <container_id>
```

### Issue: Module not found errors
**Solution**: Reinstall dependencies
```bash
rm -rf node_modules backend/node_modules frontend/node_modules
npm install
cd backend && npm install && cd ..
cd frontend && npm install --legacy-peer-deps && cd ..
```

### Issue: TypeScript compilation errors
**Solution**: Build and check for errors
```bash
cd backend
npm run build
```

---

## Next Steps

1. **Explore the API**: Try creating and searching summaries
2. **Review the Code**: Check out `backend/src/modules/doc-summarizer/`
3. **Read Documentation**: See `DOCUMENTATION_SUMMARIZER.md` for detailed API docs
4. **Contribute**: Check `CONTRIBUTING.md` for how to help

---

## Useful Commands Reference

```bash
# Development
npm run dev:all                    # Start backend + frontend
npm run backend                    # Start backend only
npm run test:all                   # Run all tests

# Backend specific
cd backend
npm run start:dev                  # Start with hot reload
npm run build                      # Build for production
npm run migration:run              # Run migrations
npm run lint                       # Check code quality
npm test                          # Run tests

# Frontend specific
cd frontend
npm run dev                        # Start development server
npm run build                      # Build for production
npm run test                       # Run tests
```

---

## Additional Resources

- **API Documentation**: `DOCUMENTATION_SUMMARIZER.md`
- **Rebranding Details**: `REBRANDING_SUMMARY.md`
- **Backend README**: `backend/README.md`
- **Frontend README**: `frontend/README.md`
- **NestJS Docs**: https://docs.nestjs.com/
- **React Docs**: https://react.dev/
- **PostgreSQL Docs**: https://www.postgresql.org/docs/

---

## Getting Help

- **Issues**: Check existing GitHub issues or create a new one
- **Discussions**: Use GitHub Discussions for general questions
- **Slack**: Join our community Slack (link in README.md)
- **Email**: contact@windedly.dev

---

## Quick Links

- 🌐 **Website**: https://windedly.dev
- 📖 **Documentation**: https://docs.windedly.dev
- 💬 **Community**: https://community.windedly.dev
- 🐛 **Issue Tracker**: https://github.com/windedly/windedly/issues

---

**Last Updated**: January 2025  
**Status**: ✅ Ready for Development

Happy coding! 🚀
