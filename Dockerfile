FROM nginx:alpine

# Copy custom nginx server configuration from docker/
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copy all static website assets & machine-readable files from public/
COPY public/ /usr/share/nginx/html/

EXPOSE 80
