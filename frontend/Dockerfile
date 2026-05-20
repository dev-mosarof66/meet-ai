# ==========================================
# Stage 1: Build & Development Environment
# ==========================================
FROM node:20-alpine AS development

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

# Expose Vite default dev port
EXPOSE 5173

# Run Vite in host mode so it's accessible outside the container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]


# ==========================================
# Stage 2: Compilation (Vite Builder)
# ==========================================
FROM node:20-alpine AS build

# Declare build argument
ARG VITE_API_URL
# Set environment variable during build so Vite compiles it
ENV VITE_API_URL=$VITE_API_URL

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci

COPY . .

# Build production assets
RUN npm run build


# ==========================================
# Stage 3: High-Performance Production Nginx
# ==========================================
FROM nginx:alpine AS production

# Copy custom nginx configuration for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build files from build stage to nginx html folder
COPY --from=build /usr/src/app/dist /usr/share/nginx/html

# Expose Nginx port
EXPOSE 80

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
