from html import escape
from pathlib import Path
from string import Template
import json
import re

HERE = Path(__file__).resolve().parent
SITE = 'https://bekamar.com/'
INDEX = SITE + 'florim/ozel-seriler/'
DETAIL_TITLE = 'Kerakoll × Florim | SensiColore ve Fugabella Color | Bekamar'
DESCRIPTION = 'Kerakoll × Florim iş birliğini, SensiColore koleksiyonunu ve 15 özel Fugabella Color derz eşleşmesini Bekamar Özel Seriler sayfasında keşfedin.'


def image(manifest, key, alt, sizes, *, eager=False, css_class=''):
    small, large = manifest[key]['webp']
    src = '../../../' + small['path']
    variants = ''
    if small['width'] != large['width']:
        variants = (
            f' srcset="{src} {small["width"]}w, ../../../{large["path"]} {large["width"]}w"'
            f' sizes="{sizes}"'
        )
    priority = 'fetchpriority="high"' if eager else 'loading="lazy"'
    css = f' class="{css_class}"' if css_class else ''
    return (
        f'<img{css} src="{src}"{variants} alt="{escape(alt)}"'
        f' width="{small["width"]}" height="{small["height"]}" {priority} decoding="async">'
    )


def collaboration_main(manifest, grouts):
    cards = []
    for grout in grouts:
        code, name = grout['code'], grout['color']
        key = 'kerakoll-' + code.lower().replace(' ', '-')
        photo = image(manifest, key, f'Fugabella Color {code} ve SensiColore {name} eşleşmesi',
                      '(max-width: 700px) 48vw, (max-width: 1100px) 31vw, 280px')
        cards.append(
            f'<article><span>{photo}</span><h3>{code}</h3><p>SensiColore {name}</p></article>'
        )

    template = Template((HERE / 'kerakoll-detail.html').read_text(encoding='utf-8'))
    # The editable fragment lives one directory above the generated page.
    template = Template(template.template.replace('="../../assets/', '="../../../assets/'))
    return template.substitute(
        logos=image(manifest, 'kerakoll-hero', 'Kerakoll × Florim marka logoları', '',
                    eager=True, css_class='series-editorial__logos'),
        hero=image(manifest, 'kerakoll-project', 'Kerakoll × Florim iş birliğinin renk ve malzeme sunumu',
                   '(max-width: 700px) 90vw, 544px', eager=True),
        colour_story=image(manifest, 'kerakoll-colour-story', 'SensiColore yüzeyleri ve Fugabella Color derz örnekleri',
                           '(max-width: 700px) 90vw, 670px'),
        swatches='\n      '.join(cards),
    )


def collaboration_page(page, main):
    page = re.sub(r'<main\b.*?</main>', lambda _: main, page, count=1, flags=re.S)
    page = re.sub(r'<dialog class="award-lightbox".*?</dialog>', '', page, flags=re.S)
    page = page.replace('<script src="../../oduller/award-detail.js" defer></script>', '')
    page = page.replace('<body class="company-page florim-page award-detail-page">',
                        '<body class="company-page florim-page award-detail-page" data-asset-prefix="../../../">')
    header_links = [] if 'data-menu="corporate"' in page else [
        ('sirketimiz/index.html', 'sirketimiz/index.html', 'corporate'),
        ('granit/index.html', 'dogal-taslar/index.html', 'natural'),
        ('sirketimiz/index.html#kompoze-urunler', 'kompoze-urunler/index.html', 'engineered'),
        ('kataloglar/index.html', 'kataloglar/index.html', 'media'),
    ]
    for old, new, menu in header_links:
        old_link = f'href="../../../{old}"'
        if menu == 'engineered':
            old_link += ' aria-current="page"'
        page = page.replace(
            old_link,
            f'href="../../../{new}" data-menu="{menu}" aria-expanded="false" aria-controls="megaMenu"',
            1,
        )
    page = page.replace('</head>', '<link rel="stylesheet" href="../series-editorial.css"></head>')
    return page


def index_page(detail, manifest):
    title = 'Florim Özel Serileri ve Kerakoll İş Birliği | Bekamar'
    description = 'Bekamar Özel Seriler’de Kerakoll × Florim iş birliğini ve SensiColore renk koleksiyonunu keşfedin.'
    detail_url = INDEX + 'kerakoll-x-florim/'
    header, _, body = detail.partition('<main')
    _, _, footer = body.partition('</main>')
    shell = header + '<main></main>' + footer
    shell = shell.replace(DETAIL_TITLE, title).replace(DESCRIPTION, description).replace(detail_url, INDEX)
    shell = re.sub(r'<script type="application/ld\+json">.*?</script>', '', shell, flags=re.S)
    shell = shell.replace('../../../', '../../')
    shell = shell.replace('href="../../florim.css"', 'href="../florim.css"')
    shell = shell.replace('href="../../florim-redesign.css"', 'href="../florim-redesign.css"')
    shell = shell.replace('href="../../oduller/award-detail.css"', 'href="../oduller/award-detail.css"')
    shell = shell.replace('href="../series-editorial.css"', 'href="series-editorial.css"')
    photo = image(manifest, 'sensicolore-feature', 'Florim SensiColore seramik yüzeyleriyle tasarlanan banyo',
                  '(max-width: 700px) 90vw, 660px', eager=True).replace('../../../', '../../')
    share_image = SITE + manifest['sensicolore-feature']['webp'][-1]['path']
    shell = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]+', lambda m: m[1] + share_image, shell)
    breadcrumb = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            {'@type': 'ListItem', 'position': position, 'name': name, 'item': url}
            for position, (name, url) in enumerate(
                [('Ana sayfa', SITE), ('Markalarımız', SITE + 'kompoze-urunler/'), ('Özel Seriler', INDEX)], 1
            )
        ],
    }
    collection_page = {
        '@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Özel Seriler',
        'description': description, 'url': INDEX, 'image': share_image, 'hasPart': {'@id': detail_url},
    }
    for data in (breadcrumb, collection_page):
        shell = shell.replace('</head>', f'<script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script></head>')
    main = f'''<main class="series-editorial" id="icerik">
  <nav class="series-editorial__crumb series-editorial__wrap" aria-label="Sayfa konumu">
    <a href="../../index.html">Ana sayfa</a>
    <a href="../../kompoze-urunler/index.html">Markalarımız</a>
    <span aria-current="page">Özel Seriler</span>
  </nav>
  <div class="series-editorial__index series-editorial__wrap">
    <h1>Özel Seriler</h1>
    <a class="series-editorial__feature" href="kerakoll-x-florim/index.html">
      {photo}
      <div>
        <h2>Kerakoll × Florim</h2>
        <p>Renk, yüzey ve tasarımın birlikteliği.</p>
        <span class="series-editorial__link">Koleksiyonu keşfet</span>
      </div>
    </a>
  </div>
</main>'''
    return shell.replace('<main></main>', main)
