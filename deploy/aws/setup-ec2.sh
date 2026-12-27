#!/usr/bin/env bash
set -euo pipefail

if [[ ${EUID} -ne 0 ]]; then
    echo "Ejecuta este script con sudo." >&2
    exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get upgrade -y
apt-get install -y ca-certificates curl gnupg nginx openjdk-21-jre-headless openssl

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
ubuntu_codename=$(. /etc/os-release && printf '%s' "$VERSION_CODENAME")
printf 'deb [arch=%s signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu %s stable\n' \
    "$(dpkg --print-architecture)" "$ubuntu_codename" > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

systemctl enable --now docker nginx
getent group credit-validation >/dev/null || groupadd --system credit-validation
id credit-validation >/dev/null 2>&1 || useradd --system --gid credit-validation --home-dir /opt/credit-validation --shell /usr/sbin/nologin credit-validation
install -d -o root -g root -m 0755 /opt/credit-validation/releases /opt/credit-validation/infra
install -d -o credit-validation -g credit-validation -m 0750 /var/log/credit-validation
install -d -o root -g credit-validation -m 0750 /etc/credit-validation

if [[ ! -e /etc/credit-validation/mysql.env && ! -e /etc/credit-validation/backend.env ]]; then
    mysql_password=$(openssl rand -hex 32)
    root_password=$(openssl rand -hex 32)
    umask 077
    printf 'MYSQL_DATABASE=credit_validation\nMYSQL_USER=credit_user\nMYSQL_PASSWORD=%s\nMYSQL_ROOT_PASSWORD=%s\n' \
        "$mysql_password" "$root_password" > /etc/credit-validation/mysql.env
    printf 'DB_URL=jdbc:mysql://127.0.0.1:3306/credit_validation?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC\nDB_USERNAME=credit_user\nDB_PASSWORD=%s\nSERVER_ADDRESS=127.0.0.1\nPORT=8080\nCORS_ALLOWED_ORIGINS=http://127.0.0.1:18080\nLOGGING_FILE_NAME=/var/log/credit-validation/backend.log\n' \
        "$mysql_password" > /etc/credit-validation/backend.env
    chown root:root /etc/credit-validation/mysql.env
    chmod 0600 /etc/credit-validation/mysql.env
    chown root:credit-validation /etc/credit-validation/backend.env
    chmod 0640 /etc/credit-validation/backend.env
elif [[ ! -s /etc/credit-validation/mysql.env || ! -s /etc/credit-validation/backend.env ]]; then
    echo "Hay una configuración parcial en /etc/credit-validation; no se regeneraron credenciales." >&2
    exit 1
fi

install -d -o credit-validation -g credit-validation -m 0750 /var/lib/credit-validation

if ! swapon --noheadings --show=NAME | grep -qx '/swapfile'; then
    if [[ ! -e /swapfile ]]; then
        fallocate -l 1G /swapfile
        chmod 0600 /swapfile
        mkswap /swapfile >/dev/null
    fi
    swapon /swapfile
fi
if ! grep -qE '^[[:space:]]*/swapfile[[:space:]]' /etc/fstab; then
    printf '/swapfile none swap sw 0 0\n' >> /etc/fstab
fi

java -version
docker --version
docker compose version
nginx -v
swapon --show
df -h /
