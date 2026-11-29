"""Collect the public KALE T-ONE catalogue and compare it by official SKU."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import html
import json
from pathlib import Path
import re
from urllib.parse import urljoin
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "assets/optimized/kale/t-one/products.json"
LISTING = "https://www.kale.com.tr/urunler/urun-gruplari/porselen-mutfak-tezgahi"


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": "Bekamar catalog update"}), timeout=25) as response:
        return response.read().decode("utf-8")


def clean(markup):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", markup)).split())


def extract(pattern, markup):
    match = re.search(pattern, markup, re.S)
    return clean(match[1]) if match else None


def listing():
    first = fetch(LISTING)
    pager = re.search(r'<ul class=["\']?pagination["\']?>.*?</ul>', first, re.S)
    pages = sorted({1, *(int(x) for x in re.findall(r">(\d+)</a>", pager[0] if pager else ""))})
    urls = [LISTING if page == 1 else f"{LISTING}?page={page}" for page in pages]
    links = {}
    for url in urls:
        markup = first if url == LISTING else fetch(url)
        before = len(links)
        for card in re.findall(r'<article class=["\']?product-swiper-card\b[^>]*>(.*?)</article>', markup, re.S):
            brand = extract(r'<p class=["\']?product-swiper-card-brand["\']?>(.*?)</p>', card)
            link = re.search(r'href=["\']?(/urunler/[^/\s<>\"\']+-\d+)(?=[\s>"\'])', card)
            if brand == "T-ONE" and link:
                series = extract(r'<a href=["\']?/urunler/seriler/[^>]+>(.*?)</a>', card)
                links[urljoin(url, link[1])] = series.removesuffix(" Serisi") if series else None
        if len(links) == before:
            raise ValueError(f"No distinct T-ONE records on {url}")
    total = re.search(r"(\d+)\s+üründen", first)
    if total and len(links) != int(total[1]):
        raise ValueError(f"Expected {total[1]} records, got {len(links)}")
    return urls, links


def detail(url, listed_series):
    markup = fetch(url)
    blocks = re.findall(r'<script type=["\']?application/ld\+json["\']?>\s*(.*?)</script>', markup, re.S)
    schemas = (json.loads(block) for block in blocks)
    product = next((row for row in schemas if isinstance(row, dict) and row.get("@type") == "Product"), {})
    slug = url.rsplit("/", 1)[-1]
    code = slug.rsplit("-", 1)[-1]
    if str(product.get("sku")) != code or product.get("brand", {}).get("name", "").casefold() != "t-one":
        raise ValueError(f"T-ONE SKU could not be verified: {url}")
    summary = markup.partition("product-detail-card-summary-head")[2].partition("product-detail-card-summary-secondary")[0]
    series = extract(r'href=["\']?/urunler/seriler/[^>]+>.*?<span>(.*?)</span>', summary)
    surface = extract(r'<input\b[^>]*name=["\']?product-detail-surface\b[^>]*\bchecked\b[^>]*>\s*<label\b[^>]*>\s*<span>(.*?)</span>', summary)
    tech = {clean(key): clean(value) for key, value in re.findall(r"<dt>(.*?)(?:</dt>)?<dd>(.*?)</dd>", markup, re.S)}
    usage = re.search(r'<ul class=["\']?features-table-usage["\']?>(.*?)</ul>', markup, re.S)
    if usage:
        tech["Kullanım yerleri"] = [clean(tag) for tag in re.findall(r"<span>(.*?)</span>", usage[1])]
    if "Bünye" in tech:
        tech["Bünye"] = tech["Bünye"].replace("Tezgahı", "Tezgâhı").replace("Mekan", "Mekân")
    if "Kullanım yerleri" in tech:
        tech["Kullanım yerleri"] = [place.replace("Mekan", "Mekân") for place in tech["Kullanım yerleri"]]

    def quantity(key, unit):
        value = product.get(key) or {}
        return value.get("value") if str(value.get("unitCode", "")).lower() == unit else None

    width, length, thickness = quantity("width", "cm"), quantity("height", "cm"), quantity("depth", "mm")
    return {
        "code": code, "slug": slug, "name": product["name"], "brand": "T-ONE",
        "collection": series.removesuffix(" Serisi") if series else listed_series, "color": product.get("color"),
        "surface": surface or tech.get("Yüzey"),
        "dimensions": f"{width} × {length} cm" if width and length else None,
        "thickness": f"{thickness} mm" if thickness else None, "technical": tech, "sourceUrl": url,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Replace the catalogue after all records pass verification")
    args = parser.parse_args()
    urls, links = listing()
    records, failures = [], {}
    with ThreadPoolExecutor(max_workers=3) as pool:
        tasks = {url: pool.submit(detail, url, series) for url, series in links.items()}
        for url, task in tasks.items():
            try:
                records.append(task.result())
            except (OSError, KeyError, ValueError) as error:
                failures[url] = str(error)
    if failures:
        print(json.dumps({"verified": len(records), "failed": failures}, indent=2))
        return 1
    old = {item["code"]: item for item in json.loads(CATALOG.read_text(encoding="utf-8"))["products"]} if CATALOG.exists() else {}
    new = {item["code"]: item for item in records}
    if len(new) != len(records):
        raise ValueError("Duplicate official SKU")
    changed = {code: [key for key in new[code] if old[code].get(key) != new[code][key]] for code in sorted(old.keys() & new.keys())}
    print(json.dumps({"products": len(new), "added": sorted(new.keys() - old.keys()),
                      "removed": sorted(old.keys() - new.keys()), "changed": {k: v for k, v in changed.items() if v}}, indent=2))
    if args.write:
        CATALOG.parent.mkdir(parents=True, exist_ok=True)
        for record in records:
            previous = old.get(record["code"], {})
            if previous.get("name") == record["name"] and previous.get("media"):
                record["media"] = previous["media"]
        temporary = CATALOG.with_suffix(".tmp")
        temporary.write_text(json.dumps({"sourceListings": urls, "products": records}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temporary.replace(CATALOG)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

