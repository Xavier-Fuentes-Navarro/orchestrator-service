"""Instala los artefactos locales de SOD sin extraer el resto del ZIP."""
from pathlib import Path
import json
import sys
import zipfile

root = Path(__file__).resolve().parent.parent
if len(sys.argv) != 2:
    raise SystemExit("Uso: python preparar-modelo.py ruta/a/SOD-4.zip")
names = ["mlp.onnx", "normalizacion.json", "report.json"]
with zipfile.ZipFile(sys.argv[1]) as archive:
    artifacts = {}
    for name in names:
        entry = archive.getinfo("SOD-4/prediction-service/model/" + name)
        if entry.file_size > 32 * 1024 * 1024:
            raise SystemExit("Archivo de modelo demasiado grande")
        artifacts[name] = archive.read(entry)
if not artifacts[names[0]] or len(json.loads(artifacts[names[1]])["features"]) != 7 or not json.loads(artifacts[names[2]])["examples"]:
    raise SystemExit("Modelo o informe incompatible")
targets = {root / "prediction-service" / "model" / n: artifacts[n] for n in names}
targets[root / "acquisition-service" / "model" / "report.json"] = artifacts["report.json"]
for path, data in targets.items():
    if not (path.parent.parent / "src" / "index.js").is_file():
        raise SystemExit("No se encuentra el servicio en " + str(path.parent.parent))
    if path.exists() and path.read_bytes() != data:
        raise SystemExit("Se conserva la versión local distinta de " + str(path))
for path, data in targets.items():
    path.parent.mkdir(exist_ok=True)
    if not path.exists():
        with path.open("xb") as file:
            file.write(data)
    print("OK", path.relative_to(root))
