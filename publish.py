#!/usr/bin/env python3
"""Build the public index.html for the electrification microsite.

Takes the plain page from ../pla-page, keeps assets beside it, and writes it
out unencrypted. Set PLA_GATE=1 to restore the Staticrypt passphrase gate
(passphrase read from .passphrase, mode 600, gitignored).
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / "pla-page"
GATE_TEMPLATE = HERE / "gate-template.html"
OUT = HERE
GATED = os.environ.get("PLA_GATE", "0") == "1"


def check_passphrase() -> str:
    p = HERE / ".passphrase"
    if not p.exists():
        sys.exit("missing .passphrase (mode 600, gitignored)")
    mode = oct(p.stat().st_mode)[-3:]
    if mode != "600":
        sys.exit(f".passphrase mode is {mode}, expected 600")
    phrase = p.read_text().strip()
    if len(phrase) < 6:
        sys.exit("passphrase too short")
    return phrase


def copy_sidecars() -> None:
    dst_assets = HERE / "assets"
    if dst_assets.exists():
        shutil.rmtree(dst_assets)
    shutil.copytree(SRC / "assets", dst_assets)

    dst_data = HERE / "data"
    if dst_data.exists():
        shutil.rmtree(dst_data)
    shutil.copytree(SRC / "data", dst_data)

    (HERE / ".nojekyll").write_text("")

    size = (HERE / "index.html").stat().st_size
    kind = "gated" if GATED else "open"
    print(f"{kind}: {size} bytes")
    print("assets:", len(list(dst_assets.iterdir())))
    print("data:", len(list(dst_data.iterdir())))


def main() -> None:
    if not (SRC / "index.html").exists():
        sys.exit(f"plain page missing at {SRC}/index.html")

    if not GATED:
        shutil.copy(SRC / "index.html", HERE / "index.html")
        copy_sidecars()
        return

    phrase = check_passphrase()
    tpl = build_template()

    work = HERE / "_build"
    if work.exists():
        shutil.rmtree(work)
    (work / "assets").mkdir(parents=True)
    shutil.copy(SRC / "index.html", work / "index.html")
    for item in (SRC / "assets").iterdir():
        if item.is_file():
            shutil.copy(item, work / "assets" / item.name)

    env = dict(os.environ, npm_config_loglevel="silent")
    cmd = [
        "npx", "--yes", "staticrypt@3.5.4", str(work / "index.html"),
        "--password", phrase, "--short",
        "--directory", str(HERE / "_enc"),
        "--remember", "0",
        "--template", str(tpl),
        "--template-title", "Planning for electrification with renewables",
        "--template-instructions", "Enter the passphrase to open the report page.",
        "--template-placeholder", "Passphrase",
        "--template-button", "Open the report page",
        "--template-error", "That passphrase did not open the page.",
        "--template-toggle-show", "Show passphrase",
        "--template-toggle-hide", "Hide passphrase",
    ]
    subprocess.run(cmd, check=True, env=env, stdout=subprocess.DEVNULL)

    enc = HERE / "_enc" / "index.html"
    shutil.copy(enc, HERE / "index.html")
    copy_sidecars()


def build_template() -> Path:
    """Stock Staticrypt template with our markup and CSS, script kept verbatim."""
    stock = None
    for base in Path.home().glob(".npm/_npx/*/node_modules/staticrypt/lib/password_template.html"):
        stock = base
        break
    if stock is None:
        sys.exit("stock staticrypt template not found; run npx staticrypt once first")

    raw = stock.read_text()
    head_end = raw.index("<style>")
    script_start = raw.index("<script>")
    tail = raw[script_start:]

    css = """
            :root {
                --bg: #f5f7fa; --surface: #ffffff; --ink: #0f172a; --ink-2: #334155;
                --muted: #64748b; --line: #e2e8f0; --blue: #0073a7; --blue-ink: #00608c;
            }
            * { box-sizing: border-box; }
            html, body { height: 100%; margin: 0; }
            body {
                background: var(--bg);
                color: var(--ink);
                font-family: Figtree, "Helvetica Neue", Arial, sans-serif;
                -webkit-font-smoothing: antialiased;
                display: flex; align-items: center; justify-content: center;
                padding: 28px;
            }
            .gate-shell { width: 100%; max-width: 460px; }
            .gate-card {
                background: var(--surface); border: 1px solid var(--line);
                border-radius: 14px; padding: 38px 36px 34px;
                box-shadow: 0 18px 48px -32px rgba(15, 23, 42, .45);
            }
            .gate-title { font-size: 25px; line-height: 1.22; font-weight: 700; letter-spacing: -.015em; margin: 0 0 10px; }
            .gate-instructions { font-size: 15.5px; color: var(--muted); margin: 0 0 26px; }
            .staticrypt-decrypt-button {
                width: 100%; border: 0; border-radius: 10px; cursor: pointer;
                background: var(--blue); color: #fff; font-family: inherit;
                font-size: 15.5px; font-weight: 600; padding: 14px 18px;
            }
            .hidden { display: none !important; }
"""

    body = """
        <div id="staticrypt_loading"></div>
        <div id="staticrypt_content" class="hidden gate-shell">
            <div class="gate-card">
                <h1 class="gate-title">/*[|template_title|]*/0</h1>
                <p class="gate-instructions">/*[|template_instructions|]*/0</p>
                <form id="staticrypt-form" action="#" method="post">
                    <input id="staticrypt-password" type="password" name="password"
                        placeholder="/*[|template_placeholder|]*/0" autofocus />
                    <label id="staticrypt-remember-label" class="hidden">
                        <input id="staticrypt-remember" type="checkbox" name="remember" />
                    </label>
                    <input type="submit" class="staticrypt-decrypt-button"
                        value="/*[|template_button|]*/0" />
                </form>
            </div>
        </div>
        """

    head = raw[:head_end]
    html = head + "<style>" + css + "        </style>\n    </head>\n\n    <body>\n" + body + tail
    GATE_TEMPLATE.write_text(html)
    return GATE_TEMPLATE


if __name__ == "__main__":
    main()
