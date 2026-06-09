"""Generate the Golden Hands one-page pitch PDF (A4) from the brand assets.

Run:  python scripts/generate_pitch.py
Out:  golden-hands-pitch.pdf  (repo root)
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

# ── brand palette ────────────────────────────────────────────────
INK        = HexColor("#2c2a4a")
INK_SOFT   = HexColor("#454168")
LAV        = HexColor("#8b7fc4")
LAV_INK    = HexColor("#6e62a8")
GOLD       = HexColor("#d4b78a")
GOLD_INK   = HexColor("#b89766")
BLUE       = HexColor("#b6c7f0")
SUNKEN     = HexColor("#eef2fb")
LILAC      = HexColor("#e3dcf3")
SAND       = HexColor("#ead9c4")
SUCCESS    = HexColor("#7fb89c")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGO = os.path.join(ROOT, "public", "golden-hands-logo.png")
OUT  = os.path.join(ROOT, "golden-hands-pitch.pdf")
LIVE_URL = "golden-hands-wellness.vercel.app"
EMAIL = "tazi.karim24@gmail.com"

W, H = A4  # 595 x 842 pt
M = 44     # margin

c = canvas.Canvas(OUT, pagesize=A4)


def band_gradient(y, h):
    """Soft Celestial-Calm gradient band; falls back to solid on any error."""
    try:
        c.saveState()
        p = c.beginPath()
        p.rect(0, y, W, h)
        c.clipPath(p, stroke=0, fill=0)
        c.linearGradient(0, y, W, y, (SUNKEN, LILAC, SAND), (0.0, 0.55, 1.0), extend=True)
        c.restoreState()
    except Exception:
        c.setFillColor(SUNKEN)
        c.rect(0, y, W, h, stroke=0, fill=1)


def _spaced(s, spacing):
    # poor-man's letter-spacing: insert thin spaces between chars for label tracking
    if not spacing:
        return s
    return (" " * 1).join(list(s)) if spacing >= 2.5 else s


def text(x, y, s, size, color=INK, font="Helvetica", spacing=0):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawString(x, y, _spaced(s, spacing))


def centered(x_center, y, s, size, color=INK, font="Helvetica", spacing=0):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawCentredString(x_center, y, _spaced(s, spacing))


# ── HEADER BAND ──────────────────────────────────────────────────
band_h = 150
band_y = H - band_h
band_gradient(band_y, band_h)
# thin gold rule under the band
c.setFillColor(GOLD)
c.rect(0, band_y, W, 3, stroke=0, fill=1)

# logo on a white coaster
logo_d = 92
cx, cy = M + logo_d / 2, band_y + band_h / 2
c.setFillColor(white)
c.circle(cx, cy, logo_d / 2 + 5, stroke=0, fill=1)
try:
    c.drawImage(ImageReader(LOGO), cx - logo_d / 2, cy - logo_d / 2,
                width=logo_d, height=logo_d, mask="auto", preserveAspectRatio=True)
except Exception:
    pass

tx = M + logo_d + 28
text(tx, cy + 26, "FREE YOUR MIND", 9, GOLD_INK, "Helvetica-Bold", spacing=0)
text(tx, cy - 4, "Golden Hands", 30, INK, "Helvetica-Bold")
text(tx, cy - 28, "Professional massage services delivered directly to you", 11.5, INK_SOFT)

# ── HEADLINE ─────────────────────────────────────────────────────
y = band_y - 46
text(M, y, "Workplace massage, delivered to your office.", 19, INK, "Helvetica-Bold")
y -= 22
text(M, y, "Reduce burnout. Boost retention. Give your team something they actually feel.", 12, INK_SOFT)

# ── TWO-COLUMN BENEFITS ──────────────────────────────────────────
y -= 40
col_w = (W - 2 * M - 24) / 2
lx, rx = M, M + col_w + 24

def col(x, title, title_color, items, top):
    text(x, top, title, 10, title_color, "Helvetica-Bold", spacing=2)
    yy = top - 20
    c.setFont("Helvetica", 10.5)
    for it in items:
        c.setFillColor(GOLD if title_color == GOLD_INK else LAV)
        c.circle(x + 3, yy + 3.2, 2.2, stroke=0, fill=1)
        c.setFillColor(INK_SOFT)
        c.drawString(x + 12, yy, it)
        yy -= 19
    return yy

emp = [
    "Book a 30-minute reset in seconds",
    "Therapist comes to the office — zero setup",
    "Private mood & stress tracking",
    "Personal wellness assistant",
]
comp = [
    "Anonymous burnout & engagement analytics",
    "Monthly wellness reports",
    "Predictable per-team pricing in MAD",
    "Two-week free trial, cancel anytime",
]
ybl = col(lx, "FOR EMPLOYEES", LAV_INK, emp, y)
ybr = col(rx, "FOR COMPANIES", GOLD_INK, comp, y)
y = min(ybl, ybr) - 14

# ── PRICING BAND ─────────────────────────────────────────────────
ph = 92
py = y - ph
c.setFillColor(SUNKEN)
c.roundRect(M, py, W - 2 * M, ph, 14, stroke=0, fill=1)
text(M + 22, py + ph - 24, "SIMPLE PRICING", 10, LAV_INK, "Helvetica-Bold", spacing=2)

def price(x, big, small):
    text(x, py + 34, big, 21, INK, "Helvetica-Bold")
    text(x, py + 16, small, 10, INK_SOFT)

price(M + 22, "180 MAD", "30-minute session")
price(M + 192, "300 MAD", "60-minute session")
# team plan, right aligned-ish
c.setFillColor(GOLD)
c.roundRect(W - M - 200, py + 14, 178, ph - 40, 10, stroke=0, fill=1)
c.setFillColor(INK)
c.setFont("Helvetica-Bold", 16)
c.drawCentredString(W - M - 111, py + 40, "6,500 MAD / mo")
c.setFillColor(INK)
c.setFont("Helvetica", 9.5)
c.drawCentredString(W - M - 111, py + 25, "Team Plan · up to 25 people")
y = py - 30

# ── HOW IT WORKS ─────────────────────────────────────────────────
text(M, y, "HOW IT WORKS", 10, LAV_INK, "Helvetica-Bold", spacing=2)
y -= 24
steps = ["Sign up", "Invite your team", "Employees book", "Track engagement"]
sw = (W - 2 * M) / 4
for i, s in enumerate(steps):
    sx = M + i * sw
    c.setFillColor(LAV)
    c.circle(sx + 9, y + 4, 9, stroke=0, fill=1)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(sx + 9, y + 0.5, str(i + 1))
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 10.5)
    c.drawString(sx + 24, y, s)
y -= 34

# ── SEE IT LIVE callout ──────────────────────────────────────────
ch = 56
cyy = y - ch
try:
    c.saveState()
    p = c.beginPath(); p.roundRect(M, cyy, W - 2 * M, ch, 14); c.clipPath(p, stroke=0, fill=0)
    c.linearGradient(M, cyy, W - M, cyy, (LILAC, BLUE, SAND), (0.0, 0.5, 1.0), extend=True)
    c.restoreState()
except Exception:
    c.setFillColor(SUNKEN); c.roundRect(M, cyy, W - 2 * M, ch, 14, stroke=0, fill=1)
text(M + 22, cyy + ch - 24, "SEE IT LIVE — TRY THE FULL PRODUCT NOW", 10, INK, "Helvetica-Bold", spacing=1.5)
text(M + 22, cyy + 14, LIVE_URL, 16, INK, "Helvetica-Bold")
y = cyy - 26

# ── FOOTER ───────────────────────────────────────────────────────
c.setFillColor(HexColor("#d8d5e6"))
c.rect(M, y + 6, W - 2 * M, 0.8, stroke=0, fill=1)
text(M, y - 10, f"Let's talk:  {EMAIL}", 10.5, INK, "Helvetica-Bold")
c.setFillColor(INK_SOFT)
c.setFont("Helvetica", 9.5)
c.drawRightString(W - M, y - 10, "Golden Hands · Made in Casablanca")

c.showPage()
c.save()
print(f"OK wrote {OUT}")
