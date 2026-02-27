FROM node:18-bullseye-slim

WORKDIR /app

# Install build dependencies for better-sqlite3
RUN apt-get update && apt-get install -y \
    python3 \
    build-essential \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./

# Install dependencies
RUN npm install

COPY . .

# Ensure data directory exists for SQLite
RUN mkdir -p /app/data

ENV NODE_ENV=production

# The port your express app listens on internally
EXPOSE 5000

CMD ["node", "index.js"]