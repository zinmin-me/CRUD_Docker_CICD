# Server Deployment Guide

This guide explains how to deploy your CRUD application to a server using Docker and CI/CD.

## Prerequisites

### Server Requirements
- Ubuntu/Debian Linux server (or any Linux with Docker support)
- Docker installed
- Docker Compose installed
- SSH access to the server
- Port 80 open (for Nginx)

### GitHub Secrets Required

You need to add these secrets to your GitHub repository:

1. **DOCKER_USERNAME** - Your Docker Hub username
2. **DOCKER_PASSWORD** - Your Docker Hub password/token
3. **SERVER_IP** - Your server's IP address (e.g., `123.45.67.89`)
4. **SERVER_USER** - SSH username (e.g., `ubuntu`, `root`, `deploy`)
5. **SSH_PRIVATE_KEY** - Your private SSH key for server access

## Step 1: Prepare Your Server

### Install Docker and Docker Compose

```bash
# Update package index
sudo apt-get update

# Install Docker
sudo apt-get install -y docker.io docker-compose-plugin

# Start Docker service
sudo systemctl start docker
sudo systemctl enable docker

# Add your user to docker group (optional, to run without sudo)
sudo usermod -aG docker $USER
# Log out and log back in for this to take effect

# Verify installation
docker --version
docker compose version
```

### Create Project Directory

```bash
mkdir -p ~/crud-app/nginx
cd ~/crud-app
```

## Step 2: Set Up SSH Access

### Generate SSH Key Pair (if you don't have one)

On your local machine:

```bash
ssh-keygen -t ed25519 -C "github-actions-deploy"
# Save it as ~/.ssh/github_actions_deploy
```

### Copy Public Key to Server

```bash
ssh-copy-id -i ~/.ssh/github_actions_deploy.pub user@your-server-ip
```

Or manually:

```bash
# On your local machine
cat ~/.ssh/github_actions_deploy.pub

# On your server
mkdir -p ~/.ssh
echo "YOUR_PUBLIC_KEY_HERE" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

### Test SSH Connection

```bash
ssh -i ~/.ssh/github_actions_deploy user@your-server-ip
```

## Step 3: Add GitHub Secrets

1. Go to your repository: `https://github.com/zinmin-me/CRUD_Docker_CICD/settings/secrets/actions`

2. Add each secret:

   **DOCKER_USERNAME**
   - Name: `DOCKER_USERNAME`
   - Value: Your Docker Hub username

   **DOCKER_PASSWORD**
   - Name: `DOCKER_PASSWORD`
   - Value: Your Docker Hub password or access token

   **SERVER_IP**
   - Name: `SERVER_IP`
   - Value: Your server IP address (e.g., `123.45.67.89`)

   **SERVER_USER**
   - Name: `SERVER_USER`
   - Value: SSH username (e.g., `ubuntu`, `root`)

   **SSH_PRIVATE_KEY**
   - Name: `SSH_PRIVATE_KEY`
   - Value: Your private SSH key content
     ```bash
     # Get your private key
     cat ~/.ssh/github_actions_deploy
     # Copy the entire output including -----BEGIN and -----END lines
     ```

## Step 4: Deploy

### Automatic Deployment

Once you push to the `main` branch, the CI/CD pipeline will:

1. Build Docker images
2. Push to Docker Hub
3. Copy configuration files to server
4. Pull latest images on server
5. Deploy using docker-compose

### Manual Deployment (Alternative)

If you want to deploy manually:

```bash
# SSH into your server
ssh user@your-server-ip

# Navigate to project directory
cd ~/crud-app

# Login to Docker Hub
docker login -u YOUR_DOCKER_USERNAME

# Pull latest images
docker pull YOUR_DOCKER_USERNAME/form-frontend:latest
docker pull YOUR_DOCKER_USERNAME/form-backend:latest

# Deploy
DOCKER_USERNAME=YOUR_DOCKER_USERNAME docker-compose -f docker-compose.prod.yml up -d
```

## Step 5: Verify Deployment

### Check Running Containers

```bash
ssh user@your-server-ip
cd ~/crud-app
docker-compose -f docker-compose.prod.yml ps
```

### Check Application

Open in browser: `http://YOUR_SERVER_IP`

### Check Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f api
docker-compose -f docker-compose.prod.yml logs -f frontend
docker-compose -f docker-compose.prod.yml logs -f nginx
```

## Troubleshooting

### Deployment Fails

1. **Check GitHub Actions logs** - Look for specific error messages
2. **Verify SSH connection** - Test manually: `ssh -i ~/.ssh/key user@server`
3. **Check Docker on server** - Ensure Docker is running: `docker ps`
4. **Verify secrets** - Make sure all GitHub secrets are set correctly

### Application Not Accessible

1. **Check firewall** - Ensure port 80 is open:
   ```bash
   sudo ufw allow 80
   sudo ufw status
   ```

2. **Check Nginx** - Verify Nginx container is running:
   ```bash
   docker-compose -f docker-compose.prod.yml ps nginx
   docker-compose -f docker-compose.prod.yml logs nginx
   ```

3. **Check backend** - Verify backend is running:
   ```bash
   docker-compose -f docker-compose.prod.yml logs api
   ```

### Database Issues

1. **Check database connection**:
   ```bash
   docker-compose -f docker-compose.prod.yml exec postgres-db psql -U postgres -d CRUD-DB -c "\dt"
   ```

2. **Check database logs**:
   ```bash
   docker-compose -f docker-compose.prod.yml logs postgres-db
   ```

### Update Deployment

To update your application:

1. Make changes to your code
2. Commit and push to `main` branch
3. CI/CD will automatically rebuild and redeploy

Or manually:

```bash
ssh user@your-server-ip
cd ~/crud-app
docker-compose -f docker-compose.prod.yml pull
DOCKER_USERNAME=YOUR_USERNAME docker-compose -f docker-compose.prod.yml up -d
```

## Security Best Practices

1. **Use SSH keys** instead of passwords
2. **Restrict SSH access** - Only allow specific IPs if possible
3. **Use Docker secrets** for sensitive data in production
4. **Keep Docker updated** - Regularly update Docker and images
5. **Use firewall** - Only open necessary ports
6. **Regular backups** - Backup your database regularly

## Production Considerations

1. **Use HTTPS** - Set up SSL/TLS certificate (Let's Encrypt)
2. **Environment variables** - Use secure secrets management
3. **Database backups** - Implement automated backups
4. **Monitoring** - Set up monitoring and logging
5. **Domain name** - Configure DNS to point to your server IP

## Quick Reference

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Restart services
docker-compose -f docker-compose.prod.yml restart

# Stop services
docker-compose -f docker-compose.prod.yml down

# Start services
docker-compose -f docker-compose.prod.yml up -d

# View running containers
docker-compose -f docker-compose.prod.yml ps

# Access database
docker-compose -f docker-compose.prod.yml exec postgres-db psql -U postgres -d CRUD-DB
```
