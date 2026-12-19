# 构建 Nextflux SPA，并用 Nginx 镜像封装前端资源与静态路由。

FROM node:20-bookworm-slim AS build

WORKDIR /app

# 依赖清单独立复制，源码变更时可复用依赖安装层。
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

# 清除基础镜像自带的欢迎页和错误页，避免它们占用 SPA 路由。
RUN rm /usr/share/nginx/html/index.html /usr/share/nginx/html/50x.html
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY nginx-static.conf /etc/nginx/nextflux-static.conf

EXPOSE 3000
