"""Pack the Phaser game into a single HTML document for local play."""
import base64
import html
import mimetypes
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "mi-primer-juego"
DEST = ROOT / "work" / "To-the-moon.html"


def data_uri(filename):
    mime = mimetypes.guess_type(filename)[0] or "application/octet-stream"
    payload = base64.b64encode((GAME / filename).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


def inline_script(code):
    return "<script>" + code.replace("</script", r"<\/script") + "</script>"


def build():
    css = (GAME / "style.css").read_text(encoding="utf-8")
    css = re.sub(r"url\((assets/[^)]+)\)", lambda m: "url(" + data_uri(m[1]) + ")", css)
    page = (GAME / "index.html").read_text(encoding="utf-8")
    page = page.replace('<link rel="stylesheet" href="./style.css" />', f"<style>{css}</style>")
    page = page.replace("./assets/moon.svg", data_uri("assets/moon.svg"))
    script = subprocess.check_output(
        ["esbuild", "src/game.js", "--bundle", "--format=iife"],
        cwd=GAME, encoding="utf-8",
    )
    # Phaser normally fetches the balance table via HTTP during preload.
    table = (GAME / "src/balance.json").read_text(encoding="utf-8")
    script = script.replace('./assets/luz.mp3', data_uri('assets/luz.mp3'))
    script = script.replace('this.load.json("balance", "./src/balance.json");',
                            'this.cache.json.add("balance", ' + table + ');')
    vendor = GAME / "assets" / "vendor"
    notices = sorted(vendor.glob("*LICENSE*")) + [ROOT / "CREDITS.md"]
    credits = "".join("<pre hidden>" + html.escape(p.read_text(encoding="utf-8")) +
                      "</pre>" for p in notices)
    engine = (vendor / "phaser.min.js").read_text(encoding="utf-8")
    page = page.replace('<script src="./src/loader.js"></script>',
                        credits + inline_script(engine) + inline_script(script))
    if "./src/" in page or "./assets/" in page or "url(assets/" in page:
        raise ValueError("Unexpected external dependency in standalone HTML")
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text(page, encoding="utf-8")
    print(DEST)


if __name__ == "__main__":
    build()
