FROM node:20-alpine
WORKDIR /app
COPY apps/api/package.json apps/api/package-lock.json* ./
RUN npm install
COPY apps/api ./
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
