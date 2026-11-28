# Image of the Angular app, in two stages:
# 1. build the app with Node.js, 2. serve the built files with nginx (Node.js is not kept)

FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration docker

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/taskmate/browser /usr/share/nginx/html
EXPOSE 80
