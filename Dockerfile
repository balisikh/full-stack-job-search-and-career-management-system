# PHP + Apache image for the career/ job search app.
# Used by Railway (and any Docker host) to run the PHP+MySQL application.
FROM php:8.3-apache

# PDO MySQL driver the app needs, plus a couple of common extensions.
RUN docker-php-ext-install pdo_mysql \
    && a2enmod rewrite headers

# App code.
WORKDIR /var/www/html
COPY . /var/www/html

# Writable uploads directory (kept out of git except for .gitkeep).
RUN mkdir -p /var/www/html/storage/uploads \
    && chown -R www-data:www-data /var/www/html/storage

# Apache serves the PHP app from career/ and listens on Railway's $PORT.
COPY deploy/career.apache.conf /etc/apache2/sites-available/000-default.conf
COPY deploy/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 8080
ENTRYPOINT ["entrypoint.sh"]
