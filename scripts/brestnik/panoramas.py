"""Take 360° pictures and stills from the 3D map in brestnik-houses.

    uv run --with numpy --with pillow python scripts/brestnik/panoramas.py [spot ...]

Reads the map's packed copy (out/twin-site) and changes nothing there. Every spot is drawn as six wide square
pictures in Chrome, which are then joined into one 4096 x 2048 picture. Stills are the map's own (out/twin).
"""
import functools, http.server, json, os, pathlib, subprocess, sys, tempfile, threading
import numpy as np
from PIL import Image

REPO = pathlib.Path(__file__).resolve().parents[2]
HOUSES = pathlib.Path(os.environ.get("BRESTNIK_HOUSES", REPO.parent / "brestnik-houses"))
MAP, STILLS = HOUSES / "out/twin-site", HOUSES / "out/twin"
TOUR, IMG = REPO / "public/brestnik-tour/assets", REPO / "public/assets/brestnik"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SPOTS = {"gate": "day", "doors": "late", "between": "day", "garden": "day", "roof": "late"}
PHOTOS = {"view-road": "6-gate-morning", "view-doors": "9-doors-evening", "view-garden": "7-garden-morning", "view-roof": "10-roof-evening"}
FOV, SIDE, W, H = 100, 2600, 4096, 2048

CAPTURE = """<script type="module">
const V = (await import('three')).Vector3, spots = SPOTS, wait = ms => new Promise(r => setTimeout(r, ms));
const send = (n, b) => fetch('/save?' + n, { method: 'POST', body: b });
try {
  while (!window.__twin?.site || !document.querySelector('#load.off')) await wait(200);
  const T = window.__twin, e = T.eng; window.__hold = true; await wait(300); let sky = '';
  for (const [name, light] of Object.entries(spots)) {
    if (sky !== light) { await T.setSky(light); sky = light; }
    T.setMode('walk', name); T.W.vx = T.W.vz = 0;
    for (let i = 0; i < 40; i++) T.tick(.05);
    const c = e.camera, p = c.position.clone(), f = c.getWorldDirection(new V()); f.y = 0; f.normalize();
    const r = new V(-f.z, 0, f.x), u = new V(0, 1, 0), n = v => v.clone().negate();
    e.resize(SIDE, SIDE, 1); c.fov = FOV; e.final.uniforms.vig.value = 0; e.final.uniforms.fade.value = 1;
    e.stale = true; e.shadow(p, 62);
    for (const [k, d, up] of [['f', f, u], ['r', r, u], ['b', n(f), u], ['l', n(r), u], ['u', u, n(f)], ['d', n(u), f]]) {
      c.up.copy(up); c.lookAt(p.clone().add(d)); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
      e.render(); const b = await new Promise(ok => { e.renderer.domElement.toBlob(ok, 'image/png'); });
      await send(name + '-' + k, b);
    }
  }
  await send('done', '');
} catch (x) { await send('error', String(x.stack || x)); }
</script>"""


def capture(spots, out):
    done, failed = threading.Event(), []

    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass

        def do_GET(self):
            if self.path.split("?")[0] != "/capture.html": return super().do_GET()
            code = CAPTURE.replace("SPOTS", json.dumps(spots), 1).replace("SIDE", str(SIDE)).replace("FOV", str(FOV))
            page = (MAP / "index.html").read_text().replace("</body>", code + "</body>").encode()
            self.send_response(200); self.send_header("Content-Type", "text/html"); self.end_headers(); self.wfile.write(page)

        def do_POST(self):
            name, body = self.path.split("?")[1], self.rfile.read(int(self.headers["Content-Length"] or 0))
            self.send_response(204); self.end_headers()
            if name == "error": failed.append(body.decode())
            if name in ("done", "error"): done.set()
            else: (out / f"{name}.png").write_bytes(body)

    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(MAP)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    chrome = subprocess.Popen([CHROME, "--headless=new", "--use-angle=metal", "--no-first-run", "--hide-scrollbars", "--window-size=1280,720",
                               f"--user-data-dir={out}/chrome", f"http://127.0.0.1:{server.server_port}/capture.html"],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        if not done.wait(240): failed.append("timed out")
    finally:
        chrome.terminate(); chrome.wait(); server.shutdown()
    if failed: sys.exit("The map could not be drawn: " + failed[0])


def join(name, src):
    """Six overlapping pictures -> one round one, blended where they meet so no edge shows."""
    lon, lat = np.meshgrid((np.arange(W) + .5) / W * 2 * np.pi - np.pi, np.pi / 2 - (np.arange(H) + .5) / H * np.pi)
    x, y, z = np.sin(lon) * np.cos(lat), np.sin(lat), np.cos(lon) * np.cos(lat)          # right, up, forward
    t = np.tan(np.radians(FOV / 2)); total = np.zeros((H, W, 3), np.float32); weight = np.zeros((H, W, 1), np.float32)
    for k, (depth, a, b) in {"f": (z, x, y), "r": (x, -z, y), "b": (-z, -x, y), "l": (-x, z, y), "u": (y, x, -z), "d": (-y, x, z)}.items():
        img = np.asarray(Image.open(src / f"{name}-{k}.png").convert("RGB"), np.float32)
        ok = depth > .3; a, b, d = a[ok], b[ok], depth[ok]; u, v = a / d / t, b / d / t
        edge = np.clip((1 - np.maximum(np.abs(u), np.abs(v))) / (1 - 1 / t), 0, 2) / 2; edge = edge ** 2 * (3 - 2 * edge)
        px, py = np.clip((u + 1) / 2 * SIDE - .5, 0, SIDE - 1.001), np.clip((1 - v) / 2 * SIDE - .5, 0, SIDE - 1.001)
        i, j = px.astype(int), py.astype(int); fx, fy = (px - i)[:, None], (py - j)[:, None]
        c = (img[j, i] * (1 - fx) + img[j, i + 1] * fx) * (1 - fy) + (img[j + 1, i] * (1 - fx) + img[j + 1, i + 1] * fx) * fy
        total[ok] += (c * edge[:, None]).astype(np.float32); weight[ok] += edge[:, None].astype(np.float32)
    Image.fromarray(np.clip(total / weight + .5, 0, 255).astype(np.uint8)).save(TOUR / f"map-{name}.webp", quality=84, method=6)


if __name__ == "__main__":
    spots = {k: v for k, v in SPOTS.items() if not sys.argv[1:] or k in sys.argv[1:]}
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp); capture(spots, tmp)
        for name in spots: join(name, tmp); print(name, "ok")
    for to, src in PHOTOS.items():
        Image.open(STILLS / f"{src}.jpg").resize((1600, 900), Image.LANCZOS).save(IMG / f"{to}.webp", quality=84, method=6)
