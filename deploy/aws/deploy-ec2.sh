#!/usr/bin/env bash
set -euo pipefail

script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
repo_root=$(cd -- "$script_dir/../.." && pwd)
host=${EC2_HOST:?Set EC2_HOST to the EC2 public hostname or IP}
remote_user=${EC2_USER:-ubuntu}
remote="$remote_user@$host"
ssh_key=${SSH_KEY:?Set SSH_KEY to the local private-key path}
ssh_opts=(-i "$ssh_key" -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=15)

if [[ ! -r $ssh_key ]]; then
    echo "No se puede usar la identidad SSH configurada: $ssh_key" >&2
    exit 1
fi
if [[ -n ${JAVA_HOME:-} ]]; then
    PATH="$JAVA_HOME/bin:$PATH"
    export PATH
fi
if ! java -version 2>&1 | grep -Eq 'version "(2[1-9]|[3-9][0-9])'; then
    echo "Configura JAVA_HOME/PATH con Java 21 o posterior antes del despliegue." >&2
    exit 1
fi

(
    cd "$repo_root/backend"
    ./mvnw verify
)
(
    cd "$repo_root/frontend"
    npm ci
    npm test -- --reporter=dot
    VITE_API_BASE_URL= npm run build
)

release_id=$(date -u +%Y%m%dT%H%M%SZ)
stage=$(mktemp -d)
mkdir -p "$stage/backend" "$stage/frontend" "$stage/infra"
cp "$repo_root/backend/target/credit-validation-0.0.1-SNAPSHOT.jar" "$stage/backend/app.jar"
cp -a "$repo_root/frontend/dist/." "$stage/frontend/"
cp "$script_dir/compose.yaml" "$script_dir/nginx.conf" \
    "$script_dir/credit-validation.service" "$script_dir/backend-logrotate" "$stage/infra/"
tar -czf "$stage/release.tar.gz" -C "$stage" backend frontend infra

scp "${ssh_opts[@]}" "$script_dir/setup-ec2.sh" "$remote:/tmp/credit-validation-setup.sh"
ssh "${ssh_opts[@]}" "$remote" 'sudo bash /tmp/credit-validation-setup.sh'
scp "${ssh_opts[@]}" "$stage/release.tar.gz" "$remote:/tmp/credit-validation-release.tar.gz"
scp "${ssh_opts[@]}" "$script_dir/activate-release.sh" "$remote:/tmp/credit-validation-activate.sh"
ssh "${ssh_opts[@]}" "$remote" \
    "sudo bash /tmp/credit-validation-activate.sh '$release_id' /tmp/credit-validation-release.tar.gz"

printf 'Release desplegado: %s\n' "$release_id"
