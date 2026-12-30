FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --legacy-peer-deps
COPY . .
# Same-origin build: empty API URL (the browser calls the page's own host) and
# the /api prefix that the ingress routes to the backend.
ARG VITE_API_URL=""
ARG VITE_API_PREFIX=/api
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_API_PREFIX=$VITE_API_PREFIX
RUN npm run build

# The unprivileged nginx image runs as user 101 (nginx), not root, keeps its pid and temp files in /tmp,
# and listens on 8080, so it needs no extra capability to bind.
FROM nginx/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
