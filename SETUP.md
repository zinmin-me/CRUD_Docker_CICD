# Form CRUD Application Setup Guide

This project consists of a NestJS backend and Next.js frontend with PostgreSQL database support, containerized with Docker and deployed via CI/CD.

## Prerequisites

### For Local Development
- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### For Docker Deployment
- Docker (v20 or higher)
- Docker Compose (v2 or higher)

## Database Setup

1. Install and start PostgreSQL on your system
2. Create a database:
   ```sql
   CREATE DATABASE formdb;
   ```

## Backend Setup (form_backend)

1. Navigate to the backend directory:
   ```bash
   cd form_backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the `form_backend` directory:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_NAME=formdb
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

4. Update the database credentials in `.env` to match your PostgreSQL setup

5. Start the backend server:
   ```bash
   npm run start:dev
   ```

   The backend will run on `http://localhost:3001`

## Frontend Setup (form_frontend)

1. Navigate to the frontend directory:
   ```bash
   cd form_frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Create a `.env.local` file to configure the API URL:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

4. Start the frontend development server:
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:3000`

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Fill out the form with:
   - Name
   - Email
   - Message
3. Click "Create" to add a new form entry
4. Click "Edit" on any entry to modify it
5. Click "Delete" on any entry to remove it

## API Endpoints

The backend provides the following REST API endpoints:

- `GET /forms` - Get all form entries
- `GET /forms/:id` - Get a specific form entry by ID
- `POST /forms` - Create a new form entry
- `PATCH /forms/:id` - Update a form entry
- `DELETE /forms/:id` - Delete a form entry

## Form Entity Schema

- `id` - Auto-generated primary key
- `name` - String (required)
- `email` - String (required)
- `message` - Text (required)
- `createdAt` - Timestamp (auto-generated)
- `updatedAt` - Timestamp (auto-updated)

## Troubleshooting

### Backend won't start
- Ensure PostgreSQL is running
- Check that database credentials in `.env` are correct
- Verify the database exists

### Frontend can't connect to backend
- Ensure the backend is running on port 3001
- Check CORS settings in `form_backend/src/main.ts`
- Verify `NEXT_PUBLIC_API_URL` if you set a custom value

### Database connection errors
- Verify PostgreSQL is installed and running
- Check database credentials
- Ensure the database `formdb` exists

## Docker Setup

### Using Docker Compose (Recommended)

1. **Start all services** (PostgreSQL, Backend, Frontend, Nginx):
   ```bash
   docker-compose up -d
   ```

2. **View logs**:
   ```bash
   docker-compose logs -f
   ```

3. **Stop all services**:
   ```bash
   docker-compose down
   ```

4. **Stop and remove volumes** (clean database):
   ```bash
   docker-compose down -v
   ```

### Access the Application

- **Frontend**: http://localhost (via Nginx on port 80)
- **Backend API**: http://localhost/api (proxied through Nginx)
- **PostgreSQL**: localhost:5432

### Docker Services

The `docker-compose.yml` includes:
- **postgres-db**: PostgreSQL 15 database
- **api**: NestJS backend (port 3001 internally)
- **frontend**: Next.js frontend (port 3000 internally)
- **nginx**: Reverse proxy (port 80 externally)

## CI/CD Setup

### GitHub Actions Workflow

The project includes a CI/CD pipeline (`.github/workflows/deploy.yml`) that:
1. Builds Docker images for frontend and backend
2. Pushes images to Docker Hub
3. Deploys to a server using SSH

### Required GitHub Secrets

Configure these secrets in your GitHub repository:

- `DOCKER_USERNAME`: Your Docker Hub username
- `DOCKER_PASSWORD`: Your Docker Hub password/token
- `SERVER_IP`: Your deployment server IP address
- `SERVER_USER`: SSH username for the server
- `SSH_PRIVATE_KEY`: Private SSH key for server access

### Server Setup

On your deployment server:

1. **Install Docker and Docker Compose**:
   ```bash
   # Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install docker.io docker-compose-plugin
   sudo systemctl start docker
   sudo systemctl enable docker
   ```

2. **Create project directory**:
   ```bash
   mkdir -p ~/crud-app/nginx
   ```

3. **The CI/CD pipeline will automatically**:
   - Copy `docker-compose.prod.yml` and `nginx/nginx.conf` to the server
   - Pull the latest Docker images
   - Deploy using Docker Compose

### Manual Deployment

If you need to deploy manually:

1. **Pull the latest images**:
   ```bash
   docker pull <DOCKER_USERNAME>/form-frontend:latest
   docker pull <DOCKER_USERNAME>/form-backend:latest
   ```

2. **Deploy with Docker Compose**:
   ```bash
   cd ~/crud-app
   DOCKER_USERNAME=<your-username> docker-compose -f docker-compose.prod.yml up -d
   ```

## Architecture

### Nginx Reverse Proxy

Nginx acts as a reverse proxy:
- Routes `/` to the Next.js frontend
- Routes `/api/*` to the NestJS backend (strips `/api` prefix)
- Provides a single entry point on port 80

### Network Architecture

All services run in a Docker bridge network (`app-network`):
- Services communicate using service names (e.g., `api`, `frontend`, `postgres-db`)
- Only Nginx exposes ports to the host (port 80)
- Internal services are not directly accessible from outside Docker network

## Environment Variables

### Backend (NestJS)
- `DB_HOST`: Database host (default: `postgres-db` in Docker)
- `DB_PORT`: Database port (default: `5432`)
- `DB_USERNAME`: Database username
- `DB_PASSWORD`: Database password
- `DB_NAME`: Database name
- `PORT`: Backend port (default: `3001`)
- `FRONTEND_URL`: Frontend URL for CORS

### Frontend (Next.js)
- `NEXT_PUBLIC_API_URL`: API base URL (default: `/api` for production)
- `NODE_ENV`: Environment (production/development)

### Database (PostgreSQL)
- `POSTGRES_USER`: Database user
- `POSTGRES_PASSWORD`: Database password
- `POSTGRES_DB`: Database name