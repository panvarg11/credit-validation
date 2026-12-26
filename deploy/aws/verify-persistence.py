#!/usr/bin/env python3
"""Verify MySQL persistence across a real Spring Boot service restart."""

import json
import os
import subprocess
import time
import urllib.error
import urllib.request
import uuid

base_url = os.environ.get("DEPLOYMENT_BASE_URL", "http://127.0.0.1:18080").rstrip("/")
host = os.environ.get("EC2_HOST")
if not host:
    raise SystemExit("Define EC2_HOST con el nombre público o IP de la instancia EC2.")
remote_user = os.environ.get("EC2_USER", "ubuntu")
ssh_key = os.environ.get("SSH_KEY")
if not ssh_key:
    raise SystemExit("Define SSH_KEY con la ruta a la clave SSH local.")


def request(method, path, payload=None):
    body = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(
        f"{base_url}{path}",
        data=body,
        method=method,
        headers={"Accept": "application/json", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            content = response.read()
            return response.status, json.loads(content) if content else None
    except urllib.error.HTTPError as error:
        return error.code, None


person_id = None
application_id = None
report = {"result": "failed", "records": {}}
try:
    status, person = request(
        "POST",
        "/api/people",
        {
            "documentType": "PAS",
            "documentNumber": f"AWS{uuid.uuid4().hex[:12].upper()}",
            "firstName": "Persistencia",
            "lastName": "Ficticia",
            "birthDate": "1990-04-12",
            "address": "Calle 10 # 2-30",
            "departmentCode": "11",
            "municipalityCode": "11001",
            "maritalStatus": "SINGLE",
            "postalCode": "110111",
        },
    )
    if status != 201:
        raise RuntimeError(f"El alta de persona respondió HTTP {status}.")
    person_id = person["id"]

    status, application = request(
        "POST",
        "/api/applications",
        {
            "personId": person_id,
            "monthlyIncome": 3000000,
            "monthlyExpenses": 1200000,
            "dependents": 1,
            "requestedAmount": 8000000,
        },
    )
    if status != 201:
        raise RuntimeError(f"El alta de solicitud respondió HTTP {status}.")
    application_id = application["id"]

    subprocess.run(
        [
            "ssh",
            "-i",
            ssh_key,
            "-o",
            "BatchMode=yes",
            "-o",
            "StrictHostKeyChecking=yes",
            "-o",
            "ConnectTimeout=15",
            f"{remote_user}@{host}",
            "sudo docker compose --env-file /etc/credit-validation/mysql.env -f /opt/credit-validation/infra/compose.yaml restart mysql && "
            "sudo docker compose --env-file /etc/credit-validation/mysql.env -f /opt/credit-validation/infra/compose.yaml up -d --wait && "
            "sudo systemctl restart credit-validation",
        ],
        check=True,
        timeout=30,
        stdout=subprocess.DEVNULL,
    )

    deadline = time.monotonic() + 60
    while True:
        try:
            person_status, persisted_person = request("GET", f"/api/people/{person_id}")
            app_status, persisted_application = request("GET", f"/api/applications/{application_id}")
            if person_status == 200 and app_status == 200:
                break
        except (TimeoutError, urllib.error.URLError):
            pass
        if time.monotonic() >= deadline:
            raise RuntimeError("El Backend no volvió a estar disponible después del reinicio.")
        time.sleep(2)

    if persisted_person["firstName"] != "Persistencia" or persisted_application["person"]["id"] != person_id:
        raise RuntimeError("Los registros consultados tras el reinicio no coinciden con los datos sintéticos.")

    report = {
        "result": "passed",
        "restart": ["mysql Docker container", "credit-validation.service"],
        "records": {
            "person": {"id": person_id, "httpAfterRestart": person_status},
            "application": {"id": application_id, "httpAfterRestart": app_status},
        },
        "cleanup": "pending",
    }
finally:
    if application_id:
        status, _ = request("DELETE", f"/api/applications/{application_id}")
        if report["result"] == "passed" and status != 204:
            report["result"] = "failed"
            report["cleanup"] = f"La solicitud respondió HTTP {status}."
    if person_id:
        status, _ = request("DELETE", f"/api/people/{person_id}")
        if report["result"] == "passed" and status != 204:
            report["result"] = "failed"
            report["cleanup"] = f"La persona respondió HTTP {status}."
    if report["result"] == "passed":
        report["cleanup"] = "passed"

print(json.dumps(report, ensure_ascii=False, indent=2))
if report["result"] != "passed":
    raise SystemExit(1)
