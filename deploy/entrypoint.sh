#!/usr/bin/env bash
set -euo pipefail

# Railway (and most PaaS hosts) inject the public port via $PORT.
export APACHE_PORT="${PORT:-8080}"

# Make Apache listen on that port.
sed -ri "s/^Listen .*/Listen ${APACHE_PORT}/" /etc/apache2/ports.conf

# Map the database connection. The app reads CAREER_DB_* / MYSQL_*; Railway's
# MySQL plugin exposes MYSQLHOST / MYSQLPORT / MYSQLUSER / MYSQLPASSWORD / MYSQLDATABASE.
export MYSQL_HOST="${MYSQL_HOST:-${MYSQLHOST:-127.0.0.1}}"
export MYSQL_PORT="${MYSQL_PORT:-${MYSQLPORT:-3306}}"
export CAREER_DB_NAME="${CAREER_DB_NAME:-${MYSQLDATABASE:-railway}}"
export CAREER_DB_USER="${CAREER_DB_USER:-${MYSQLUSER:-root}}"
export CAREER_DB_PASSWORD="${CAREER_DB_PASSWORD:-${MYSQLPASSWORD:-}}"

# Create tables (and optionally seed) against the managed database.
php /var/www/html/deploy/migrate.php || echo "migrate.php reported an issue; continuing to boot Apache"

exec apache2-foreground
