FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
# .dockerignore keeps .env and node_modules out of this
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/out /usr/share/nginx/html
