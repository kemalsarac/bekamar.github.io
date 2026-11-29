"""Build Calisco's static surface archive and responsive image variants."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from PIL import Image, ImageOps, features

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "calisco"
CALIA_PRODUCTS = ROOT / "assets" / "calia-ürün"
CALIA_APPLICATIONS = ROOT / "assets" / "calia-uygulama"
OUTPUT = ROOT / "assets" / "optimized" / "calisco"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}
DESCRIPTORS = {"calisco", "kuvars", "yuzey", "surface", "tezgah"}


def slugify(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def product_name(path: Path) -> str:
    stem = re.sub(r"_\d+_\d+$", "", path.stem)
    words = [word for word in re.split(r"[-_\s]+", stem) if word.casefold() not in DESCRIPTORS]
    return " ".join(word[:1].upper() + word[1:] for word in words)


def image_record(path: Path, slug: str, max_edge: int | None = None, *, preserve_webp_detail: bool = False) -> dict[str, object]:
    with Image.open(path) as source:
        if max_edge and source.format == "JPEG":
            source.draft("RGB", (max_edge, max_edge))
        image = ImageOps.exif_transpose(source).convert("RGB")
        detail_size = image.size if preserve_webp_detail and source.format == "WEBP" else None
        profile = image.info.get("icc_profile") if detail_size else None
        color_options = {"icc_profile": profile} if profile else {}
        if max_edge:
            image.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
        width, height = image.size
        variants: dict[str, str] = {}
        variant_sizes: dict[str, tuple[int, int]] = {}
        for edge in sorted({min(400, max(width, height)), max(width, height)}):
            variant = image.copy()
            variant.thumbnail((edge, edge), Image.Resampling.LANCZOS)
            webp_path = OUTPUT / "products" / f"{slug}-{variant.width}.webp"
            webp_path.parent.mkdir(parents=True, exist_ok=True)
            variant.save(webp_path, "WEBP", quality=84, method=6, **color_options)
            variants[str(edge)] = webp_path.relative_to(ROOT).as_posix()
            variant_sizes[str(edge)] = variant.size
            if features.check("avif"):
                avif_path = OUTPUT / "products" / f"{slug}-{variant.width}.avif"
                variant.save(avif_path, "AVIF", quality=48, speed=6, **color_options)
                if avif_path.stat().st_size < webp_path.stat().st_size:
                    variants[f"{edge}-avif"] = avif_path.relative_to(ROOT).as_posix()
                else:
                    avif_path.unlink(missing_ok=True)
    thumb_key, full_key = str(min(400, max(width, height))), str(max(width, height))
    small_width, small_height = variant_sizes[thumb_key]
    full_width, full_height = variant_sizes[full_key]
    thumb, full = variants[thumb_key], variants[full_key]
    srcset = f"{thumb} {small_width}w" + (f", {full} {full_width}w" if full != thumb else "")
    source_path = path.relative_to(ROOT).as_posix()
    detail_width, detail_height = detail_size or (width, height)
    return {
        "source": source_path,
        "thumbnail": full, "thumbnailWidth": full_width, "thumbnailHeight": full_height,
        "smallThumbnail": thumb, "smallThumbnailWidth": small_width, "smallThumbnailHeight": small_height,
        "detailWidth": detail_width, "detailHeight": detail_height, "srcset": srcset,
        "sizes": "(max-width: 680px) 46vw, (max-width: 1000px) 31vw, 22vw",
        "detailAvif": None if detail_size else variants.get(f"{full_width}-avif"),
        "detailWebp": source_path if detail_size else full,
        "width": detail_width, "height": detail_height,
    }


def calia_products() -> list[dict[str, object]]:
    applications: dict[str, list[tuple[int, Path]]] = {}
    for path in sorted(CALIA_APPLICATIONS.glob("*")):
        if not path.is_file() or path.suffix.casefold() not in IMAGE_EXTENSIONS:
            continue
        match = re.fullmatch(r"(.+?)\s+fotoğraf\s+(\d+)(?:\.[a-z]+)?", path.stem, re.IGNORECASE)
        if match:
            applications.setdefault(slugify(match[1]), []).append((int(match[2]), path))

    products = []
    for path in sorted(CALIA_PRODUCTS.glob("*"), key=lambda item: item.name.casefold()):
        if not path.is_file() or path.suffix.casefold() not in IMAGE_EXTENSIONS:
            continue
        product, code = path.stem.rsplit(" ", 1)
        slug = slugify(path.stem)
        photos = applications.pop(slug, [])
        products.append({
            "id": f"calia-{slug}",
            "slug": slug,
            "name": f"{product.title()} {code}",
            "collection": "Calisco Calia",
            "code": code,
            "mainImage": image_record(path, slug, max_edge=1600, preserve_webp_detail=True),
            "description": "",
            "specifications": {"code": code},
            "applications": [
                image_record(photo, f"{slug}-application-{number}", max_edge=1600, preserve_webp_detail=True)
                for number, photo in sorted(photos)
            ],
        })
    for photos in applications.values():
        for _, photo in photos:
            print(f"Unmatched Calia application: {photo.name}")
    return products


def main() -> None:
    SOURCE.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    products = []
    for index, path in enumerate(sorted(
        (item for item in SOURCE.iterdir() if item.is_file() and item.suffix.casefold() in IMAGE_EXTENSIONS),
        key=lambda item: item.name.casefold(),
    ), start=1):
        name, slug = product_name(path), slugify(product_name(path))
        applications = []
        app_dir = SOURCE / "applications" / slug
        if app_dir.exists():
            for app in sorted((item for item in app_dir.rglob("*") if item.is_file() and item.suffix.casefold() in IMAGE_EXTENSIONS), key=lambda item: item.as_posix().casefold()):
                applications.append(image_record(app, f"{slug}-application-{len(applications)+1}"))
        products.append({
            "id": f"calisco-{index:03}", "slug": slug, "name": name, "collection": "",
            "mainImage": image_record(path, slug), "description": "", "specifications": {},
            "applications": applications,
        })
    products.extend(calia_products())
    catalogs = []
    shared_catalogs = ROOT / "assets" / "catalog"
    for item in sorted((item for item in [*SOURCE.rglob("*"), *shared_catalogs.glob("*")] if item.is_file() and item.suffix.casefold() == ".pdf" and "calisco" in item.stem.casefold()), key=lambda item: item.name.casefold()):
        preview = shared_catalogs / "calisco-catalog-cover.webp"
        catalogs.append({"title": "Calisco Dijital Kataloğu", "file": item.relative_to(ROOT).as_posix(), "preview": preview.relative_to(ROOT).as_posix() if preview else ""})
    (OUTPUT / "products.json").write_text(json.dumps({"products": products, "catalogs": catalogs}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(products)} Calisco products and {len(catalogs)} catalogs.")


if __name__ == "__main__":
    main()
