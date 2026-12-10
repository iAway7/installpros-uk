"""Turn the WordPress blog posts (Gutenberg blocks from the 3 Dec 2026 backup)
into content/posts/<slug>.json, content/categories.json and the featured images
in public/blog/.

Reads the tables and uploads extracted from the backup (wp-backup/, outside the
repo because the dump has personal data). Needs Pillow for the images:

  python3 scripts/import-wp-posts.py ../../wp-backup

The post body is kept as HTML, cut down to a short list of tags with no
classes or inline styles, so the site's own styles do all the work. On the way:
  - links to installpros.co.uk become relative, tracking params dropped
  - h1 inside a post becomes h2 (the title is the page's only h1)
  - every h2 gets an id for the "On this page" list
  - tables get a scrolling wrapper for phones
  - the YouTube embed becomes a privacy-enhanced iframe
  - no em dashes (house rule), same spelling and claim fixes as the pages
"""
import html, json, os, re, sys
from html.parser import HTMLParser
from PIL import Image

WP = sys.argv[1]
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(SITE, "content", "posts")
IMG = os.path.join(SITE, "public", "blog")
os.makedirs(OUT, exist_ok=True)
os.makedirs(IMG, exist_ok=True)

FIXES = {"Installtion": "Installation", "Accesories": "Accessories", "Instalation": "Installation",
         "FAQ's": "FAQs", "focussing": "focusing",
         "Our certified engineers": "Our engineers", "our certified engineers": "our engineers",
         "Our certified experts": "Our experts"}
FLAGS = re.compile(r"£|\bcertified\b|\baccredit\w*|\bauthori[sz]ed\b|only UK-based|100% success|\bapproved\b|guarantee|before publi", re.I)

# An Ads banner with the old logo and a review badge baked in; the post reads
# fine without it.
DROP_IMAGES = {"Would-you-like-your-Starlink-Supplied-Installed-by-a-Professional-1125-x-600-px-6"}
# Featured images that are banners rather than photos: the post gets no image.
DROP_FEATURED = {"Would-you-like-your-Starlink-Supplied-Installed-by-a-Professional-1125-x-600-px-6"}
LINK_FIXES = {"/prject-kuiper-installation/": "/project-kuiper-installation/"}

# Claims we cannot back, removed rather than rewritten: Will confirmed no
# accreditations (17 Nov 2026), and the site's own terms say speeds and response
# times are not guaranteed and offer only workmanship and No-Install guarantees.
# "24/7 support" stays: the site claims it on every page and the terms sell it
# as Advanced Cover. what-is-amazon-leo went live with the AI draft's
# notes to the editor still in it; those sentences go.
# Each `old` must be found, or the import stops.
EDITS = [
    ("can-i-use-a-landline-with-starlink", "<strong>Starlink Approved</strong>: ", "<strong>Starlink</strong>: "),
    ("how-smart-home-tech-can-help-elderly-or-disabled-residents-live-independently",
     "Install Pros® has been a leading name in smart home installations in the UK for years. ", ""),
    ("how-to-get-internet-at-sea-starlink-maritime-explained",
     " At Install Pros®, we lead in Starlink Maritime installations across the UK.", ""),
    ("how-to-get-internet-at-sea-starlink-maritime-explained", "highly trained and certified.", "highly trained."),
    ("how-to-get-internet-at-sea-starlink-maritime-explained",
     "We guarantee your satisfaction and offer ongoing support", "We offer ongoing support"),
    ("how-to-get-internet-at-sea-starlink-maritime-explained",
     "<h4>Customer Satisfaction Guarantee</h4>\n<p>We're committed to making sure you're happy with your Starlink "
     "Maritime installation. Our guarantee shows our dedication to quality and service.</p>\n", ""),
    ("smart-home-security-systems-vs-traditional-alarms-which-is-better",
     "<li>Guarantees that provide peace of mind for homeowners</li>\n", ""),
    ("smart-home-security-systems-vs-traditional-alarms-which-is-better",
     "<h4>Professional Standards and Guarantees</h4>\n<p>Install Pros® follows the highest standards and offers solid "
     "guarantees. This gives you confidence in your system's installation.</p>\n", ""),
    ("starlink-for-events-temporary-high-speed-internet-without-the-cabling-headache",
     ", you are getting <strong>guaranteed uptime</strong>.", ", you get a connection planned for the event."),
    ("starlink-for-events-temporary-high-speed-internet-without-the-cabling-headache",
     " with 0% obstructions.", " with a clear view of the sky."),
    # The last link to the old shared quote form; the events page has the quote button for this reader.
    ("starlink-for-events-temporary-high-speed-internet-without-the-cabling-headache",
     '<a href="/contact-details/">Get a free quote today</a>',
     '<a href="/starlink-installation-for-events/">Get a free quote today</a>'),
    ("what-are-the-common-uses-of-home-automation-a-expert-guide",
     "How Install Pros® is Leading the UK Smart Home Revolution", "How Install Pros® Can Help"),
    ("what-is-amazon-leo",
     "<p>Exact throughput guarantees, data allowances and pricing for Amazon LEO residential tiers should be confirmed "
     "with official Amazon or authorised provider materials before publication.</p>\n", ""),
    ("what-is-amazon-leo",
     " Install Pros® position themselves as an installer capable of supporting Amazon LEO equipment across the UK; "
     "before publishing, confirm their authorised status with the provider.", ""),
    ("what-is-amazon-leo",
     " Any specific claims about speeds (for example, references to speeds 400 or gigabit per second targets) should "
     "be verified against company releases and independent tests before publication.", ""),
    ("what-is-amazon-leo",
     " Public announcements about launch partners and schedules should be referenced directly; where specific "
     "providers such as United Launch Alliance have been named in filings or press releases, those partnerships "
     "should be summarised with dates and the expected number of satellites per manifest where available.", ""),
    ("what-is-amazon-leo",
     " Any announced AWS integrations should be referenced directly for precise details on services, regions and "
     "timelines.", ""),
    ("what-is-amazon-leo",
     " Where companies or partners have provided estimated timelines, include those dates; otherwise describe the "
     "plan in phases (pilot → regional availability → global scale‑up).", ""),
    ("what-is-amazon-leo", "Install Pros® and other authorised installers can assist", "Install Pros® can assist"),
    ("what-is-amazon-leo", "book a site survey with an authorised installer", "book a site survey with an installer"),
    ("what-is-amazon-leo", "contacting an authorised installer such as Install Pros®", "contacting an installer such as Install Pros®"),
]


def rows(table):
    with open(os.path.join(WP, "tables", table + ".jsonl")) as f:
        for line in f:
            yield json.loads(line)


def clean_text(s):
    s = s.replace(" ", " ")
    s = re.sub(r"\s*—\s*", ", ", s)
    for a, b in FIXES.items():
        s = s.replace(a, b)
    return s


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", plain(s).lower()).strip("-")[:60]


def rewrite_href(href):
    href = html.unescape(href).strip()
    if "docs.google.com" in href:
        return "/"  # a Google Doc link left in by mistake on the "Install Pros" name
    m = re.match(r"https?://(www\.)?installpros\.co\.uk(/[^?#]*)?(#.*)?", href)
    if m:
        path = m.group(2) or "/"
        if not path.endswith("/"):
            path += "/"
        return LINK_FIXES.get(path, path) + (m.group(3) or "")
    return href


class Body(HTMLParser):
    """Rebuilds the post HTML from an allowlist. Anything not listed is dropped
    but its text is kept."""

    KEEP = {"p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "a", "table", "thead",
            "tbody", "tr", "th", "td", "blockquote", "br", "figure", "figcaption", "img"}
    RENAME = {"b": "strong", "i": "em", "h1": "h2", "h5": "h4", "h6": "h4"}
    VOID = {"br", "img"}

    def __init__(self, images):
        super().__init__(convert_charrefs=True)
        self.images = images  # src url -> (public path, w, h) or None to drop
        self.out = []
        self.stack = []
        self.toc = []
        self.ids = set()
        self.heading = None  # (index in out, tag) while inside a heading
        self.skip_figure = 0

    def handle_starttag(self, tag, attrs):
        tag = self.RENAME.get(tag, tag)
        a = dict(attrs)
        if self.skip_figure:
            if tag == "figure":
                self.skip_figure += 1
            return
        if tag == "figure" and "wp-block-embed" in (a.get("class") or ""):
            self.stack.append("embed")
            self.out.append("\0EMBED\0")
            return
        if tag not in self.KEEP:
            return
        if tag == "img":
            got = self.images.get(a.get("src", ""))
            if got:
                src, w, h = got
                alt = html.escape(clean_text(a.get("alt") or ""), quote=True)
                self.out.append(f'<img src="{src}" alt="{alt}" width="{w}" height="{h}" loading="lazy" decoding="async">')
            return
        if tag == "figure":
            # A figure whose image is dropped goes with it.
            self.stack.append("figure")
            self.out.append("<figure>")
            return
        if tag in ("strong", "em") and self.heading:
            return  # headings are bold already
        if tag == "a":
            href = rewrite_href(a.get("href", ""))
            if href.startswith("http"):
                self.out.append(f'<a href="{html.escape(href, quote=True)}" target="_blank" rel="noopener noreferrer">')
            else:
                self.out.append(f'<a href="{html.escape(href, quote=True)}">')
            self.stack.append("a")
            return
        if tag == "table":
            self.out.append('<div class="table-wrap"><table>')
            self.stack.append("table")
            return
        if tag in ("h2", "h3", "h4"):
            self.heading = (len(self.out), tag)
        if tag not in self.VOID:
            self.stack.append(tag)
        self.out.append(f"<{tag}>")

    def handle_endtag(self, tag):
        tag = self.RENAME.get(tag, tag)
        if self.skip_figure:
            if tag == "figure":
                self.skip_figure -= 1
            return
        if tag == "figure" and self.stack and self.stack[-1] == "embed":
            self.stack.pop()
            return
        if tag not in self.KEEP or tag in self.VOID:
            return
        if tag in ("strong", "em") and self.heading:
            return
        if tag not in self.stack:
            return
        while self.stack:
            t = self.stack.pop()
            if t == "table":
                self.out.append("</table></div>")
            else:
                self.out.append(f"</{t}>")
            if t == tag:
                break
        if self.heading and tag == self.heading[1]:
            i, t = self.heading
            text = plain("".join(self.out[i + 1:-1]))
            if t == "h2":
                hid = slugify(text) or "section"
                n = 2
                while hid in self.ids:
                    hid = f"{slugify(text)}-{n}"; n += 1
                self.ids.add(hid)
                self.out[i] = f'<h2 id="{hid}">'
                self.toc.append({"id": hid, "text": text})
            self.heading = None

    def handle_data(self, data):
        if self.skip_figure:
            return
        if self.stack and self.stack[-1] == "embed":
            m = re.search(r"youtube\.com/watch\?v=([\w-]{6,})|youtu\.be/([\w-]{6,})", data)
            if m:
                vid = m.group(1) or m.group(2)
                i = self.out.index("\0EMBED\0")
                self.out[i] = (f'<figure class="embed"><iframe src="https://www.youtube-nocookie.com/embed/{vid}" '
                               f'title="Video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" '
                               f'allowfullscreen></iframe></figure>')
            return
        self.out.append(html.escape(clean_text(data), quote=False))

    def result(self):
        s = "".join(x for x in self.out if x != "\0EMBED\0")
        s = re.sub(r"<(p|li|h[234]|figure)>\s*</\1>", "", s)  # empty blocks
        s = re.sub(r"<figure>\s*</figure>", "", s)
        s = re.sub(r"\n{2,}", "\n", s)
        return s.strip()


def webp(src_rel, name, max_w=1600):
    """Saves an upload as public/blog/<name>.webp, at most max_w wide."""
    out = os.path.join(IMG, name + ".webp")
    im = Image.open(os.path.join(WP, "raw", "uploads", src_rel))
    im = im.convert("RGBA" if im.mode in ("P", "LA", "RGBA") else "RGB")
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    if not os.path.exists(out):
        im.save(out, "WEBP", quality=78, method=6)
    return f"/blog/{name}.webp", im.width, im.height


# --- Load the tables -------------------------------------------------------
posts, attachments = {}, {}
for d in rows("posts"):
    if d["post_type"] == "post" and d["post_status"] == "publish":
        posts[str(d["ID"])] = d
    elif d["post_type"] == "attachment":
        attachments[str(d["ID"])] = d

want = {"_thumbnail_id", "rank_math_title", "rank_math_description", "rank_math_primary_category",
        "_wp_attached_file", "_wp_attachment_image_alt"}
meta = {}
for d in rows("postmeta"):
    pid = str(d["post_id"])
    if d["meta_key"] in want and (pid in posts or pid in attachments):
        meta.setdefault(pid, {})[d["meta_key"]] = d["meta_value"]

terms = {str(d["term_id"]): d for d in rows("terms")}
cats = {}
for d in rows("term_taxonomy"):
    if d["taxonomy"] == "category":
        cats[str(d["term_taxonomy_id"])] = {"id": str(d["term_id"]), "slug": terms[str(d["term_id"])]["slug"],
                                            "name": plain(terms[str(d["term_id"])]["name"])}
post_cats = {}
for d in rows("term_relationships"):
    t = cats.get(str(d["term_taxonomy_id"]))
    if t and str(d["object_id"]) in posts:
        post_cats.setdefault(str(d["object_id"]), []).append(t)

by_file = {}  # upload path (no size suffix, no extension) -> attachment file
for aid, m in meta.items():
    f = m.get("_wp_attached_file")
    if f:
        by_file[re.sub(r"\.\w+$", "", f)] = (f, m.get("_wp_attachment_image_alt", ""))


def inline_images(body):
    found = {}
    for src in re.findall(r'<img[^>]+src="([^"]+)"', body):
        m = re.search(r"/wp-content/uploads/(.+?)(-\d+x\d+)?\.\w+$", src)
        if not m:
            continue
        key = m.group(1)
        base = os.path.basename(key)
        if base in DROP_IMAGES or key not in by_file:
            found[src] = None
            continue
        found[src] = webp(by_file[key][0], slugify(key))
    return found


def title_tag(raw, title, cat):
    if not raw:
        return f"{title} | Install Pros®"
    return plain(raw.replace("%title%", title).replace("%sep%", "|").replace("%sitename%", "Install Pros®")
                 .replace("%primary_category%", cat).replace("%page%", ""))


def excerpt(desc, body):
    if desc:
        return clean_text(plain(desc))
    first = plain(re.search(r"<p>(.*?)</p>", body, re.S).group(1)) if "<p>" in body else ""
    if len(first) <= 160:
        return first
    return first[:157].rsplit(" ", 1)[0].rstrip(",.;:") + "..."


# --- Write ----------------------------------------------------------------
flags, count, used_cats = [], 0, {}
for pid, p in posts.items():
    m = meta.get(pid, {})
    slug = p["post_name"]
    title = clean_text(plain(p["post_title"]))
    pcats = post_cats.get(pid, [])
    primary = next((c for c in pcats if c["id"] == m.get("rank_math_primary_category")), pcats[0] if pcats else None)
    pcats = [primary] + [c for c in pcats if c is not primary] if primary else []

    raw = re.sub(r"<!--.*?-->", "", p["post_content"], flags=re.S)
    parser = Body(inline_images(raw))
    parser.feed(raw)
    parser.close()
    body = parser.result()
    for eslug, old, new in EDITS:
        if eslug == slug:
            if old not in body:
                sys.exit(f"edit not found in {slug}: {old[:60]}")
            body = body.replace(old, new)

    image = None
    tid = m.get("_thumbnail_id")
    if tid and tid in meta and meta[tid].get("_wp_attached_file"):
        f = meta[tid]["_wp_attached_file"]
        base = os.path.basename(re.sub(r"\.\w+$", "", f))
        if base not in DROP_FEATURED:
            src, w, h = webp(f, slugify(re.sub(r"\.\w+$", "", f)))
            image = {"src": src, "width": w, "height": h, "alt": clean_text(plain(meta[tid].get("_wp_attachment_image_alt", ""))) or title}

    words = len(plain(body).split())
    post = {
        "slug": slug,
        "path": f"/{slug}/",
        "title": title,
        "seo": {"title": title_tag(m.get("rank_math_title"), title, primary["name"] if primary else ""),
                "description": excerpt(m.get("rank_math_description"), body)},
        "excerpt": excerpt(m.get("rank_math_description") or p["post_excerpt"], body),
        "date": p["post_date"].replace(" ", "T"),
        "modified": p["post_modified"].replace(" ", "T"),
        "categories": [c["slug"] for c in pcats],
        "image": image,
        "readingMinutes": max(1, round(words / 230)),
        "toc": parser.toc,
        "html": body,
    }
    for c in pcats:
        used_cats.setdefault(c["slug"], {"slug": c["slug"], "name": c["name"], "count": 0})["count"] += 1
    blob = title + " " + plain(body)
    for x in FLAGS.finditer(blob):
        flags.append(f"{slug}: ...{blob[max(0, x.start() - 90):x.end() + 60]}...")
    json.dump(post, open(os.path.join(OUT, slug + ".json"), "w"), indent=1, ensure_ascii=False)
    count += 1

json.dump(sorted(used_cats.values(), key=lambda c: -c["count"]),
          open(os.path.join(SITE, "content", "categories.json"), "w"), indent=1, ensure_ascii=False)
open(os.path.join(WP, "content", "post-flags.txt"), "w").write("\n".join(flags) + "\n")
print(count, "posts,", len(used_cats), "categories,", len(os.listdir(IMG)), "images,", len(flags), "phrases to review")
