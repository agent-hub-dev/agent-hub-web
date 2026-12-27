# ---- Build stage: install dependencies and build the static files ----
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build

WORKDIR /app

# The pnpm version comes from "packageManager" in package.json (Node 26 has no corepack)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global "$(node -p "require('./package.json').packageManager")"

# Dependencies first: this layer is cached until the lockfile changes
RUN pnpm install --frozen-lockfile

COPY . .

# Baked into the JavaScript at build time. Required: the build fails without it.
ARG VITE_API_URL
RUN pnpm build

# ---- Runtime stage: nginx as a non-root user, serving only the built files ----
FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

COPY nginx.conf /etc/nginx/conf.d/default.conf
# Its own folder, so the image's default pages (index.html, 50x.html) are never served
COPY --from=build /app/dist /srv/www

EXPOSE 8080
