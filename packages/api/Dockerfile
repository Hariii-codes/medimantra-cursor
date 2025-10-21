FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/api/package*.json ./packages/api/
COPY packages/db/package*.json ./packages/db/

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install

# Copy source code
COPY packages/api ./packages/api
COPY packages/db ./packages/db

# Generate Prisma client
WORKDIR /app/packages/db
RUN pnpm prisma generate

# Build the application
WORKDIR /app/packages/api
RUN pnpm build

EXPOSE 3001

CMD ["pnpm", "start:prod"]
