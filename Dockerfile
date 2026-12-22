FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

WORKDIR /usr/share/nginx/html
COPY public/ ./public/
COPY index.html style.css style.min.css script.js landscape.js atmosphere.js miniature.js district.js image.jpeg robots.txt sitemap.xml ./

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
