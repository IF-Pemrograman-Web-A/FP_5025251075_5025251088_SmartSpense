FROM node:22 AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
ENV VITE_API_URL=/api/v1
RUN npm run build

FROM php:8.3-apache
RUN apt-get update && apt-get install -y unzip && docker-php-ext-install pdo_mysql && a2enmod rewrite
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html
COPY backend/ .
RUN composer install --no-dev --optimize-autoloader
COPY --from=web /web/dist/ public/
RUN sed -i 's#/var/www/html#/var/www/html/public#' /etc/apache2/sites-available/000-default.conf \
 && echo "DirectoryIndex index.html index.php" > /etc/apache2/conf-enabled/spa.conf \
 && chown -R www-data:www-data storage bootstrap/cache
COPY start.sh /start.sh
CMD ["sh", "/start.sh"]
