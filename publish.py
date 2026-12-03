#!/usr/bin/env python3
"""Build the gated index.html for the electrification microsite.

Takes the plain page from ../pla-page, keeps assets beside it, and re-writes
index.html as a Staticrypt-encrypted document using the house gate template.
The passphrase is read from .passphrase (mode 600, gitignored).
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
    tail = raw[script_start:]           # placeholders + script, kept verbatim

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
            .gate-lockup {
                display: flex; align-items: center; gap: 12px; margin: 0 0 22px;
                padding-bottom: 18px; border-bottom: 1px solid var(--line);
            }
            .gate-eyebrow {
                font-size: 13px; font-weight: 800; letter-spacing: .18em;
                color: var(--blue); text-transform: uppercase;
            }
            .gate-lockup span {
                font-size: 11px; font-weight: 700; letter-spacing: .14em;
                text-transform: uppercase; color: var(--muted); margin-left: auto;
            }
            .gate-card {
                background: var(--surface); border: 1px solid var(--line);
                border-radius: 14px; padding: 38px 36px 34px;
                box-shadow: 0 18px 48px -32px rgba(15, 23, 42, .45);
            }
            .gate-title {
                font-size: 25px; line-height: 1.22; font-weight: 700;
                letter-spacing: -.015em; margin: 0 0 10px;
            }
            .gate-instructions { font-size: 15.5px; color: var(--muted); margin: 0 0 26px; }
            .staticrypt-password-container {
                position: relative; background: #fff; border: 1px solid var(--line-2, #cbd5e1);
                border-radius: 10px; margin: 0 0 18px;
            }
            .staticrypt-password-container:focus-within {
                border-color: var(--blue); box-shadow: 0 0 0 3px rgba(0, 115, 167, .12);
            }
            .staticrypt-password-container input[type="password"],
            .staticrypt-password-container input[type="text"] {
                width: 100%; border: 0; outline: 0; background: transparent;
                font-family: inherit; font-size: 16px; color: var(--ink);
                padding: 14px 46px 14px 14px;
            }
            .staticrypt-toggle-password-visibility {
                position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
                width: 24px; height: 24px; padding: 9px; opacity: .55;
                cursor: pointer; box-sizing: content-box;
            }
            .staticrypt-toggle-password-visibility:hover { opacity: .8; }
            .staticrypt-decrypt-button {
                width: 100%; border: 0; border-radius: 10px; cursor: pointer;
                background: var(--blue); color: #fff; font-family: inherit;
                font-size: 15.5px; font-weight: 600; padding: 14px 18px;
                letter-spacing: .01em; transition: background .16s ease;
            }
            .staticrypt-decrypt-button:hover,
            .staticrypt-decrypt-button:focus { background: var(--blue-ink); }
            label.staticrypt-remember { display: none; }
            .gate-note { font-size: 13px; color: var(--muted); margin: 20px 4px 0; line-height: 1.5; }
            .staticrypt-spinner-container {
                height: 100%; display: flex; align-items: center; justify-content: center;
            }
            .staticrypt-spinner {
                width: 26px; height: 26px; border-radius: 50%;
                border: 2.5px solid var(--line); border-right-color: var(--blue);
                animation: spinner-border .8s linear infinite;
            }
            @keyframes spinner-border { to { transform: rotate(360deg); } }
            .hidden { display: none !important; }
            @media (max-width: 480px) {
                body { padding: 18px; align-items: flex-start; padding-top: 48px; }
                .gate-card { padding: 30px 24px 26px; }
                .gate-title { font-size: 22px; }
            }
"""

    body = """
        <div id="staticrypt_loading" class="staticrypt-spinner-container">
            <div class="staticrypt-spinner"></div>
        </div>

        <div id="staticrypt_content" class="hidden gate-shell">
            <div class="gate-card">
                <div class="gate-lockup">
                    <span class="gate-eyebrow">IRENA</span>
                    <span>Report page</span>
                </div>
                <h1 class="gate-title">/*[|template_title|]*/0</h1>
                <p class="gate-instructions">/*[|template_instructions|]*/0</p>

                <form id="staticrypt-form" action="#" method="post">
                    <div class="staticrypt-password-container">
                        <input
                            id="staticrypt-password"
                            type="password"
                            name="password"
                            placeholder="/*[|template_placeholder|]*/0"
                            autofocus
                        />
                        <img
                            class="staticrypt-toggle-password-visibility"
                            alt="/*[|template_toggle_show|]*/0"
                            title="/*[|template_toggle_show|]*/0"
                            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NDAgNTEyIj48cGF0aCBkPSJNMzguOCA1LjFDMjguNC0zLjEgMTMuMy0xLjIgNS4xIDkuMlMtMS4yIDM0LjcgOS4yIDQyLjlsNTkyIDQ2NGMxMC40IDguMiAyNS41IDYuMyAzMy43LTQuMXM2LjMtMjUuNS00LjEtMzMuN0w1MjUuNiAzODYuN2MzOS42LTQwLjYgNjYuNC04Ni4xIDc5LjktMTE4LjRjMy4zLTcuOSAzLjMtMTYuNyAwLTI0LjZjLTE0LjktMzUuNy00Ni4yLTg3LjctOTMtMTMxLjFDNDY1LjUgNjguOCA0MDAuOCAzMiAzMjAgMzJjLTY4LjIgMC0xMjUgMjYuMy0xNjkuMyA2MC44TDM4LjggNS4xeiIvPjwvc3ZnPg=="
                        />
                    </div>

                    <label id="staticrypt-remember-label" class="staticrypt-remember hidden">
                        <input id="staticrypt-remember" type="checkbox" name="remember" />
                        /*[|template_remember|]*/0
                    </label>

                    <input type="submit" class="staticrypt-decrypt-button" value="/*[|template_button|]*/0" />
                </form>

                <p class="gate-note">
                    This page is encrypted in your browser. The passphrase opens it locally; nothing is sent anywhere.
                </p>
            </div>
        </div>

        """

    head = raw[:head_end]
    html = head + "<style>" + css + "        </style>\n    </head>\n\n    <body>\n" + body + tail
    GATE_TEMPLATE.write_text(html)
    return GATE_TEMPLATE


def main() -> None:
    phrase = check_passphrase()
    if not (SRC / "index.html").exists():
        sys.exit(f"plain page missing at {SRC}/index.html")

    tpl = build_template()

    # plain copy for the encryptor input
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

    # assets, logo, favicon beside the gated document
    dst_assets = HERE / "assets"
    if dst_assets.exists():
        shutil.rmtree(dst_assets)
    shutil.copytree(SRC / "assets", dst_assets)

    # machine-readable data beside the gated document
    dst_data = HERE / "data"
    if dst_data.exists():
        shutil.rmtree(dst_data)
    shutil.copytree(SRC / "data", dst_data)

    (HERE / ".nojekyll").write_text("")

    size = (HERE / "index.html").stat().st_size
    print(f"gated: {size} bytes")
    print("assets:", len(list(dst_assets.iterdir())))
    print("data:", len(list(dst_data.iterdir())))


if __name__ == "__main__":
    main()
