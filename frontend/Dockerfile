# Build Stage
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
# Ensure the API requests are made relatively or handled by Nginx proxy
RUN npx vite build

# Production Stage
FROM nginx:alpine

# Copy the built React app to Nginx's web root
COPY --from=build /app/dist /usr/share/nginx/html

# Replace default Nginx config to support React Router (client-side routing)
RUN echo 'server { \
    listen 80; \
    location / { \
    root /usr/share/nginx/html; \
    index index.html index.htm; \
    try_files $uri $uri/ /index.html; \
    } \
    }' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]