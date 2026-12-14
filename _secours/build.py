"""Génère _secours/worker.js (page de maintenance et logo intégrés).

Usage : python _secours/build.py
"""
import base64, json, pathlib

ici = pathlib.Path(__file__).resolve().parent
racine = ici.parent
logo = "data:image/png;base64," + base64.b64encode((racine / "logo.png").read_bytes()).decode()
page = (ici / "maintenance.html").read_text(encoding="utf-8").replace("{{LOGO}}", logo)
(ici / "maintenance-apercu.html").write_text(page, encoding="utf-8")
code = (ici / "worker.template.js").read_text(encoding="utf-8")
code = code.replace("__PAGE__", json.dumps(page, ensure_ascii=False))
(ici / "worker.js").write_text(code, encoding="utf-8")
print("worker.js :", len(code.encode()), "octets")
