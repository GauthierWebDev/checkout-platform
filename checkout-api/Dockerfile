FROM node:24-alpine

WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile

COPY src ./src

USER node
EXPOSE 3000
CMD ["node", "--import", "tsx", "src/server.ts"]
