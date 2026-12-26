#!/usr/bin/env python3
"""Build the editable report's local HTML, diagrams, and faithful screenshot crops."""
from pathlib import Path
import html
import re
from urllib.parse import quote, urlsplit

import markdown
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DELIVERY = ROOT / "docs/delivery"
ASSETS = DELIVERY / "assets"
ASSETS.mkdir(exist_ok=True)

source_image = ROOT / "docs/evidence/task005/register-360px.png"
image = Image.open(source_image)
width, height = image.size
cuts = [(0, 900), (900, 1800), (1800, height)]
names = ["register-360-top.png", "register-360-middle.png", "register-360-bottom.png"]
for (top, bottom), name in zip(cuts, names):
    image.crop((0, top, width, min(bottom, height))).save(ASSETS / name, optimize=True)

style = """<style>text{font-family:Arial,sans-serif;fill:#18324a}.title{font-size:23px;font-weight:bold}.head{font-size:18px;font-weight:bold}.label{font-size:15px}.box{fill:#f2f7fa;stroke:#276488;stroke-width:2}.green{fill:#eaf4ed;stroke:#39815b;stroke-width:2}.line{stroke:#385b71;stroke-width:3;fill:none;marker-end:url(#a)}</style>"""
def card(x, y, w, h, title, lines, cls="box"):
    out = [f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{h}" rx="13"/>',
           f'<text class="head" x="{x+w/2}" y="{y+35}" text-anchor="middle">{html.escape(title)}</text>']
    for i, line in enumerate(lines):
        out.append(f'<text class="label" x="{x+w/2}" y="{y+65+i*24}" text-anchor="middle">{html.escape(line)}</text>')
    return "".join(out)
def svg(title, body, width=900, height=370):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{style}<defs><marker id="a" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0 0 L10 4 L0 8 Z" fill="#385b71"/></marker></defs><text class="title" x="{width/2}" y="32" text-anchor="middle">{html.escape(title)}</text>{body}</svg>'

body = (card(20,120,170,120,"Navegador",["React · Router","Bootstrap · Fetch"])
        + card(260,80,355,200,"Spring Boot · Java 21",["Controladores · DTO · Validación","Servicios · transacciones","Repositorios JPA"])
        + card(700,120,180,120,"MySQL 8.4",["Person","CreditApplication"],"green")
        + '<path class="line" d="M190 180 H250"/><path class="line" d="M615 180 H690"/><text class="label" x="220" y="166" text-anchor="middle">REST</text><text class="label" x="655" y="166" text-anchor="middle">JPA</text><text class="label" x="450" y="330" text-anchor="middle">OpenAPI / Swagger documenta 15 operaciones REST</text>')
(ASSETS / "components.svg").write_text(svg("Arquitectura lógica por componentes", body), encoding="utf-8")
body = (card(35,75,330,225,"Person",["PK id · identificación UNIQUE","Nombre · apellido · nacimiento","Dirección y residencia DIVIPOLA","Estado civil · postal opcional"])
        + card(535,75,330,225,"CreditApplication",["PK id · FK person_id requerida","UNIQUE active_person_id nullable","Ingresos · egresos · dependientes","Monto · estado · fecha"])
        + '<path class="line" d="M365 185 H525"/><text class="head" x="445" y="166" text-anchor="middle">1</text><text class="head" x="445" y="211" text-anchor="middle">0..N</text><rect class="green" x="220" y="325" width="460" height="42" rx="10"/><text class="label" x="450" y="352" text-anchor="middle">FK · unicidad · CHECK para solicitud activa</text>')
(ASSETS / "er.svg").write_text(svg("Modelo entidad-relación (resumen)", body, height=390), encoding="utf-8")
body = (card(15,125,155,100,"Equipo local",["Navegador :18080"])
        + card(205,135,145,80,"Túnel SSH",["cifrado"])
        + '<rect x="390" y="60" width="490" height="250" rx="16" fill="#eef5fa" stroke="#365f7b" stroke-width="2" stroke-dasharray="7 5"/><text class="head" x="635" y="88" text-anchor="middle">AWS us-east-1 · Ubuntu 24.04 · t3.small</text>'
        + card(410,125,130,90,"Nginx",["loopback :80"])
        + card(565,125,145,90,"Spring Boot",["systemd · :8080"])
        + card(735,125,125,90,"MySQL",["Compose · :3306"],"green")
        + '<path class="line" d="M170 175 H195"/><path class="line" d="M350 175 H400"/><path class="line" d="M540 175 H555"/><path class="line" d="M710 175 H725"/><text class="label" x="635" y="255" text-anchor="middle">Servicios de aplicación restringidos a loopback</text><text class="label" x="635" y="282" text-anchor="middle">20 GiB gp3 cifrado · 2 vCPU · 2 GiB RAM · swap 1 GiB</text>')
(ASSETS / "deployment.svg").write_text(svg("Despliegue en AWS EC2 existente", body), encoding="utf-8")

text = (DELIVERY / "INFORME_ACADEMICO.md").read_text(encoding="utf-8")
for name, title in [("components.svg","Arquitectura de componentes"),("er.svg","Modelo entidad relación"),("deployment.svg","Diagrama de despliegue")]:
    start = text.find("```mermaid")
    end = text.find("```", start + 3)
    if start < 0 or end < 0:
        raise SystemExit("No se encontró el bloque Mermaid esperado")
    text = text[:start] + f'![{title}](assets/{name})' + text[end+3:]
body_html = markdown.markdown(text, extensions=["tables", "toc", "fenced_code", "sane_lists", "smarty"])
def portable_href(match):
    href = match.group(1)
    parts = urlsplit(href)
    if parts.scheme or href.startswith("#"):
        return match.group(0)
    target = (DELIVERY / parts.path).resolve()
    relative = target.relative_to(ROOT).as_posix()
    if not target.is_file():
        raise SystemExit(f"El destino interno del enlace no existe: {relative}")
    url = "https://github.com/panvarg11/credit-validation/blob/main/" + quote(relative, safe="/")
    if parts.fragment:
        url += "#" + parts.fragment
    return f'href="{url}"'
body_html = re.sub(r'href="([^"]+)"', portable_href, body_html)
css = """<style>@page{size:A4;margin:18mm 17mm 20mm 17mm}body{font-family:Arial,sans-serif;font-size:9.5pt;line-height:1.38;color:#1f2933}h1{font-size:23pt;color:#143d5b;margin:0 0 13pt}h2{font-size:16pt;color:#17577a;margin:19pt 0 8pt;page-break-after:avoid}h3{font-size:12pt;color:#244d68;margin:13pt 0 6pt;page-break-after:avoid}p{margin:4pt 0 8pt}li{margin:2pt 0}table{width:100%;border-collapse:collapse;margin:7pt 0 11pt;font-size:8pt;page-break-inside:auto}thead{display:table-header-group}tr{page-break-inside:avoid;page-break-after:auto}th{background:#e7f0f5;color:#173e56;text-align:left}th,td{border:0.5pt solid #9aaebc;padding:4pt;vertical-align:top}img{max-width:100%;max-height:205mm;object-fit:contain}.mobile-capture{page-break-before:always;page-break-after:always;text-align:center;height:248mm;display:flex;align-items:center;justify-content:center}.mobile-capture img{width:105mm;max-width:105mm;max-height:240mm;height:auto;object-fit:contain}blockquote{border-left:3pt solid #4382a2;background:#f3f7f9;padding:7pt 10pt;color:#334e60}a{color:#075b85;text-decoration:underline}hr{border:0;border-top:1pt solid #b8c7d0;margin:16pt 0}code{font-family:monospace;font-size:8pt}</style>"""
(DELIVERY / "INFORME_ACADEMICO.html").write_text('<html><head><meta charset="utf-8"><title>Informe académico — Credit Validation</title>'+css+'</head><body>'+body_html+'</body></html>', encoding="utf-8")
print(f"HTML generado; captura original {width}×{height}; diagramas 3; segmentos móviles 3")
