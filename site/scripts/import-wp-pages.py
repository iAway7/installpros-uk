"""Turn the WordPress pages (Elementor blocks from the 3 Dec 2026 backup) into
the typed JSON the site renders: content/pages/<slug>.json.

Run with the folder that holds the extracted blocks (wp-backup/content/pages,
outside the repo because the dump it came from has personal data):

  python3 -I scripts/import-wp-pages.py ../../wp-backup/content/pages content/pages

Copy rules applied on the way in, so the pages start clean:
  - no em dashes (house rule): each one becomes a comma
  - spelling slips fixed (Installtion, Accesories, ...)
  - prices, "certified", "accredited" and "authorised" are reported, not
    silently kept: the last three got the Google Ads disapproved on 17 Nov.
"""
import html, json, os, re, sys

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

FIXES = {"Installtion": "Installation", "Accesories": "Accessories", "Instalation": "Installation",
         "FAQ's": "FAQs", "focussing": "focusing", "Nortern": "Northern",
         # Claims we cannot back (Will, 17 Nov 2026: no accreditations; the
         # "only UK company" line has no source).
         "We\u2019re the only UK-based company using all-metal mounts, ensuring top-quality and discreet installations.":
             "We use all-metal mounts for secure, discreet installations that last.",
         "Our certified engineers": "Our engineers", "our certified engineers": "our engineers",
         "Our certified experts": "Our experts", " 100% success rate.": ""}
FLAGS = re.compile(r"£|\bcertified\b|\baccredit\w*|\bauthori[sz]ed\b|only UK-based|100% success", re.I)
# The posts index is its own page; the other is a noindex draft. The legal
# pages come from scripts/import-wp-legal.py (the extended warranty and the
# security care plan are terms too, so they go there), and the contact,
# reviews, locations, thank-you and after-payment pages are routes of their
# own (src/app/contact-us, src/app/customer-reviews, src/app/locations,
# src/app/thank-you*, src/app/*-booking*), so this script must not write them
# back.
SKIP = {"blog", "commercial-starlink-installation-new-content", "contact-us", "privacy-policy", "terms-and-conditions",
        "modern-slavery-statement", "support-plan-terms", "install-pros-certification-tcs", "customer-reviews", "locations",
        "10-year-extended-warranty", "installpros-security-support-plan",
        # /contact-details/ forwards to the funnel (next.config.mjs).
        "contact-details", "thank-you", "thank-you-marine", "thank-you-security", "thank-you-game-simulators",
        "starlink-booking-payment", "starlink-install-booking", "starlink-survey-booking", "networking-booking-payment",
        "security-booking-payment"}


def text(s):
    s = html.unescape(re.sub(r"<br\s*/?>", "\n", s or ""))
    s = re.sub(r"</p>\s*<p[^>]*>", "\n\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = re.sub(r"\s*—\s*", ", ", s)
    s = re.sub(r"[ \t ]+", " ", s)
    for a, b in FIXES.items():
        s = s.replace(a, b)
    s = re.sub(r"We\u2019re (one of )?the only UK-based (company|providers?) using all-metal mounts, ensuring", "We use all-metal mounts, ensuring", s)
    s = s.replace("We\u2019re the only UK-based installation company that provides aftercare & support",
                  "We provide aftercare and support")
    return s.strip()


def paras(s):
    return [p.strip() for p in text(s).split("\n\n") if p.strip()]


def heads(sec, *tags):
    return [text(b["text"]) for b in sec if b["t"] == "h" and b.get("tag") in tags and text(b["text"])]


def first(xs, default=""):
    return xs[0] if xs else default


def kind(sec, i, n):
    ts = [b["t"] for b in sec]
    tags = [b.get("tag") for b in sec if b["t"] == "h"]
    texts = " ".join(b.get("text", "") for b in sec if b["t"] == "h")
    srcs = " ".join(b.get("src", "") for b in sec if b["t"] in ("img", "bg"))
    codes = " ".join(b.get("code", "") + b.get("html", "")[:300] for b in sec if b["t"] in ("shortcode", "html"))
    if "independent installers" in texts.lower(): return "disclaimer"
    if "faq" in ts: return "faq"
    if "posts" in ts: return "related"
    if "UK-Map" in srcs: return "coverage"
    if i == 0 and "h1" in tags: return "hero"
    if ts.count("iconbox") >= 2: return "cards"
    if "pricing" in ts: return "pricing"
    if "form" in ts: return "form"
    if ("trustindex" in codes or "rating" in ts) and ts.count("h") <= 2: return "reviews"
    if "span" in tags and "img" in ts: return "spotlight"
    if (i >= n - 3 and ("h1" in tags or "h2" in tags) and "button" in ts) or ("paperform" in codes and i > 0): return "cta"
    if "h" in ts or "text" in ts: return "prose"
    return "other"


def section(k, sec):
    h1, h2, h3 = heads(sec, "h1"), heads(sec, "h2"), heads(sec, "h3", "h4")
    ps = heads(sec, "p", "span", "div") + [p for b in sec if b["t"] == "text" for p in paras(b["html"])]
    lists = [text(x) for b in sec if b["t"] == "list" for x in b["items"]]
    if k == "hero":
        return {"kind": k, "title": first(h1), "eyebrow": first(h2), "note": first(ps)}
    if k == "reviews":
        return {"kind": k, "title": first(h2, "Top-rated by our clients")}
    if k == "cards":
        items = [{"title": text(b["title"]), "text": text(b["text"])} for b in sec if b["t"] == "iconbox"]
        return {"kind": k, "title": first(h2 + h1), "subtitle": first(h3), "items": items}
    if k == "spotlight":
        return {"kind": k, "eyebrow": first(heads(sec, "span")), "title": first(h2 + h1), "text": first(heads(sec, "p") + ps[1:])}
    if k == "coverage":
        return {"kind": k, "title": first(h2 + h1), "text": first(ps)}
    if k == "faq":
        items = [{"q": text(i["q"]), "a": text(i["a"])} for b in sec if b["t"] == "faq" for i in b["items"]]
        return {"kind": k, "title": "FAQs", "items": items}
    if k == "related":
        return {"kind": k, "title": first(h1 + h2)}
    if k == "cta":
        return {"kind": k, "title": first(h1 + h2), "text": first(ps)}
    if k == "prose":
        return {"kind": k, "title": first(h2 + h1), "subtitle": first(h3), "paragraphs": ps, "list": lists}
    return {"kind": k, "blocks": sec}


flags = []
count = 0
for name in sorted(os.listdir(SRC)):
    if not name.endswith(".json"): continue
    d = json.load(open(os.path.join(SRC, name)))
    slug = name[:-5]
    if d["type"] != "page" or slug in SKIP: continue
    secs = d["sections"]; n = len(secs)
    kinds = [kind(s, i, n) for i, s in enumerate(secs)]
    page = {
        "slug": slug, "path": d["path"], "wpTitle": text(d["title"]),
        "seo": {"title": text(d["seo"]["title"]).replace("%sep%", "|").replace("%sitename%", "Install Pros®"),
                "description": text(d["seo"]["description"])},
        "disclaimer": "disclaimer" in kinds,
        "sections": [section(k, s) for k, s in zip(kinds, secs) if k != "disclaimer"],
    }
    blob = json.dumps(page, ensure_ascii=False)
    for m in FLAGS.finditer(blob):
        flags.append(f"{slug}: ...{blob[max(0, m.start() - 70):m.end() + 50]}...")
    json.dump(page, open(os.path.join(OUT, slug + ".json"), "w"), indent=1, ensure_ascii=False)
    count += 1
print(count, "pages written")
print(len(flags), "phrases to review")
open(os.path.join(SRC, "..", "import-flags.txt"), "w").write("\n".join(flags) + "\n")
