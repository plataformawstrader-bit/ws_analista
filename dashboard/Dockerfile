# Build Stage
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production Stage
FROM nginx:alpine

# Copia a build do React/Vite para a pasta do Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Expões a porta 80 do Nginx
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
