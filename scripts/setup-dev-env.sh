#!/bin/bash

# Install system dependencies
sudo apt update && sudo apt install -y \
  nodejs \
  npm \
  postgresql \
  redis-server \
  git \
  docker \
  docker-compose

# Install Node.js LTS version
sudo npm install -g n
sudo n lts

# Configure PostgreSQL
sudo -u postgres psql -c "CREATE DATABASE barraca_vegana;"
sudo -u postgres psql -c "CREATE USER vegana WITH PASSWORD 'vegana123';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE barraca_vegana TO vegana;"

# Configure Redis
sudo systemctl start redis
sudo systemctl enable redis

# Initialize project dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed the database
npx prisma db seed

echo "Development environment setup complete!"
echo "Database: PostgreSQL (barraca_vegana)"
echo "Redis: localhost:6379"
echo "Node.js: LTS version"
echo "Project dependencies: Installed"
