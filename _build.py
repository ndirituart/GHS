#!/usr/bin/env python3
"""Assemble the Gear Health Systems pages.

Each page lives in _pages/<Name>.html as:
    <!--title: Browser tab title-->
    ...page <style>, <main>, and optional page <script> blocks...
The shared top (alert bar, header, menu) and foot (footer, search) are added
around it, plus assets/ghs.css and assets/ghs.js. Run:  python3 _build.py
Headings marked  <h1 class="split">Plain words *serif words*</h1>  get the
word-by-word reveal; text inside *...* is set in the orange italic serif, and a lone / is a line break.
"""
import re, pathlib, html

ROOT = pathlib.Path(__file__).parent
P = ROOT / "_pages"
TOP = (P / "_top.html").read_text()
FOOT = (P / "_foot.html").read_text()

NAV = [
    ("index.html", "Home"), ("AboutUs.html", "About Us"),
    ("Locations.html", "Locations &amp; Directions"), ("Services.html", "Departments &amp; Services"),
    ("SelfHelp.html", "Self Help"), ("Products.html", "Healthcare Products"),
    ("Appointment.html", "Request an Appointment"), ("HealthNews.html", "News &amp; Health Library"),
    ("ContactUs.html", "Contact Us"), ("Problem.html", "Problem Statement"), ("Solutions.html", "Solutions"),
]

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>{extra}
<link rel="icon" type="image/png" href="./Media/web/favicon.png">
<link rel="apple-touch-icon" href="./Media/web/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
<link rel="stylesheet" href="./assets/ghs.css">
</head>
<body>
"""


def split_heading(m):
    attrs, inner = m.group(1), m.group(2)
    out, d = [], 0.15
    for i, part in enumerate(re.split(r"\*(.+?)\*", inner.strip())):
        serif = i % 2 == 1
        if serif and out:
            d += 0.12
        for w in part.split():
            if w == "/":
                out.append("<br>")
                continue
            cls = "m serif" if serif else "m"
            out.append(f'<span class="{cls}"><span style="animation-delay:{d:.2f}s">{w}</span></span>')
            d += 0.05
    return f"<h1{attrs}>" + " ".join(out) + "</h1>"


def build(src):
    text = src.read_text()
    title = re.search(r"<!--title:(.*?)-->", text).group(1).strip()
    extra = "".join(f"\n{x}" for x in re.findall(r"<!--head:(.*?)-->", text, flags=re.S))
    body = re.sub(r"<!--(title|head):.*?-->\n?", "", text, flags=re.S)
    body = re.sub(r'<h1([^>]*class="[^"]*\bsplit\b[^"]*"[^>]*)>(.*?)</h1>', split_heading, body, flags=re.S)
    # page scripts go after the shared script
    scripts = re.findall(r"<script>.*?</script>", body, flags=re.S)
    body = re.sub(r"\n?<script>.*?</script>", "", body, flags=re.S)
    here = src.stem + ".html"
    menu = "".join(
        f'<li><a href="{h}" style="transition-delay:{.15 + i * .04:.2f}s"{" aria-current=\"page\"" if h == here else ""}>{t}</a></li>'
        for i, (h, t) in enumerate(NAV))
    out = (HEAD.format(title=html.escape(title, quote=False), extra=extra)
           + TOP.replace("{{MENU}}", menu) + "\n" + body.strip() + "\n\n" + FOOT
           + '\n<script src="./assets/ghs.js"></script>\n' + "\n".join(scripts) + "\n</body>\n</html>\n")
    (ROOT / here).write_text(out)
    return here


if __name__ == "__main__":
    for f in sorted(P.glob("*.html")):
        if not f.name.startswith("_"):
            print("built", build(f))
