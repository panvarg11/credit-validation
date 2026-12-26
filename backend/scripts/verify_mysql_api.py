#!/usr/bin/env python3
"""Real-MySQL API verification. Uses only Python's standard library and fictitious records."""
import concurrent.futures
import csv
import datetime as dt
import json
import os
import sys
import time
import urllib.error
import urllib.request
import uuid
from zoneinfo import ZoneInfo

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:8080").rstrip("/")
STATE_FILE = os.environ.get("VERIFY_STATE_FILE", "/tmp/credit-validation-mysql-verification.json")
CATALOG_FILE = os.path.join(os.path.dirname(__file__), "../src/main/resources/catalogs/divipola-2026.csv")
created_people = set()
created_apps = set()
results = []
token = uuid.uuid4().hex[:10].upper()
serial = 0


def call(method, path, body=None):
    payload = None if body is None else json.dumps(body, ensure_ascii=False).encode()
    request = urllib.request.Request(BASE + path, data=payload, method=method,
                                     headers={"Content-Type": "application/json", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read()
            return response.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw = error.read()
        return error.code, json.loads(raw) if raw else None


def check(name, condition, detail=""):
    if not condition:
        raise AssertionError(f"{name}: {detail or 'condición no satisfecha'}")
    results.append(name)
    print(f"PASS {name}")


def expect(method, path, expected, body=None):
    status, response = call(method, path, body)
    check(f"{method} {path} -> {expected}", status == expected, f"recibido {status}: {response}")
    return response


def next_document(kind="CC"):
    global serial
    serial += 1
    return ("0" + str((int(token[:8], 16) + serial) % 1_000_000_000)).zfill(10) if kind in ("CC", "CE") else f"T{token}{serial:04d}"


def person_payload(**changes):
    global serial
    serial += 1
    data = {"documentType": "CC", "documentNumber": str((int(token[:8], 16) + serial) % 1_000_000_000).zfill(10),
            "firstName": " Ana   María ", "lastName": "Pérez O’Neil", "birthDate": "1990-04-12",
            "address": "Calle 10 # 2-30", "departmentCode": "11", "municipalityCode": "11001",
            "maritalStatus": "SINGLE", "postalCode": None}
    data.update(changes)
    return data


def create_person(**changes):
    status, body = call("POST", "/api/people", person_payload(**changes))
    if status == 201:
        created_people.add(body["id"])
    return status, body


def create_application(person_id, **changes):
    data = {"personId": person_id, "monthlyIncome": 1_000_000, "monthlyExpenses": 1_200_000,
            "dependents": 1, "requestedAmount": 5_000_000}
    data.update(changes)
    status, body = call("POST", "/api/applications", data)
    if status == 201:
        created_apps.add(body["id"])
    return status, body


def test_catalogs_and_openapi():
    schema = expect("GET", "/v3/api-docs", 200)
    operations = sum(1 for path in schema["paths"].values() for method in path if method.lower() in {"get", "post", "put", "delete"})
    check("OpenAPI publica 15 operaciones", operations == 15, f"recibidas {operations}")
    departments = expect("GET", "/api/catalogs/departments", 200)
    municipalities = expect("GET", "/api/catalogs/departments/11/municipalities", 200)
    statuses = expect("GET", "/api/catalogs/marital-statuses", 200)
    document_types = expect("GET", "/api/catalogs/document-types", 200)
    check("Catálogo incluye 33 departamentos", len(departments) == 33)
    rows = [row for d in departments for row in expect("GET", f"/api/catalogs/departments/{d['code']}/municipalities", 200)]
    check("Catálogo expone exclusivamente los 1.103 registros Municipio", len(rows) == 1103)
    check("Bogotá D.C. está en DIVIPOLA", any(item["code"] == "11001" for item in municipalities))
    check("Catálogo civil tiene seis valores", len(statuses) == 6)
    check("Catálogo documental es CC/CE/PPT/PAS", {item["code"] for item in document_types} == {"CC", "CE", "PPT", "PAS"})
    check("Códigos municipales tienen cinco dígitos y prefijo departamental",
          all(len(row["code"]) == 5 and row["code"].isdigit() and row["code"][:2] == row["departmentCode"] for row in rows))
    with open(CATALOG_FILE, encoding="utf-8", newline="") as file:
        source = list(csv.DictReader(file))
    excluded = [row for row in source if row["division_type"] != "Municipio"]
    exposed_codes = {row["code"] for row in rows}
    check("Fuente conserva 18 áreas no municipalizadas y una isla", len(excluded) == 19 and
          sum(row["division_type"] == "Área no municipalizada" for row in excluded) == 18 and
          sum(row["division_type"] == "Isla" for row in excluded) == 1)
    check("Ningún código excluido aparece en catálogos", all(row["municipality_code"] not in exposed_codes for row in excluded))
    check("San Andrés Isla se excluye del endpoint municipal", "88001" not in exposed_codes)
    check("Bogotá D.C. está clasificada y expuesta como Municipio", any(item["code"] == "11001" for item in rows))
    for row in excluded:
        result, body = create_person(municipalityCode=row["municipality_code"], departmentCode=row["department_code"])
        check(f"API rechaza división excluida {row['municipality_code']} ({row['division_type']})",
              result == 400 and body.get("status") == 400)


def test_person_rules_and_crud():
    status, person = create_person(documentNumber="0000123456")
    check("Crear persona conserva ceros y normaliza espacios", status == 201 and person["documentNumber"] == "0000123456" and person["firstName"] == "Ana María")
    pid = person["id"]
    check("Consultar listado de personas", any(p["id"] == pid for p in expect("GET", "/api/people", 200)))
    check("Consultar persona individual", expect("GET", f"/api/people/{pid}", 200)["id"] == pid)
    update = {"firstName": "Lucía", "lastName": "Pérez O’Neil", "birthDate": "1990-04-12", "address": "Carrera 8 # 12-30",
              "departmentCode": "11", "municipalityCode": "11001", "maritalStatus": "MARRIED", "postalCode": "110111"}
    changed = expect("PUT", f"/api/people/{pid}", 200, update)
    check("Actualizar campos permitidos de persona", changed["firstName"] == "Lucía" and changed["maritalStatus"] == "MARRIED")
    immutable = dict(update, documentType="PAS", documentNumber="CHANGED999")
    error = expect("PUT", f"/api/people/{pid}", 400, immutable)
    check("Identificación de persona es inmutable y error estructurado", error.get("status") == 400 and error.get("message"))
    unchanged = expect("GET", f"/api/people/{pid}", 200)
    check("PUT rechazado no cambia identificación", unchanged["documentType"] == "CC" and unchanged["documentNumber"] == "0000123456")
    error = expect("POST", "/api/people", 400, {"documentType": "CC", "documentNumber": "99999999", "firstName": "X", "lastName": "Y",
                                           "birthDate": "1990-01-01", "address": "Calle 1", "departmentCode": "05",
                                           "municipalityCode": "11001", "maritalStatus": "SINGLE"})
    check("Municipio de otro departamento rechazado", error.get("status") == 400 and "pertenece" in error.get("message", ""))
    status, duplicate = create_person(documentNumber="0000123456")
    check("Identificación duplicada da HTTP 409", status == 409 and duplicate.get("status") == 409)
    status, passport = create_person(documentType="PAS", documentNumber="abcde")
    check("Pasaporte se normaliza a mayúsculas", status == 201 and passport["documentNumber"] == "ABCDE")
    status, duplicate_passport = create_person(documentType="PAS", documentNumber="AbCdE")
    check("Unicidad de pasaporte no distingue mayúsculas", status == 409 and duplicate_passport.get("status") == 409)
    status, other_type = create_person(documentType="CE", documentNumber="0000123456")
    check("Unicidad documental incluye el tipo", status == 201)


def test_person_validation_matrix():
    required_person = ["documentType", "documentNumber", "firstName", "lastName", "birthDate", "address",
                       "departmentCode", "municipalityCode", "maritalStatus"]
    for field in required_person:
        payload = person_payload()
        payload.pop(field)
        status, _ = call("POST", "/api/people", payload)
        check(f"Campo Person obligatorio: {field}", status == 400)
    payload = person_payload()
    payload.pop("postalCode")
    status, _ = create_person(**payload)
    check("PostalCode es el único campo Person opcional", status == 201)
    today = dt.datetime.now(ZoneInfo("America/Bogota")).date()
    valid_ages = [(today.replace(year=today.year - 18), "edad mínima"), (today.replace(year=today.year - 120), "edad máxima")]
    for birthday, label in valid_ages:
        status, body = create_person(birthDate=birthday.isoformat())
        check(f"Aceptar {label}", status == 201, str(body))
    invalid_dates = [today.replace(year=today.year - 17), today.replace(year=today.year - 121), today + dt.timedelta(days=1)]
    for birthday in invalid_dates:
        status, _ = create_person(birthDate=birthday.isoformat())
        check(f"Rechazar fecha inválida {birthday}", status == 400)
    formats = [("CC", "1", True), ("CC", "1234567890", True), ("CC", "12345678901", False),
               ("CE", "1", True), ("CE", "1234567890", True), ("CE", "12345678901", False),
               ("PPT", "1234567", True), ("PPT", "123456", False), ("PPT", "12345678", False),
               ("PAS", token[:4] + "A", True), ("PAS", token * 2, True), ("PAS", token[:4], False), ("PAS", token * 2 + "A", False)]
    for kind, number, valid in formats:
        status, _ = create_person(documentType=kind, documentNumber=number)
        check(f"Formato {kind}/{len(number)}", status == (201 if valid else 400))
    status, _ = create_person(documentNumber="")
    check("Rechazar número de documento vacío", status == 400)
    status, _ = create_person(documentType="PPT", documentNumber="0123456")
    check("PPT conserva ceros a la izquierda", status == 201)
    status, _ = create_person(documentType="PAS", documentNumber="AB-123")
    check("Pasaporte rechaza caracteres no alfanuméricos", status == 400)
    for value, valid in [("A", True), ("N" * 100, True), ("N" * 101, False), ("José O'Neil-Muñoz", True),
                         ("Ana 2", False), ("Ana🙂", False), ("", False), ("Ana\nMaría", False)]:
        status, _ = create_person(firstName=value)
        check(f"Validación de nombre longitud={len(value)}", status == (201 if valid else 400))
    status, _ = create_person(lastName="Pérez 2")
    check("Apellido aplica validación de nombre", status == 400)
    for address, valid in [("Calle", True), ("A" * 200, True), ("Call", False), ("A" * 201, False), ("Calle <script>", False)]:
        status, _ = create_person(address=address)
        check(f"Validación de dirección longitud={len(address)}", status == (201 if valid else 400))
    for postal, valid in [(None, True), ("", True), ("012345", True), ("12345", False), ("1234567", False), ("12A456", False)]:
        status, _ = create_person(postalCode=postal)
        check(f"Validación de código postal {postal}", status == (201 if valid else 400))
    for status_value in ["SINGLE", "MARRIED", "COMMON_LAW", "DIVORCED", "WIDOWED", "SEPARATED"]:
        status, _ = create_person(maritalStatus=status_value)
        check(f"Estado civil {status_value}", status == 201)
    status, _ = create_person(documentType="TI")
    check("Rechazar tipo TI", status == 400)
    status, _ = create_person(departmentCode="99", municipalityCode="11001")
    check("Rechazar relación municipio/departamento no válida", status == 400)
    status, _ = create_person(departmentCode="00")
    check("Rechazar departamento inexistente", status == 400)
    status, _ = create_person(municipalityCode="99999")
    check("Rechazar municipio inexistente", status == 400)
    update_person = create_person()
    check("Crear persona para probar actualización territorial", update_person[0] == 201)
    if update_person[0] == 201:
        pid = update_person[1]["id"]
        with open(CATALOG_FILE, encoding="utf-8", newline="") as file:
            excluded = [row for row in csv.DictReader(file) if row["division_type"] != "Municipio"]
        for row in excluded:
            invalid_update = {"firstName": "Ana", "lastName": "Prueba", "birthDate": "1990-01-01", "address": "Calle 12 # 3-40",
                              "departmentCode": row["department_code"], "municipalityCode": row["municipality_code"],
                              "maritalStatus": "SINGLE", "postalCode": None}
            result, body = call("PUT", f"/api/people/{pid}", invalid_update)
            check(f"API rechaza división excluida {row['municipality_code']} durante actualización directa",
                  result == 400 and body.get("status") == 400)
        expect("DELETE", f"/api/people/{pid}", 204)


def test_application_rules_and_crud():
    status, person = create_person()
    check("Crear persona base para solicitud", status == 201)
    pid = person["id"]
    valid_application = {"personId": pid, "monthlyIncome": 1, "monthlyExpenses": 1, "dependents": 0, "requestedAmount": 1}
    for field in list(valid_application):
        payload = dict(valid_application)
        payload.pop(field)
        status, _ = call("POST", "/api/applications", payload)
        check(f"Campo CreditApplication obligatorio: {field}", status == 400)
    status, app = create_application(pid)
    check("Crear solicitud acepta egresos mayores que ingresos y fija ACTIVE", status == 201 and app["status"] == "ACTIVE" and app["monthlyExpenses"] > app["monthlyIncome"])
    aid = app["id"]
    expect("GET", "/api/applications/999999999", 404)
    expect("GET", "/api/people/999999999", 404)
    check("Listar solicitudes", any(a["id"] == aid for a in expect("GET", "/api/applications", 200)))
    check("Consultar solicitud individual", expect("GET", f"/api/applications/{aid}", 200)["person"]["id"] == pid)
    for key, value, valid in [("monthlyIncome", 0, True), ("monthlyIncome", 1_000_000_000, True),
                              ("monthlyIncome", -0.01, False), ("monthlyIncome", 1_000_000_000.01, False),
                              ("monthlyIncome", 1.001, False),
                              ("monthlyExpenses", 0, True), ("monthlyExpenses", 1_000_000_000, True),
                              ("monthlyExpenses", -1, False), ("monthlyExpenses", 1_000_000_001, False),
                              ("monthlyExpenses", 1.001, False),
                              ("dependents", 0, True), ("dependents", 50, True), ("dependents", -1, False), ("dependents", 51, False),
                              ("requestedAmount", 1, True), ("requestedAmount", 10_000_000_000, True),
                              ("requestedAmount", 0, False), ("requestedAmount", 10_000_000_001, False),
                              ("requestedAmount", 1.001, False)]:
        data = {"monthlyIncome": 100, "monthlyExpenses": 200, "dependents": 0, "requestedAmount": 1}
        data[key] = value
        status, body = call("PUT", f"/api/applications/{aid}", data)
        check(f"Regla de solicitud {key}={value}", status == (200 if valid else 400), str(body))
    updated = expect("PUT", f"/api/applications/{aid}", 200,
                     {"monthlyIncome": 2_000_000, "monthlyExpenses": 2_500_000, "dependents": 2, "requestedAmount": 6_000_000})
    check("Actualizar datos financieros", updated["dependents"] == 2 and updated["status"] == "ACTIVE")
    error = expect("PUT", f"/api/applications/{aid}", 400,
                   {"monthlyIncome": 1, "monthlyExpenses": 1, "dependents": 0, "requestedAmount": 1,
                    "personId": 999999, "status": "COMPLETED"})
    check("Persona asociada y estado de solicitud son inmutables", error.get("status") == 400)
    unchanged = expect("GET", f"/api/applications/{aid}", 200)
    check("Rechazo de propiedades inmutables no modifica solicitud", unchanged["person"]["id"] == pid and unchanged["status"] == "ACTIVE")
    status, body = create_application(999999999)
    check("Solicitud exige persona existente y rollback 404", status == 404 and body.get("status") == 404)
    expect("DELETE", f"/api/people/{pid}", 409)
    expect("DELETE", f"/api/applications/{aid}", 204)
    expect("DELETE", "/api/applications/999999999", 404)
    check("Eliminar solicitud conserva persona", expect("GET", f"/api/people/{pid}", 200)["id"] == pid)
    status, second = create_application(pid)
    check("Se permite nueva solicitud luego de eliminar la anterior", status == 201)
    created_apps.add(second["id"])
    return pid, second["id"]


def test_concurrency_and_integrity():
    same = person_payload(documentType="PAS", documentNumber=f"C{token}SAME")
    def create_same_person(_): return call("POST", "/api/people", same)
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        responses = list(pool.map(create_same_person, range(12)))
    created = [body for status, body in responses if status == 201]
    check("Concurrencia identificación: exactamente un POST crea Person", len(created) == 1, str([s for s, _ in responses]))
    check("Concurrencia identificación: los demás reciben 409", sum(s == 409 for s, _ in responses) == 11)
    pid = created[0]["id"]
    created_people.add(pid)
    check("Persistencia: una sola fila para tipo/documento concurrente",
          sum(p["documentType"] == "PAS" and p["documentNumber"] == same["documentNumber"] for p in expect("GET", "/api/people", 200)) == 1)

    def create_same_app(_): return create_application(pid)
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        responses = list(pool.map(create_same_app, range(12)))
    apps = [body for status, body in responses if status == 201]
    check("Concurrencia solicitud: exactamente una creación activa gana", len(apps) == 1, str([s for s, _ in responses]))
    check("Concurrencia solicitud: perdedoras reciben 409", sum(s == 409 for s, _ in responses) == 11)
    aid = apps[0]["id"]
    created_apps.add(aid)
    check("Rollback concurrente no deja solicitudes extra", sum(a["person"]["id"] == pid for a in expect("GET", "/api/applications", 200)) == 1)

    race_status, race_person = create_person()
    check("Preparar carrera FK", race_status == 201)
    barrier = __import__("threading").Barrier(2)
    def create_during_delete():
        barrier.wait()
        return create_application(race_person["id"])
    def delete_during_create():
        barrier.wait()
        return call("DELETE", f"/api/people/{race_person['id']}")
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        f_app = pool.submit(create_during_delete)
        f_delete = pool.submit(delete_during_create)
        app_result, delete_result = f_app.result(), f_delete.result()
    app_status, app_body = app_result
    delete_status, _ = delete_result
    check("Carrera de integridad referencial termina en estado consistente",
          (app_status == 201 and delete_status == 409) or (app_status == 404 and delete_status == 204),
          f"application={app_status}; person-delete={delete_status}")
    if app_status == 201:
        created_apps.add(app_body["id"])
    if delete_status != 204:
        created_people.add(race_person["id"])


def test_bulk_delete_and_preserve_people():
    people = []
    for _ in range(2):
        status, person = create_person()
        check("Crear persona para borrado masivo", status == 201)
        people.append(person)
        status, app = create_application(person["id"])
        check("Crear solicitud para borrado masivo", status == 201)
        created_apps.add(app["id"])
    result = expect("DELETE", "/api/applications", 200)
    check("Borrado masivo informa cantidad", result.get("deletedCount", 0) >= 2)
    check("Borrado masivo conserva personas", all(call("GET", f"/api/people/{p['id']}")[0] == 200 for p in people))
    check("Borrado masivo deja listado de solicitudes vacío", expect("GET", "/api/applications", 200) == [])
    created_apps.clear()
    for person in people:
        expect("DELETE", f"/api/people/{person['id']}", 204)
        created_people.discard(person["id"])


def cleanup(keep_person=None, keep_app=None):
    for aid in list(created_apps):
        call("DELETE", f"/api/applications/{aid}")
    for pid in list(created_people):
        if pid != keep_person:
            call("DELETE", f"/api/people/{pid}")


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "--verify-restart":
        state = json.loads(open(STATE_FILE, encoding="utf-8").read())
        status, person = call("GET", f"/api/people/{state['personId']}")
        check("Person persiste después de reiniciar Backend", status == 200 and person["documentNumber"] == state["documentNumber"])
        status, app = call("GET", f"/api/applications/{state['applicationId']}")
        check("CreditApplication y FK persisten después de reiniciar Backend", status == 200 and app["person"]["id"] == state["personId"])
        call("DELETE", f"/api/applications/{state['applicationId']}")
        call("DELETE", f"/api/people/{state['personId']}")
        print(f"RESTART_VERIFICATION_PASSED checks={len(results)}")
        return

    test_catalogs_and_openapi()
    test_person_rules_and_crud()
    test_person_validation_matrix()
    test_application_rules_and_crud()
    test_concurrency_and_integrity()
    test_bulk_delete_and_preserve_people()
    cleanup()
    status, sentinel = create_person(documentType="PAS", documentNumber=f"P{token}PERSIST")
    check("Crear Person para verificación de reinicio", status == 201)
    status, app = create_application(sentinel["id"])
    check("Crear solicitud para verificación de reinicio", status == 201)
    with open(STATE_FILE, "w", encoding="utf-8") as file:
        json.dump({"personId": sentinel["id"], "applicationId": app["id"], "documentNumber": sentinel["documentNumber"]}, file)
    print(f"MYSQL_API_VERIFICATION_PASSED checks={len(results)} state={STATE_FILE}")


if __name__ == "__main__":
    main()
