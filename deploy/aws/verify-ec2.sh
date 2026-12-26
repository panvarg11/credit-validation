#!/usr/bin/env bash
set -euo pipefail

host=${EC2_HOST:?Set EC2_HOST to the EC2 public hostname or IP}
remote_user=${EC2_USER:-ubuntu}
remote="$remote_user@$host"
ssh_key=${SSH_KEY:?Set SSH_KEY to the local private-key path}

ssh -i "$ssh_key" -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=15 "$remote" 'bash -s' <<'REMOTE'
set -euo pipefail
root=/opt/credit-validation

printf 'host='; hostname
printf 'os='; . /etc/os-release; printf '%s %s\n' "$NAME" "$VERSION_ID"
printf 'java='; java -version 2>&1 | head -1
printf 'docker='; docker --version
printf 'compose='; docker compose version --short
printf 'nginx='; nginx -v 2>&1
printf '\nservices:\n'
systemctl is-active docker nginx credit-validation
printf '\nmysql:\n'
sudo docker compose --env-file /etc/credit-validation/mysql.env -f "$root/infra/compose.yaml" ps
printf '\nresources:\n'
free -h
df -h /
swapon --show
printf '\nlisteners:\n'
sudo ss -lntp | grep -E ':(22|80|3306|8080)[[:space:]]'
if sudo ss -lntH | grep -Eq '(^|[[:space:]])(0\.0\.0\.0:80|\[::\]:80|0\.0\.0\.0:3306|\[::\]:3306|0\.0\.0\.0:8080|\[::\]:8080)([[:space:]]|$)'; then
    echo 'Se detectó un puerto de aplicación enlazado públicamente.' >&2
    exit 1
fi

printf '\nhttp_checks:\n'
for path in / /register /records /api/catalogs/departments /v3/api-docs; do
    code=$(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1$path")
    printf '%s %s\n' "$code" "$path"
    [[ $code == 200 ]]
done
department_count=$(curl -fsS http://127.0.0.1/api/catalogs/departments | python3 -c 'import json,sys; print(len(json.load(sys.stdin)))')
api_operation_count=$(curl -fsS http://127.0.0.1/v3/api-docs | python3 -c 'import json,sys; d=json.load(sys.stdin); print(sum(len([m for m in ops if m in {"get","post","put","delete","patch"}]) for ops in d["paths"].values()))')
printf 'departments=%s\napi_operations=%s\n' "$department_count" "$api_operation_count"
[[ $department_count == 33 && $api_operation_count == 15 ]]
record_counts=$(sudo docker compose --env-file /etc/credit-validation/mysql.env -f "$root/infra/compose.yaml" exec --interactive=false -T mysql \
    sh -c 'MYSQL_PWD="$MYSQL_PASSWORD" mysql --protocol=TCP -h 127.0.0.1 -u "$MYSQL_USER" "$MYSQL_DATABASE" -Nse "SELECT (SELECT COUNT(*) FROM people), (SELECT COUNT(*) FROM credit_applications)"')
read -r people_count application_count <<< "$record_counts"
printf 'remaining_people=%s\nremaining_applications=%s\n' "$people_count" "$application_count"
[[ $people_count == 0 && $application_count == 0 ]]
REMOTE
