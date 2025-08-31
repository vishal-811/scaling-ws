FROM node:21-slim as builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

RUN npm install -g pnpm 
RUN pnpm install --frozen-lockfile 

COPY . .

RUN pnpm run build

FROM node:21-slim as runner
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
CMD ["node", "dist/index.js"]