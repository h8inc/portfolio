"""The light map comes with 28 extra views per screen shape (tall-s15.webp) that only let it sway a few degrees while nobody touches it.
They are 4 MB, and stand in the queue before the views somebody needs who turns it. The page keeps the map still, so take them off its list."""
import json, pathlib, re

FILE = pathlib.Path(__file__).resolve().parents[2] / "public/brestnik-map/public/lite/lite.json"

if __name__ == "__main__":
    light = json.loads(FILE.read_text())
    for shape in ("tall", "wide"):
        ring = light[shape]["ring"]
        light[shape]["ring"] = [f for f in ring if not re.search(r"-s\d+\.webp$", f["u"])]
        print(shape, len(ring), "->", len(light[shape]["ring"]), "views")
    FILE.write_text(json.dumps(light, separators=(",", ":"), ensure_ascii=False))
