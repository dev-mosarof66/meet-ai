# ==========================================
# Stage 1: Build & Development Environment
# ==========================================
FROM node:20-alpine AS development

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
# A wildcard is used to ensure both package.json AND package-lock.json are copied
COPY package*.json ./

RUN npm install

# Bundle app source
COPY . .

# Expose backend port
EXPOSE 5000

# Start hot-reloading server in dev
CMD ["npm", "run", "dev"]


# ==========================================
# Stage 2: Compilation (TypeScript Builder)
# ==========================================
FROM node:20-alpine AS build

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


# ==========================================
# Stage 3: Lightweight Production Runner
# ==========================================
FROM node:20-alpine AS production

WORKDIR /usr/src/app

COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy compiled JavaScript from build stage
COPY --from=build /usr/src/app/dist ./dist

# Copy better-auth migrations if they exist (Better-Auth database setup)
COPY --from=build /usr/src/app/better-auth_migrations ./better-auth_migrations

# Expose port
EXPOSE 5000

# Set Node environment
ENV NODE_ENV=production

# Start production server using node directly on compiled js
CMD ["node", "dist/index.js"]
