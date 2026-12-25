"""Pop the Question: Python (FastAPI) backend.

Endpoints
  GET /api/py/health                      health check
  GET /api/py/proposals/{slug}/pdf        proposal as a PDF (reads Supabase, respects Row Level Security)
  GET /api/py/demo.pdf                    sample PDF, works without any database

Run locally:   python3 -m uvicorn api.index:app --reload --port 8000
On Vercel:     this file is deployed as a Python serverless function (see vercel.json).
"""

from __future__ import annotations

import io
import os
import re
from datetime import date, datetime
from html.parser import HTMLParser
from pathlib import Path
from xml.sax.saxutils import escape

import httpx
from fastapi import FastAPI, Header, HTTPException, Response
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

app = FastAPI(
    title="Pop the Question API",
    docs_url="/api/py/docs",
    openapi_url="/api/py/openapi.json",
)

BLUE = colors.HexColor("#0b86cc")
DARK = colors.HexColor("#17334a")
SOFT = colors.HexColor("#eaf7ff")
LINE = colors.HexColor("#cdeaff")
SLUG_RE = re.compile(r"^[a-z0-9-]{3,80}$")


# --------------------------------------------------------------------------- config

def _load_env_file() -> None:
    """Local dev convenience: read .env.local from the project root if vars are missing."""
    path = Path(__file__).resolve().parent.parent / ".env.local"
    if not path.exists():
        return
    for line in path.read_text().splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            key, _, value = line.partition("=")
            os.environ.setdefault(key.strip(), value.strip())


_load_env_file()


def _supabase() -> tuple[str, str]:
    url = os.environ.get("SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_ANON_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not url or not key:
        raise HTTPException(500, "Supabase is not configured on the server")
    return url.rstrip("/"), key


# --------------------------------------------------------------------------- text helpers

def _clean(text: str) -> str:
    """Built-in PDF fonts only cover Western characters; swap anything else for '?'."""
    text = text.replace("\xa0", " ")
    return text.encode("cp1252", "replace").decode("cp1252")


def _fmt_date(value: str | None) -> str:
    if not value:
        return ""
    try:
        d = datetime.strptime(value[:10], "%Y-%m-%d").date()
    except ValueError:
        return ""
    return f"{d.day} {d.strftime('%B %Y')}"


def _days_since(value: str | None) -> int | None:
    if not value:
        return None
    try:
        d = datetime.strptime(value[:10], "%Y-%m-%d").date()
    except ValueError:
        return None
    days = (date.today() - d).days
    return days if days > 0 else None


STYLES = {
    "title": ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=26, leading=31,
                            alignment=TA_CENTER, textColor=DARK, spaceAfter=6),
    "names": ParagraphStyle("names", fontName="Helvetica-Bold", fontSize=14, leading=18,
                            alignment=TA_CENTER, textColor=BLUE, spaceAfter=14),
    "h2": ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=16, leading=20,
                         textColor=BLUE, spaceBefore=16, spaceAfter=6),
    "p": ParagraphStyle("p", fontName="Helvetica", fontSize=11, leading=16.5,
                        textColor=DARK, spaceAfter=6),
    "li": ParagraphStyle("li", fontName="Helvetica", fontSize=11, leading=16.5,
                         textColor=DARK, leftIndent=16, firstLineIndent=-10, spaceAfter=3),
    "quote": ParagraphStyle("quote", fontName="Helvetica-Oblique", fontSize=11, leading=16.5,
                            textColor=colors.HexColor("#46617a"), leftIndent=18, spaceAfter=6),
    "cell": ParagraphStyle("cell", fontName="Helvetica", fontSize=10, leading=14, textColor=DARK),
    "label": ParagraphStyle("label", fontName="Helvetica-Bold", fontSize=9, leading=12,
                            textColor=BLUE),
}


class HtmlToFlowables(HTMLParser):
    """Turns the editor's simple HTML (p, h1-h3, ul/ol/li, blockquote, strong, em) into PDF paragraphs."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.flow: list = []
        self.buf: list[str] = []
        self.block = "p"
        self.lists: list[list] = []  # [kind, counter]
        self.prefix = ""
        self.quote = 0

    def _flush(self) -> None:
        text = "".join(self.buf).strip()
        self.buf = []
        if not text:
            return
        style = "p"
        if self.block in ("h1", "h2", "h3"):
            style = "h2"
        elif self.quote:
            style = "quote"
        elif self.lists:
            style = "li"
            text = (self.prefix or "\u2022 ") + text
        self.prefix = ""
        try:
            self.flow.append(Paragraph(text, STYLES[style]))
        except Exception:  # malformed inline markup: fall back to plain text
            plain = re.sub(r"<[^>]+>", "", text)
            self.flow.append(Paragraph(escape(plain), STYLES[style]))

    def handle_starttag(self, tag, attrs):
        if tag in ("p", "h1", "h2", "h3"):
            self._flush()
            self.block = tag
        elif tag in ("ul", "ol"):
            self._flush()
            self.lists.append([tag, 0])
        elif tag == "li":
            self._flush()
            top = self.lists[-1] if self.lists else ["ul", 0]
            top[1] += 1
            self.prefix = f"{top[1]}. " if top[0] == "ol" else "\u2022 "
            self.block = "li"
        elif tag == "blockquote":
            self._flush()
            self.quote += 1
        elif tag in ("strong", "b"):
            self.buf.append("<b>")
        elif tag in ("em", "i"):
            self.buf.append("<i>")
        elif tag == "br":
            self.buf.append("<br/>")

    def handle_endtag(self, tag):
        if tag in ("strong", "b"):
            self.buf.append("</b>")
        elif tag in ("em", "i"):
            self.buf.append("</i>")
        elif tag in ("p", "h1", "h2", "h3", "li"):
            self._flush()
            self.block = "p"
        elif tag in ("ul", "ol"):
            self._flush()
            if self.lists:
                self.lists.pop()
        elif tag == "blockquote":
            self._flush()
            self.quote = max(0, self.quote - 1)

    def handle_data(self, data):
        self.buf.append(escape(_clean(data)))

    def result(self) -> list:
        self._flush()
        return self.flow


def html_to_flowables(html: str) -> list:
    parser = HtmlToFlowables()
    parser.feed(html or "")
    parser.close()
    return parser.result()


# --------------------------------------------------------------------------- PDF

def _story_table(p: dict):
    you = _clean(p.get("your_name") or "Me")
    partner = _clean(p.get("partner_name") or "You")
    cells: list[list] = []

    births = []
    if p.get("your_dob"):
        births.append(f"<b>{escape(you)}</b>: {_fmt_date(p['your_dob'])}")
    if p.get("partner_dob"):
        births.append(f"<b>{escape(partner)}</b>: {_fmt_date(p['partner_dob'])}")
    if births:
        cells.append(["BIRTHDAYS", "<br/>".join(births)])

    met = []
    if p.get("met_place"):
        met.append(f"<b>{escape(_clean(p['met_place']))}</b>")
    if p.get("met_date"):
        met.append(_fmt_date(p["met_date"]))
    days = _days_since(p.get("met_date"))
    if days:
        met.append(f"{days:,} days since we met")
    if met:
        cells.append(["THE DAY WE MET", "<br/>".join(met)])

    ann = []
    if p.get("anniversary_place"):
        ann.append(f"<b>{escape(_clean(p['anniversary_place']))}</b>")
    if p.get("anniversary_date"):
        ann.append(_fmt_date(p["anniversary_date"]))
    if ann:
        cells.append(["OUR ANNIVERSARY", "<br/>".join(ann)])

    if not cells:
        return None
    data = [[Paragraph(a, STYLES["label"]), Paragraph(b, STYLES["cell"])] for a, b in cells]
    table = Table(data, colWidths=[4.2 * cm, 12.6 * cm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), SOFT),
        ("LINEBELOW", (0, 0), (-1, -2), 0.6, LINE),
        ("BOX", (0, 0), (-1, -1), 0.8, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
    ]))
    return table


def _footer(canvas, doc) -> None:
    canvas.saveState()
    canvas.setFillColor(BLUE)
    canvas.rect(0, A4[1] - 0.45 * cm, A4[0], 0.45 * cm, stroke=0, fill=1)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#6b8398"))
    canvas.drawCentredString(A4[0] / 2, 1.1 * cm, f"Made with Pop the Question  -  page {doc.page}")
    canvas.restoreState()


def build_pdf(p: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=A4, leftMargin=2.1 * cm, rightMargin=2.1 * cm,
        topMargin=2 * cm, bottomMargin=2 * cm, title=_clean(p.get("title") or "Proposal"),
        author="Pop the Question",
    )
    story: list = [Spacer(1, 0.4 * cm), Paragraph(escape(_clean(p.get("title") or "Proposal")), STYLES["title"])]

    you, partner = p.get("your_name"), p.get("partner_name")
    if you or partner:
        story.append(Paragraph(f"{escape(_clean(you or '...'))} &amp; {escape(_clean(partner or '...'))}", STYLES["names"]))

    table = _story_table(p)
    if table is not None:
        story += [table, Spacer(1, 0.5 * cm)]

    for section in p.get("sections") or []:
        heading = _clean(section.get("heading") or "")
        if heading:
            story.append(Paragraph(escape(heading), STYLES["h2"]))
        story += html_to_flowables(section.get("html") or "")

    doc.build(story, onFirstPage=_footer, onLaterPages=_footer)
    return buf.getvalue()


def _pdf_response(p: dict, name: str) -> Response:
    safe = re.sub(r"[^a-z0-9]+", "-", (p.get("title") or name).lower()).strip("-") or name
    return Response(
        content=build_pdf(p),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{safe[:60]}.pdf"',
            "Cache-Control": "private, no-store",
        },
    )


# --------------------------------------------------------------------------- routes

@app.get("/api/py/health")
def health():
    return {"status": "ok", "service": "pop-the-question-api"}


@app.get("/api/py/proposals/{slug}/pdf")
def proposal_pdf(slug: str, authorization: str | None = Header(default=None)):
    if not SLUG_RE.match(slug):
        raise HTTPException(400, "Invalid proposal link")
    url, key = _supabase()
    # The caller's own token (if any) is forwarded so Supabase Row Level Security decides what is visible:
    # owners can fetch their drafts, everyone else only sees published proposals.
    headers = {"apikey": key, "Authorization": authorization or f"Bearer {key}"}
    try:
        res = httpx.get(
            f"{url}/rest/v1/proposals",
            params={"slug": f"eq.{slug}", "select": "*", "limit": "1"},
            headers=headers,
            timeout=10,
        )
    except httpx.HTTPError:
        raise HTTPException(502, "Could not reach the database")
    if res.status_code in (401, 403):
        raise HTTPException(401, "Please log in again")
    if res.status_code != 200:
        raise HTTPException(502, "Database error")
    rows = res.json()
    if not rows:
        raise HTTPException(404, "Proposal not found or not published")
    return _pdf_response(rows[0], slug)


@app.get("/api/py/demo.pdf")
def demo_pdf():
    sample = {
        "title": "Will You Marry Me?",
        "your_name": "Santhosh",
        "partner_name": "Priya",
        "your_dob": "1998-05-14",
        "partner_dob": "1999-11-02",
        "met_place": "Madurai Meenakshi Temple",
        "met_date": "2021-02-14",
        "anniversary_place": "Kodaikanal",
        "anniversary_date": "2022-02-14",
        "sections": [
            {"heading": "My Dearest", "html": "<p>From the day we met, my world got <strong>brighter</strong>.</p>"},
            {"heading": "What I Promise", "html": "<ul><li><p>To laugh with you every day</p></li><li><p>To be your home</p></li></ul>"},
            {"heading": "The Question", "html": "<blockquote><p>Will you marry me?</p></blockquote>"},
        ],
    }
    return _pdf_response(sample, "demo")
