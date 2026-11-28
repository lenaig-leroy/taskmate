# Image of the API: Node.js with the production dependencies only

FROM node:26-alpine

WORKDIR /app

# Dependencies first: Docker reuses this layer as long as package*.json don't change
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Never run as root inside the container
USER node

EXPOSE 3000
CMD ["node", "server.js"]
