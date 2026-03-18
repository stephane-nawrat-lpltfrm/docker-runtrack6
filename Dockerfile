FROM node:20-slim
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodeapp
WORKDIR /app
COPY package.json ./
RUN npm install
ENV NODE_ENV=production
COPY server.js ./
USER nodeapp
EXPOSE 3000
CMD ["npm", "start"]
