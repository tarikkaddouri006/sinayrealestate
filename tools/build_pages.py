#!/usr/bin/env python3
"""Builds the section pages from index.html. Edit index.html, then run:  python3 tools/build_pages.py

Each page gets the nav, its own section(s), the footer, and only the property
pop-ups and experiences those sections open.
"""
import json, re, pathlib
from html import escape, unescape

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://www.sinayrealestate.com'
# path: (sections, title, description)
PAGES = {
    'clients': (['clients'], 'Clients | Nick Sinay, Skaneateles Real Estate Agent',
        'First time home buyers, upgrading, downsizing and lake front property in Skaneateles and Central New York with Nick Sinay, Howard Hanna.'),
    'new-construction': (['build', 'details'], 'New Construction | Nick Sinay, Central New York',
        'New construction with Nick Sinay and Mark Antony Homes: Woodridge Heights on Onondaga Hill and Village Meadow in Skaneateles, NY.'),
    'experiences': (['experiences'], 'The Sinay Way | Homes, Lakes and Materials with Nick Sinay',
        'Nick Sinay\'s weekly Substack: inside the walls of a home, around Skaneateles and Owasco Lakes, and through the material library.'),
    'about': (['about'], 'About Nick Sinay | Howard Hanna, Skaneateles',
        'Born and raised in Marcellus, drafted by the Toronto Blue Jays, licensed since 2018. Meet Nick Sinay, Howard Hanna agent in Skaneateles, NY.'),
    'properties': (['properties'], 'Properties | Homes Listed and Sold by Nick Sinay',
        'Homes listed and sold by Nick Sinay across Syracuse, Marcellus, Camillus, Liverpool, Baldwinsville, Clay and Fayetteville, New York.'),
    'areas': (['life', 'areas'], 'Areas | Nick Sinay, Central New York Real Estate',
        'Central New York, town by town, with Nick Sinay: Skaneateles, Marcellus, Syracuse, Camillus and the towns around the lakes.'),
    'the-sinay-way': (['way'], 'Subscribe to The Sinay Way | Nick Sinay Real Estate',
        'A weekly perspective from Nick Sinay on remarkable homes, local culture and property knowledge. Subscribe to The Sinay Way.'),
    'contact': (['contact'], 'Contact Nick Sinay | 315.436.3496',
        'Call, text or email Nick Sinay, licensed real estate agent with Howard Hanna, 28 E. Genesee St, Skaneateles, NY. 315.436.3496.'),
}
HOME_OF = {sec: f'/{p}/' for p, (secs, _, _) in PAGES.items() for sec in secs}
HOME_OF['top'] = '/'
ROOM_HOME = '/experiences/'

VOID = set('img input br meta link hr source wbr area col'.split())

def element(s, i):
    """The whole element that starts at s[i]."""
    name = re.match(r'<([a-zA-Z0-9]+)', s[i:])[1]
    depth = 0
    for m in re.compile(rf'<(/?){name}\b[^>]*?(/?)>').finditer(s, i):
        depth += -1 if m[1] else (0 if m[2] else 1)
        if depth == 0:
            return s[i:m.end()]
    raise ValueError(name)

def by_id(s, id_):
    m = re.search(rf'<(?:section|div|header)\b[^>]*\bid="{re.escape(id_)}"', s)
    return element(s, m.start()) if m else None

def build():
    src = (ROOT / 'index.html').read_text(encoding='utf8')
    body = src[src.index('<body>'):]
    sprite = element(body, body.index('<svg width="0"'))
    nav = element(body, body.index('<nav id="nav"'))
    sheet = by_id(body, 'sheet')
    foot = element(body, body.index('<footer'))
    dock = element(body, body.index('<div class="dock"'))
    rp = json.loads(re.search(r"<script type='application/json' id='rp'>(.*?)</script>", src, re.S)[1])
    photos = {m[1]: re.search(r'\bsrc="([^"]+)"', m[0])[1]
              for m in re.finditer(r'<img\b[^>]*\bid="ph-([^"]+)"[^>]*>', src) if re.search(r'\bsrc="', m[0])}
    head = src[:src.index('<body>')]

    for path, (secs, title, desc) in PAGES.items():
        main = ''.join(by_id(body, x) for x in secs)
        if path == 'experiences':
            # sign-up goes first here, then the three experiences, then what each one covers
            join = by_id(main, 'join')
            main = main.replace(join, '').replace('<div class="ex-row">', join + '<div class="ex-row">', 1)
            main += (ROOT / 'tools/experiences.html').read_text(encoding='utf8').strip()
        # collect the pop-ups these sections open, and any those open in turn
        pops, queue = {}, [main]
        while queue:
            h = queue.pop()
            want = [f'home-{x}' for x in re.findall(r'href="#home-([\w-]+)"', h)]
            want += [f'room-{x}' for x in re.findall(r'data-room="([\w-]+)"', h)]
            # inside a pop-up, only follow the previous/next chain on the properties page
            for w in want:
                if w not in pops and (h is main or path in ('properties',) or w.startswith('room-')):
                    pops[w] = by_id(body, w); queue.append(pops[w])
        html = main + foot + dock + ''.join(pops.values())
        have = set(re.findall(r'\bid="([^"]+)"', html))

        def link(m):
            t = m[1]
            if t in have or t.startswith('sinay-') or t in ('', 'xray', 'lakes', 'library') and (not t or f'room-{t}' in pops):
                return m[0]
            if t in HOME_OF: return f'href="{HOME_OF[t]}"'
            if t.startswith('home-'): return f'href="/properties/#{t}"' if t != 'home-woodridge' else 'href="/new-construction/#home-woodridge"'
            if t in ('xray', 'lakes', 'library'): return f'href="{ROOM_HOME}#{t}"'
            return m[0]
        html = re.sub(r'href="#([^"]*)"', link, html)

        # photos that borrow another image's source on the home page
        def borrow(m):
            k = m[1]
            return m[0] if f'ph-{k}' in have else f'src="{photos[k]}"'
        html = re.sub(r'data-same="ph-([^"]+)"', borrow, html)
        need = {k: rp.get(k) or photos.get(k) for k in re.findall(r'data-k="([^"]+)"', html) if f'ph-{k}' not in have}
        assert all(need.values()), [k for k, v in need.items() if not v]

        # one h1 per page
        m = re.search(r'<h2\b(.*?)</h2>', html, re.S)
        if m and '<h1' not in html:
            html = html[:m.start()] + '<h1' + m[1] + '</h1>' + html[m.end():]
        elif '<h1' not in html:
            html = re.sub(r'<p class="lab([^"]*)">(.*?)</p>', r'<h1 class="lab\1">\2</h1>', html, count=1)

        n = re.sub(r'href="#top"', 'href="/"', nav)
        here = f'href="/{path}/"'
        n = n.replace(f'class="l" {here}', f'class="l on" aria-current="page" {here}')
        cut = html.index('<footer')
        url = f'{SITE}/{path}/'
        hd = re.sub(r'<title>.*?</title>', f'<title>{escape(title, False)}</title>', head)
        for pat, val in ((r"(<meta name='description' content=')[^']*", desc), (r"(<link rel='canonical' href=')[^']*", url),
                         (r"(<meta property='og:title' content=')[^']*", title), (r"(<meta property='og:description' content=')[^']*", desc),
                         (r"(<meta property='og:url' content=')[^']*", url), (r"(<meta name='twitter:title' content=')[^']*", title),
                         (r"(<meta name='twitter:description' content=')[^']*", desc)):
            hd, c = re.subn(pat, lambda m: m[1] + escape(val, True), hd); assert c == 1, pat
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'WebPage', '@id': url + '#webpage', 'url': url, 'name': title, 'description': desc,
             'isPartOf': {'@id': SITE + '/#website'}, 'about': {'@id': SITE + '/#nick'}, 'inLanguage': 'en-US'},
            {'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
                {'@type': 'ListItem', 'position': 2, 'name': title.split(' | ')[0], 'item': url}]}]}
        hd = re.sub(r"(<script type='application/ld\+json'>).*?(</script>)", lambda m: m[1] + json.dumps(ld) + m[2], hd, flags=re.S)
        out = (f'{hd}<body class="pg">{sprite}{n}{sheet}<main>{html[:cut]}</main>{html[cut:]}'
               f"<script type='application/json' id='rp'>{json.dumps(need, separators=(',', ':'))}</script>"
               '<script src="/assets/site.js"></script></body></html>\n')
        d = ROOT / path; d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(out, encoding='utf8')
        print(f'/{path}/', f'{len(out)//1024} KB', sorted(pops))

if __name__ == '__main__':
    build()
