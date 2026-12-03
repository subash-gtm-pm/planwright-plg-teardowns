FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm test && npm run build
EXPOSE 4731
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4731"]
