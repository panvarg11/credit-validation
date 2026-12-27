#!/usr/bin/env bash
set -euo pipefail

if [[ ${EUID} -ne 0 || $# -ne 2 ]]; then
    echo "Uso: sudo bash activate-release.sh RELEASE_ID ARCHIVE" >&2
    exit 2
fi

release_id=$1
archive=$2
if [[ ! $release_id =~ ^[0-9]{8}T[0-9]{6}Z$ || ! -f $archive ]]; then
    echo "Identificador o archivo de release inválido." >&2
    exit 2
fi

root=/opt/credit-validation
release_dir="$root/releases/$release_id"
install -d -o root -g root -m 0755 "$release_dir" "$root/infra"
tar -xzf "$archive" -C "$release_dir"
test -s "$release_dir/backend/app.jar"
test -s "$release_dir/frontend/index.html"
test -s "$release_dir/infra/compose.yaml"

# Keep the existing private database settings and enforce the documented SSH-tunnel origin.
backend_env=/etc/credit-validation/backend.env
if grep -q '^CORS_ALLOWED_ORIGINS=' "$backend_env"; then
    sed -i 's|^CORS_ALLOWED_ORIGINS=.*$|CORS_ALLOWED_ORIGINS=http://127.0.0.1:18080|' "$backend_env"
else
    printf '\nCORS_ALLOWED_ORIGINS=http://127.0.0.1:18080\n' >> "$backend_env"
fi

chown -R root:root "$release_dir"
chmod -R go-w "$release_dir"
install -o root -g root -m 0644 "$release_dir/infra/compose.yaml" "$root/infra/compose.yaml"
install -o root -g root -m 0644 "$release_dir/infra/nginx.conf" /etc/nginx/sites-available/credit-validation
install -o root -g root -m 0644 "$release_dir/infra/credit-validation.service" /etc/systemd/system/credit-validation.service
install -o root -g root -m 0644 "$release_dir/infra/backend-logrotate" /etc/logrotate.d/credit-validation

if [[ -L /etc/nginx/sites-enabled/default ]]; then
    unlink /etc/nginx/sites-enabled/default
fi
ln -sfn /etc/nginx/sites-available/credit-validation /etc/nginx/sites-enabled/credit-validation
ln -sfn "$release_dir" "$root/current"

docker compose --env-file /etc/credit-validation/mysql.env -f "$root/infra/compose.yaml" up -d
systemctl daemon-reload
systemctl enable credit-validation
systemctl restart credit-validation
nginx -t
systemctl restart nginx

for attempt in $(seq 1 60); do
    if curl -fsS http://127.0.0.1:8080/api/catalogs/departments >/dev/null && \
       curl -fsS http://127.0.0.1/api/catalogs/departments >/dev/null; then
        break
    fi
    if [[ $attempt -eq 60 ]]; then
        systemctl --no-pager --full status credit-validation || true
        docker compose --env-file /etc/credit-validation/mysql.env -f "$root/infra/compose.yaml" ps || true
        exit 1
    fi
    sleep 2
done

docker compose --env-file /etc/credit-validation/mysql.env -f "$root/infra/compose.yaml" ps
systemctl --no-pager --full status credit-validation nginx docker
ss -lntp
