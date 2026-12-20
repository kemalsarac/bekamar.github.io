"""Match supplied T-ONE plates and build the static BEKAMAR product pages."""
from collections import Counter
from hashlib import sha256
from html import escape
from io import BytesIO
import json
from math import log10
from pathlib import Path
import re
import unicodedata

from PIL import Image, ImageChops, ImageOps, ImageStat

ROOT = Path(__file__).resolve().parents[1]
KALE = ROOT / "kale"
CATALOG = ROOT / "assets/optimized/kale/t-one/products.json"
SOURCES = ROOT / "assets/t-one_products"
OUTPUT = CATALOG.parent / "plates"


def key(name):
    name = unicodedata.normalize("NFKD", name.casefold().replace("ı", "i"))
    tokens = re.findall(r"[a-z0-9]+", name.encode("ascii", "ignore").decode())
    while tokens and tokens[-1] in {"porselen", "plaka"}:
        tokens.pop()
    # The supplied Çimento file omits its finish. The official listing has one
    # corresponding SKU and explicitly labels it Mat.
    if tokens == ["luxury", "cement", "cimento"]:
        tokens.append("mat")
    return " ".join(tokens)


def match_images(products):
    by_name = {}
    for file in sorted(SOURCES.rglob("*")):
        if file.is_file() and file.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
            normalized = key(file.stem)
            if normalized in by_name:
                raise ValueError(f"Ambiguous local photos: {file.name} and {by_name[normalized].name}")
            by_name[normalized] = file
    counts = Counter(key(item["name"]) for item in products)
    matched, missing = {}, []
    for item in products:
        normalized = key(item["name"])
        file = by_name.get(normalized)
        if file is None or counts[normalized] != 1:
            missing.append(item["code"])
        else:
            matched[item["code"]] = file
    return matched, missing, sorted(set(by_name.values()) - set(matched.values()))


def optimize(products, matched):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    shared = {}
    for item in products:
        source = matched.get(item["code"])
        if source is None:
            item.pop("media", None)
            continue
        payload = source.read_bytes()
        digest = sha256(payload).hexdigest()
        if digest not in shared:
            target = OUTPUT / f'{item["slug"]}.webp'
            with Image.open(BytesIO(payload)) as original:
                image = ImageOps.exif_transpose(original)
                image.load()
                if original.format == "WEBP" and original.getexif().get(274, 1) == 1:
                    webp = payload
                else:
                    buffer = BytesIO()
                    settings = {"quality": 91, "method": 6}
                    if image.info.get("icc_profile"):
                        settings["icc_profile"] = image.info["icc_profile"]
                    image.save(buffer, format="WEBP", **settings)
                    webp = buffer.getvalue()
                if not target.exists() or target.read_bytes() != webp:
                    target.write_bytes(webp)
                shared[digest] = {"path": target.relative_to(ROOT).as_posix(), "width": image.width, "height": image.height}
        item["media"] = {**shared[digest], "source": source.relative_to(ROOT).as_posix()}
    return list(shared.values())


CARD_IMAGE_SIZES = "auto, (max-width: 700px) 46vw, (max-width: 1100px) 30vw, 22vw"


def plate_preview(media, *, width_limit=720, fallback=None):
    source = ROOT / media["path"]
    with Image.open(source) as image:
        image.thumbnail((width_limit, width_limit * 2), Image.Resampling.LANCZOS)
        buffer = BytesIO()
        settings = {"quality": 90 if width_limit == 400 else 84, "method": 6}
        if image.info.get("icc_profile"):
            settings["icc_profile"] = image.info["icc_profile"]
        image.save(buffer, format="WEBP", **settings)
        data = buffer.getvalue()
        if fallback is not None:
            if image.width >= fallback["width"] or len(data) > (ROOT / fallback["path"]).stat().st_size * .88:
                return fallback
            buffer.seek(0)
            with Image.open(buffer) as decoded:
                differences = ImageStat.Stat(ImageChops.difference(image.convert("RGB"), decoded.convert("RGB")))
            mse = sum(channel ** 2 for channel in differences.rms) / 3
            if (mse and 10 * log10(255 ** 2 / mse) < 38) or max(differences.mean) > 2.5:
                return fallback
        if len(data) >= source.stat().st_size:
            return media
        folder = "previews-small" if width_limit == 400 else "previews"
        preview = CATALOG.parent / folder / source.name
        preview.parent.mkdir(parents=True, exist_ok=True)
        preview.write_bytes(data)
        return {"path": preview.relative_to(ROOT).as_posix(), "width": image.width, "height": image.height}


def image_markup(item, prefix, *, eager=False, preview=False):
    media = item.get("media")
    if not media:
        return '<span class="kale-tone-card__placeholder">Plaka görseli mevcut değil</span>'
    responsive = ""
    if preview:
        plate = media
        media = plate_preview(plate)
        small = plate_preview(plate, width_limit=400, fallback=media)
        if small["width"] < media["width"]:
            responsive = (
                f' srcset="{escape(prefix + small["path"])} {small["width"]}w, '
                f'{escape(prefix + media["path"])} {media["width"]}w" sizes="{CARD_IMAGE_SIZES}"'
            )
    return (f'<img src="{escape(prefix + media["path"])}" '
            f'width="{media["width"]}" height="{media["height"]}" '
            f'alt="{escape(item["name"] + " görseli") if eager else ""}" '
            f'loading="{"eager" if eager else "lazy"}" decoding="async"{responsive}>')


def card(item):
    name = escape(item["name"])
    specs = escape(" · ".join(item[key] for key in ("dimensions", "thickness") if item[key]))
    search = escape(" ".join(filter(None, (item["code"], item["collection"], item["color"]))))
    return f'''<a class="tone-product-card kale-tone-card" href="t-one/{escape(item["slug"])}/index.html" data-search="{search}">
  <span class="tone-product-card__image">{image_markup(item, "../", preview=True)}</span>
  <span class="tone-product-card__meta"><span class="tone-product-card__name">{name}</span><span class="kale-tone-card__spec">{specs}</span><span class="tone-product-card__link">İncele <span aria-hidden="true">↗</span></span></span>
</a>'''


LABELS = {"code": "Ürün kodu", "collection": "Seri", "color": "Renk", "surface": "Yüzey",
          "dimensions": "Ebat", "thickness": "Kalınlık"}


def detail(item, base, header, footer, fonts):
    slug, name = item["slug"], escape(item["name"])
    canonical = f"{base}t-one/{slug}/"
    specs = {label: item[key] for key, label in LABELS.items() if item.get(key)}
    for label, value in item["technical"].items():
        if label not in {"Ürün Kodu", "Yüzey"}:
            specs[label] = ", ".join(value) if isinstance(value, list) else value
    rows = "\n".join(f"      <div><dt>{escape(label)}</dt><dd>{escape(value)}</dd></div>" for label, value in specs.items())
    description = " · ".join(item[key] for key in ("name", "code", "dimensions", "thickness") if item[key])
    dimensions = " · ".join(item[key] for key in ("dimensions", "thickness") if item[key])
    if dimensions:
        description = f'{item["name"]} için Kale T-ONE ürün görselini ve teknik bilgileri inceleyin. Ürün kodu {item["code"]}. {dimensions}.'
    schema = {"@context": "https://schema.org", "@type": "Product", "name": item["name"],
              "sku": item["code"], "url": canonical, "description": description,
              "brand": {"@type": "Brand", "name": "T-ONE"},
              "additionalProperty": [{"@type": "PropertyValue", "name": label, "value": value} for label, value in specs.items()]}
    visual = ""
    if item.get("media"):
        schema["image"] = base.removesuffix("kale/") + item["media"]["path"]
        visual = f'<figure class="kale-tone-detail__plate">{image_markup(item, "../../../", eager=True)}</figure>'
    social_image = escape(schema.get("image", base.removesuffix("kale/") + "assets/optimized/site/bekamarlogo-transparent-800.webp"))
    structured = json.dumps(schema, ensure_ascii=False).replace("<", "\\u003c")
    return f'''<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{name} | KALE T-ONE | BEKAMAR</title>
  <meta name="description" content="{escape(description)}">
  <link rel="canonical" href="{escape(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Bekamar">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:title" content="{name} | KALE T-ONE | BEKAMAR">
  <meta property="og:description" content="{escape(description)}">
  <meta property="og:url" content="{escape(canonical)}">
  <meta property="og:image" content="{social_image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{name} | KALE T-ONE | BEKAMAR">
  <meta name="twitter:description" content="{escape(description)}">
  <meta name="twitter:image" content="{social_image}">
  {fonts}
  <link rel="stylesheet" href="../../../css/style.css">
  <link rel="stylesheet" href="../../../css/company.css">
  <link rel="stylesheet" href="../../kale.css">
  <script type="application/ld+json">{structured}</script>
</head>
<body class="company-page kale-tone-product" data-asset-prefix="../../../">
{header}
<main class="kale-tone-detail pad">
  <div class="kale-tone-detail__layout{' kale-tone-detail__layout--media' if visual else ''}">
    {visual}
    <div class="kale-tone-detail__copy">
      <p class="eyebrow">KALE / T-ONE</p>
      <h1>{name}</h1>
      <dl>
{rows}
      </dl>
      <div class="kale-tone-detail__actions">
        <a class="btn btn--dark" href="../../../bize-ulasin/index.html?productId=kale:{item['code']}#contact-form">Bekamar’dan bilgi alın</a>
        <a class="btn btn--dark" href="{escape(item["sourceUrl"])}">Resmî KALE ürün kaydı ↗</a>
      </div>
    </div>
  </div>
</main>
{footer}
<script src="../../../js/navigation.js" defer></script><script src="../../../js/bekamar-highlight.js" defer></script>
</body>
</html>
'''


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    products = catalog["products"]
    slugs = {item["slug"] for item in products}
    if not products or len(slugs) != len(products) or any(not re.fullmatch(r"[a-z0-9-]+", slug) for slug in slugs):
        raise ValueError("Invalid or duplicate product route")
    matched, missing, unmatched = match_images(products)
    if not matched:
        raise ValueError(f"No matching images in {SOURCES}")
    path = KALE / "index.html"
    page = path.read_bytes().decode("utf-8")
    panel = page.index('<section id="t-one"')
    start = page.index('<div class="tone-product-grid">', panel) + len('<div class="tone-product-grid">')
    end = page.index('</div><a class="underlink" href="../t-one/arsiv.html#koleksiyon">', start)
    base = re.search(r'<link rel="canonical" href="([^"]+)">', page)[1]
    header = re.search(r'<header class="site-header.*?</header><div class="mega-menu".*?</div>', page, re.S)[0]
    footer = re.search(r'<footer class="site-footer.*?</footer>', page, re.S)[0]
    fonts = '<link rel="icon" type="image/webp" href="../../../assets/optimized/site/bekamarlogo-transparent-800.webp"><link href="../../../assets/fonts/regular.css" rel="stylesheet">'
    optimized = optimize(products, matched)
    for item in products:
        target = KALE / "t-one" / item["slug"] / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        document = detail(item, base, header.replace("../", "../../../"), footer.replace("../", "../../../"), fonts)
        target.write_text(document, encoding="utf-8", newline="\n")
    cards = "\n".join(card(item) for item in products)
    path.write_bytes((page[:start] + "\n" + cards + "\n" + page[end:]).encode("utf-8"))
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    sitemap_path = ROOT / "sitemap.xml"
    sitemap = sitemap_path.read_text(encoding="utf-8")
    sitemap = re.sub(r"<url><loc>" + re.escape(base + "t-one/") + r"[a-z0-9-]+/</loc></url>\n?", "", sitemap)
    entries = "\n".join(f"<url><loc>{base}t-one/{slug}/</loc></url>" for slug in sorted(slugs))
    sitemap = sitemap.rstrip().removesuffix("</urlset>").rstrip() + f"\n{entries}\n</urlset>\n"
    sitemap_path.write_text(sitemap, encoding="utf-8", newline="\n")
    print(json.dumps({"products": len(products), "matched": len(matched), "missing": missing,
                      "unmatched": [file.name for file in unmatched], "uniqueWebP": len(optimized),
                      "inputBytes": sum(file.stat().st_size for file in matched.values()),
                      "outputBytes": sum((ROOT / image["path"]).stat().st_size for image in optimized)}, indent=2))


if __name__ == "__main__":
    main()

