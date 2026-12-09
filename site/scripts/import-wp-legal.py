"""Turn the WordPress legal pages into content/legal/<slug>.json: privacy
policy, terms and conditions, modern slavery statement, support plan terms and
the certification programme terms.

  python3 -I scripts/import-wp-legal.py ../../wp-backup

Reads the Elementor data in the backup, because that is what WordPress shows:
post_content is only Elementor's fallback copy, and for the certification terms
it has lost part of the text.

The wording is the client's legal text and stays word for word. These are
the only changes, and fidelity checks should find nothing else:
  - the page title is the h1 (on the privacy policy and the terms it replaces
    an Elementor heading that already showed the page title), and headings are
    renamed so numbered sections are h2, with ids for the "On this page" list
  - clause lines that WordPress ran together with <br> become paragraphs and
    dash-led lines become lists. The letter of a lettered sub-clause ("a)" to
    "h)") goes in a span.mark of its own, so CSS can hang it in a gutter
  - bare email addresses become mailto links
  - em dashes go (house rule): one by one in EDITS, and in PATTERNS where the
    same phrase repeats. The import stops if an edit or pattern no longer
    matches, or if a dash is left anywhere on the page
  - one typo, in EDITS: "England and Wales.." loses a full stop
  - terms and conditions: the first paragraph (who and when) becomes the
    intro, and "Last updated: <date>" a meta row
  - certification terms (a whole HTML page in one Elementor widget): the top
    bar, contents list and footer line outside <main> are dropped, as the page
    has its own. The hero's title gives way to the h1, its intro and meta table
    become intro and meta, with labels in sentence case ("Effective date").
    "CLAUSE 01" becomes "1.", "SCHEDULE A" becomes "Schedule A:", the lead
    distribution cells become a list with a colon after each label, the fee
    label is lowercased, and the two "SIGN THE SLA NOW" banners keep their
    text with a "Sign the SLA" button
  - left out: the chat, call and email boxes after the modern slavery
    statement and the support plan terms (the site footer has the same
    details), and the plan prices and two Stripe "Get support" links above the
    support plan terms, until the client confirms the plan is still sold (no
    WordPress page linked to those terms)
"""
import html, json, os, re, sys
from html.parser import HTMLParser

WP = sys.argv[1]
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, "content", "legal")
os.makedirs(OUT, exist_ok=True)

SLA = ("https://eu.docusign.net/Member/PowerFormSigning.aspx?PowerFormId=75a98e3e-7e47-4009-ba5d-af3a81470fde"
       "&env=eu&acct=05b34493-dfe4-47f4-9587-57f697a00925&v=2")

DOCS = {
    "privacy-policy": {
        "id": "3",
        "title": "Privacy Policy",
        "description": "How Install Pros® collects, uses and protects your personal information, and the rights you have over it.",
        "levels": {"h3": "h2", "h4": "h3"},
    },
    "terms-and-conditions": {
        "id": "80",
        "title": "Terms and Conditions",
        "description": "The terms for installation, support and managed services supplied by Install Pros Group Ltd, trading as Install Pros®.",
        "levels": {},
    },
    "modern-slavery-statement": {
        "id": "2596",
        "title": "Modern Slavery Statement",
        "description": "The steps Install Pros Group Ltd takes to prevent modern slavery and human trafficking in its business and supply chains.",
        "levels": {"h1": None, "h3": "h2"},
    },
    "support-plan-terms": {
        "id": "2692",
        "title": "Support Plan Terms & Conditions",
        "description": "The terms of the Install Pros Support Plan: what it covers, call-outs, fair usage, minimum term, cancellation and liability.",
        "levels": {"h1": None},
        "editors": [1],  # the first text block is only the plan name above the prices
    },
    "install-pros-certification-tcs": {
        "id": "2944",
        "title": "Certification Programme Terms & Conditions",
        "description": "The terms for engineers who apply to join, or are accepted into, the Install Pros Certification Programme.",
        "levels": {},
    },
}

# (slug, old, new): the em dashes, and the one typo ("Wales.."). Every `old` must be found.
EDITS = [
    ("privacy-policy", "To perform our contract with you — booking", "To perform our contract with you: booking"),
    ("privacy-policy", "Our legitimate interests — running", "Our legitimate interests: running"),
    ("privacy-policy", "Legal obligations — tax", "Legal obligations: tax"),
    ("privacy-policy", "Your consent — optional", "Your consent: optional"),
    ("privacy-policy", "contact Will Corston — will@installpros.co.uk.", "contact Will Corston (will@installpros.co.uk)."),
    ("privacy-policy", "Will Corston — will@installpros.co.uk.</p>", "Will Corston (will@installpros.co.uk).</p>"),
    ("terms-and-conditions", "Jordan Baylis — jordan@installpros.co.uk", "Jordan Baylis (jordan@installpros.co.uk)"),
    ("terms-and-conditions", "data protection officer — jordan@installpros.co.uk", "data protection officer (jordan@installpros.co.uk)"),
    ("support-plan-terms", "England and Wales..", "England and Wales."),
    ("install-pros-certification-tcs", "managed by Install Pros — engineers must not", "managed by Install Pros; engineers must not"),
    ("install-pros-certification-tcs", "triggered in full — including internal sounder and external siren — in the",
     "triggered in full (including internal sounder and external siren) in the"),
    ("install-pros-certification-tcs", "normal working hours — either accepting", "normal working hours, either accepting"),
    ("install-pros-certification-tcs", "Install Pros — including Booked Job details and customer information — remains",
     "Install Pros (including Booked Job details and customer information) remains"),
    ("install-pros-certification-tcs", "obligation — including disclosure of", "obligation (including disclosure of"),
    ("install-pros-certification-tcs", "to any third party — will result", "to any third party) will result"),
    ("install-pros-certification-tcs", "documented — undocumented exceptions", "documented; undocumented exceptions"),
]
# Patterns that occur many times in one document.
PATTERNS = [
    ("terms-and-conditions", r"Schedule ([A-F]) –\s*", r"Schedule \1: "),
    ("support-plan-terms", r"Install Pros – Support Plan", "Install Pros Support Plan"),
    ("install-pros-certification-tcs", r"</strong> — means ", "</strong> means "),
    ("install-pros-certification-tcs", r"Part ([A-C]) — ", r"Part \1: "),
]


def rows(table):
    with open(os.path.join(WP, "tables", table + ".jsonl")) as f:
        for line in f:
            yield json.loads(line)


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", plain(s).lower()).strip("-")[:60]


def rewrite_href(href):
    href = html.unescape(href).strip()
    m = re.match(r"https?://(www\.)?installpros\.co\.uk(/[^?#]*)?(#.*)?", href)
    if m:
        path = m.group(2) or "/"
        if not path.endswith("/"):
            path += "/"
        return path + (m.group(3) or "")
    return href


class Body(HTMLParser):
    """Rebuilds the HTML from an allowlist with no styles. Tags not listed are
    dropped and their text kept; `levels` renames headings (None drops one,
    text and all)."""

    KEEP = {"p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "a", "br", "div",
            "table", "thead", "tbody", "tr", "th", "td"}
    RENAME = {"b": "strong", "i": "em", "h5": "h4", "h6": "h4"}
    CLASSES = {"callout", "fee"}  # the only classes that survive

    def __init__(self, levels):
        super().__init__(convert_charrefs=True)
        self.levels = levels
        self.out, self.stack = [], []
        self.skip = 0  # depth inside a dropped heading
        self.heading = None

    def handle_starttag(self, tag, attrs):
        if self.skip:
            if tag == self.skip_tag:
                self.skip += 1
            return
        if tag in self.levels:
            if self.levels[tag] is None:
                self.skip, self.skip_tag = 1, tag
                return
            tag = self.levels[tag]
        tag = self.RENAME.get(tag, tag)
        a = dict(attrs)
        cls = (a.get("class") or "").strip()
        if tag not in self.KEEP:
            return
        if tag == "div" and cls not in self.CLASSES:
            return  # layout only
        if tag in ("strong", "em") and self.heading:
            return  # headings are bold already
        if tag == "br":
            self.out.append("<br>")
            return
        if tag == "a":
            href = rewrite_href(a.get("href") or "")
            if not href:
                return  # pasted from a chat window: a link with nowhere to go
            ext = href.startswith("http")
            self.out.append(f'<a href="{html.escape(href, quote=True)}"'
                            + (' target="_blank" rel="noopener noreferrer">' if ext else ">"))
            self.stack.append("a")
            return
        if tag == "table":
            self.out.append('<div class="table-wrap"><table>')
            self.stack.append("table")
            return
        if tag in ("h2", "h3", "h4"):
            self.heading = tag
        self.stack.append(tag)
        self.out.append(f'<{tag} class="{cls}">' if cls in self.CLASSES else f"<{tag}>")

    def handle_endtag(self, tag):
        if self.skip:
            if tag == self.skip_tag:
                self.skip -= 1
            return
        if tag in self.levels:
            tag = self.levels[tag]
        tag = self.RENAME.get(tag, tag)
        if tag not in self.KEEP or tag == "br" or tag not in self.stack:
            return
        if tag in ("strong", "em") and self.heading:
            return
        while self.stack:
            t = self.stack.pop()
            self.out.append("</table></div>" if t == "table" else f"</{t}>")
            if t == tag:
                break
        if tag == self.heading:
            self.heading = None

    def handle_data(self, data):
        if not self.skip:
            self.out.append(html.escape(data.replace(" ", " "), quote=False))

    def result(self):
        return "".join(self.out)


def balance(part):
    """A <br>-split piece of a paragraph can open <strong> in one piece and
    close it in the next; close and reopen it so each piece stands alone."""
    for t in ("strong", "em", "a"):
        opens = len(re.findall(rf"<{t}[ >]", part))
        closes = part.count(f"</{t}>")
        if t == "a" and opens != closes:
            return part  # never split a link
        if closes > opens:
            part = f"<{t}>" * (closes - opens) + part
        elif opens > closes:
            part = part + f"</{t}>" * (opens - closes)
    return part


def tidy(body):
    """Paragraphs per clause line, lists for dash-led lines, a hanging indent for
    lettered sub-clauses, h2 ids for the contents list."""
    body = re.sub(r"\s+", " ", body)

    def split(m):
        inner = m.group(2)
        if "<br>" not in inner:
            return m.group(0)
        parts = [balance(p.strip()) for p in inner.split("<br>")]
        return "".join(f"<p{m.group(1) or ''}>{p}</p>" for p in parts if plain(p))

    body = re.sub(r"<p( [^>]*)?>(.*?)</p>", split, body)
    body = re.sub(r"<(\w+)( [^>]*)?>\s*(</?br>\s*)*</\1>", "", body)  # empty blocks
    body = re.sub(r"<(p|li|h[234])( [^>]*)?>\s+", r"<\1\2>", body)
    body = re.sub(r"\s+</(p|li|h[234])>", r"</\1>", body)
    body = re.sub(r"<p>(<strong>)?— ", r"<p class='dash'>\1", body)
    body = re.sub(r"((?:<p class='dash'>.*?</p>)+)",
                  lambda m: "<ul>" + re.sub(r"<p class='dash'>(.*?)</p>", r"<li>\1</li>", m.group(1)) + "</ul>", body)
    # Lettered sub-clause: only the letter and its space go in span.mark; a
    # <strong> around it stays where it was.
    body = re.sub(r"<p>(<strong>)?(\(?[a-z]{1,4}\))(</strong>)? ",
                  lambda m: f'<p class="sub">{m.group(1) or ""}<span class="mark">{m.group(2)} </span>{m.group(3) or ""}',
                  body)
    body = re.sub(r"(</(?:p|ul|ol|li|h[234]|div|table)>)", r"\1\n", body)
    body = re.sub(r"(<(?:ul|ol|div[^>]*)>)", r"\1\n", body)
    body = re.sub(r"\n\s+", "\n", body)

    toc, ids = [], set()

    def ident(m):
        text = plain(m.group(1))
        hid, n = slugify(text) or "section", 2
        while hid in ids:
            hid = f"{slugify(text)}-{n}"
            n += 1
        ids.add(hid)
        toc.append({"id": hid, "text": text})
        return f'<h2 id="{hid}">{m.group(1)}</h2>'

    body = re.sub(r"<h2>(.*?)</h2>", ident, body)
    return body.strip(), toc


def certification(src):
    """The certification terms are a whole HTML document in one Elementor HTML
    widget. Pull out the hero and the two "sign the SLA" banners, and map its
    layout classes onto plain headings, lists and paragraphs."""
    main = re.search(r"<main[^>]*>(.*)</main>", src, re.S).group(1)
    main = re.sub(r"<!--.*?-->", "", main, flags=re.S)
    intro = plain(re.search(r'<p class="hero-intro">(.*?)</p>', main, re.S).group(1))
    meta = [{"label": plain(l).capitalize(), "value": plain(v)} for l, v in
            re.findall(r'<span class="meta-label">(.*?)</span><span class="meta-value">(.*?)</span>', main)]
    banners = [{"title": plain(t), "text": plain(x)} for t, x in re.findall(
        r'<div class="join-banner-text">\s*<strong>(.*?)</strong>\s*<span>(.*?)</span>', main, re.S)]
    main = re.sub(r'<div class="hero">.*?<div class="meta-table">.*?</div>\s*</div>\s*</div>', "", main, flags=re.S)
    main = re.sub(r'<div class="join-banner"[^>]*>.*?</a>\s*</div>', "", main, flags=re.S)

    def clause(m):
        label, title = m.group(1).strip(), m.group(2)
        n = re.match(r"CLAUSE (\d+)", label)
        if n:
            return f"<h2>{int(n.group(1))}. {title}</h2>"
        return f"<h2>{label.title()}: {title}</h2>"  # SCHEDULE A

    main = re.sub(r'<div class="clause-num">(.*?)</div>\s*<h2>(.*?)</h2>', clause, main, flags=re.S)
    main = re.sub(r'<div class="part-head">(.*?)</div>', r"<h3>\1</h3>", main, flags=re.S)
    main = re.sub(r'<div class="sub-head">(.*?)</div>', r"<h4>\1</h4>", main, flags=re.S)
    main = re.sub(r'<div class="notice(?:-grey)?">', '<div class="callout">', main)
    main = re.sub(r'<div class="flow-cell"><strong>(.*?)</strong><span>(.*?)</span></div>',
                  r"<li><strong>\1</strong>: \2</li>", main, flags=re.S)
    main = re.sub(r'<div class="flow-grid">(.*?)</div>', r"<ul>\1</ul>", main, flags=re.S)
    main = re.sub(r'<div class="schedule-box">\s*<div class="fee">(.*?)</div>\s*<div class="fee-label">(.*?)</div>\s*</div>',
                  lambda m: f'<p class="fee"><strong>{plain(m.group(1))}</strong> {plain(m.group(2)).lower()}</p>',
                  main, flags=re.S)
    return main, intro, meta, banners


# --- Load the Elementor data ---------------------------------------------------
want = {d["id"]: slug for slug, d in DOCS.items()}
widgets = {}


def walk(node, acc):
    if isinstance(node, dict):
        if node.get("widgetType"):
            acc.append(node)
        for v in node.values():
            walk(v, acc)
    elif isinstance(node, list):
        for v in node:
            walk(v, acc)


for d in rows("postmeta"):
    pid = str(d["post_id"])
    if pid in want and d["meta_key"] == "_elementor_data":
        acc = []
        walk(json.loads(d["meta_value"]), acc)
        widgets[want[pid]] = acc

for slug, doc in DOCS.items():
    ws = widgets[slug]
    intro, meta, banners = None, [], []
    if slug == "install-pros-certification-tcs":
        src, intro, meta, banners = certification(next(w for w in ws if w["widgetType"] == "html")["settings"]["html"])
    else:
        eds = [w["settings"]["editor"] for w in ws if w["widgetType"] == "text-editor"]
        src = "".join(eds[i] for i in doc.get("editors", range(len(eds))))
    src = re.sub(r"<!--.*?-->", "", src, flags=re.S)

    parser = Body(doc["levels"])
    parser.feed(src)
    parser.close()
    body = parser.result()

    for eslug, old, new in EDITS:
        if eslug == slug:
            if old not in body:
                sys.exit(f"edit not found in {slug}: {old[:70]}")
            body = body.replace(old, new)
    for eslug, pat, rep in PATTERNS:
        if eslug == slug:
            body, n = re.subn(pat, rep, body)
            if not n:
                sys.exit(f"pattern not found in {slug}: {pat}")

    body, toc = tidy(body)
    # Bare email addresses become mailto links; ones already in a link stay put.
    body = "".join(part if part.startswith("<a ") else
                   re.sub(r"\b([\w.+-]+@[\w-]+(?:\.[\w-]+)+)\b", r'<a href="mailto:\1">\1</a>', part)
                   for part in re.split(r"(<a .*?</a>)", body))

    if slug == "terms-and-conditions":
        # The first paragraph is the document's own header: who and when.
        m = re.match(r"<p>(.*?)</p>\s*<p>(?:<strong>)?Last updated: (.*?)(?:</strong>)?</p>\s*", body)
        if not m:
            sys.exit("terms header not found")
        intro, meta = plain(m.group(1)), [{"label": "Last updated", "value": plain(m.group(2))}]
        body = body[m.end():]

    page = {
        "slug": slug,
        "path": f"/{slug}/",
        "title": doc["title"],
        "seo": {"title": f"{doc['title']} | Install Pros®", "description": doc["description"]},
        "intro": intro,
        "meta": meta,
        "cta": {"href": SLA, "label": "Sign the SLA", "banners": banners} if banners else None,
        "toc": toc,
        "html": body,
    }
    # Everything that reaches the page, not only the body.
    seen = " ".join([plain(body), intro or "", doc["title"], doc["description"]]
                    + [f"{m['label']} {m['value']}" for m in meta]
                    + [f"{b['title']} {b['text']}" for b in banners]
                    + ([page["cta"]["label"]] if page["cta"] else []))
    left = [x for x in re.findall(r".{0,60}[—–].{0,40}", seen) if "—" in x or " – " in x]
    if left:
        sys.exit(f"dash left in {slug}: {left}")

    json.dump(page, open(os.path.join(OUT, slug + ".json"), "w"), indent=1, ensure_ascii=False)
    print(f"{slug}: {len(plain(body).split())} words, {len(toc)} sections")
