FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src

# Not the all-powerful user: a break-in can do less harm
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]
