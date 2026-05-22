# Lightweight single-stage build for low-RAM hosts (e.g. Azure B2ats_v2)
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server ./server
COPY public ./public
RUN mkdir -p data
EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "server/index.js"]
