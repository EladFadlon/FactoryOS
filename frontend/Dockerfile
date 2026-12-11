# Development image for the dashboard: runs the Vite dev server with hot reload.
# Not a production image (no build step, no static file server).
FROM node:26-alpine

WORKDIR /app

# Install dependencies first. Docker caches this layer, so `npm ci` runs again
# only when package.json or package-lock.json change.
COPY package.json package-lock.json ./
RUN npm ci

# The source code. With docker compose this is replaced by a live mount of
# ./frontend, so edits on the Mac show up in the container at once.
COPY . .

# Listen on all network interfaces, so the Mac can reach the server in the container.
ENV HOST=0.0.0.0
EXPOSE 5173

CMD ["npm", "run", "dev"]
