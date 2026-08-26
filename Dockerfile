FROM nginx:alpine

# Copy custom nginx server configuration for content negotiation & 404s
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy all static website assets & machine-readable files
COPY . /usr/share/nginx/html/

EXPOSE 80
