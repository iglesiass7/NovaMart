FROM node:24-alpine AS build

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN corepack enable
RUN pnpm install --frozen-lockfile

COPY index.html ./
COPY src ./src
COPY public ./public

# Opcional: --build-arg VITE_NOVAMART_AGENT_ID=agent_... (no es un secreto).
ARG VITE_NOVAMART_AGENT_ID
ENV VITE_NOVAMART_AGENT_ID=$VITE_NOVAMART_AGENT_ID
RUN pnpm build

FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
