FROM node:20-bullseye AS base

WORKDIR /app

COPY package.json ./
RUN npm install

COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

RUN npm run prisma:generate

EXPOSE 3000

CMD ["npm", "run", "dev"]
