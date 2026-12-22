#!/bin/sh
set -e
sed -i "s/Listen 80/Listen ${PORT:-80}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT:-80}>/" /etc/apache2/sites-available/000-default.conf
php artisan migrate --force
if [ "$SEED_DEMO" = "true" ]; then php artisan db:seed --force; fi
php artisan storage:link || true
php artisan config:cache
chown -R www-data:www-data storage bootstrap/cache
su www-data -s /bin/sh -c "php artisan schedule:work" &
exec apache2-foreground
