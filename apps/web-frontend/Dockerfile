FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/web-frontend/package*.json ./apps/web-frontend/

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install

# Copy source code
COPY apps/web-frontend ./apps/web-frontend

# Build the application
WORKDIR /app/apps/web-frontend
RUN pnpm build

EXPOSE 3000

CMD ["pnpm", "start"]
