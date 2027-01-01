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
        'First time home buyers, upgrading, downsizing, lake front property, townhouses in Skaneateles and Central New York with Nick Sinay, Howard Hanna.'),
    'new-construction': (['build', 'details'], 'New Construction | Nick Sinay, Central New York',
        'New construction with Nick Sinay and Mark Antony Homes: Woodridge Heights on Onondaga Hill and Village Meadow in Skaneateles, NY.'),
    'experiences': (['experiences'], 'The Sinay Way | Homes, Lakes and Materials with Nick Sinay',
        'Nick Sinay\'s weekly Substack: inside the walls of a home, around Skaneateles and Owasco Lakes, and through the material library.'),
    'about': (['about'], 'About Nick Sinay | Howard Hanna, Skaneateles',
        'Born and raised in Marcellus, drafted by the Toronto Blue Jays, licensed since 2018. Meet Nick Sinay, Howard Hanna agent in Skaneateles, NY.'),
    'properties': (['properties'], 'Properties | Homes Listed and Sold by Nick Sinay',
        'Every current listing and closed sale since 2025 from Nick Sinay, Howard Hanna, across Skaneateles, Syracuse, Marcellus, Camillus and Central New York.'),
    'areas': (['areas', 'life'], 'Areas | Nick Sinay, Central New York Real Estate',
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

def ledger(src):
    """The full list on the Properties page, from tools/listings.txt."""
    rows = [l.split('|') for l in (ROOT / 'tools/listings.txt').read_text(encoding='utf8').splitlines() if l and l[0] != '#']
    homes = {a: i for i, a in re.findall(r'id="home-([\w-]+)" role="dialog" aria-modal="true" aria-label="([^,"]+),', src)}
    ROLE = {'S': 'Represented seller', 'B': 'Represented buyer', 'SB': 'Represented both sides', '': ''}
    DOT = {'Listed': 'sold lst', 'For rent': 'sold lst', 'Pending': 'sold pnd', 'Contingent': 'sold pnd', 'Sold': 'sold'}
    MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
    out = []
    for st, date, addr, town, bd, ba, sf, price, role, by in rows:
        d = date.split('/')
        when = '' if not date else MON[int(d[0]) - 1] + (f' {d[1]}, {d[2]}' if len(d) == 3 else f' {d[1]}')
        key = '99999999' if not date else f'{d[-1]}{int(d[0]):02}' + (f'{int(d[1]):02}' if len(d) == 3 else '15')
        full, half = map(int, ba.split('.')) if ba else (0, 0)
        baths = '' if not ba else f'{full}' + ('.5' if half == 1 else f' + {half} half' if half else '')
        name = f'<a href="#home-{homes[addr]}">{escape(addr)}</a>' if addr in homes else escape(addr)
        note = f'Listed by {by}, Howard Hanna' if by else ROLE[role]
        tags = ('sold' if st == 'Sold' else 'now') + ''.join({'S': ' s', 'B': ' b'}[c] for c in role)
        size = ', '.join(x for x in (f'{bd} bed' if bd else '', f'{baths} bath' if ba else '', f'{int(sf):,} sq ft' if sf else '') if x)
        words = escape(f'{addr} {town} {st} {note} {when}'.lower(), True)
        out.append(
            f'<tr data-t="{tags}" data-q="{words}" data-a="{escape(re.sub("^Lot ", "", addr), True)}" data-w="{town}" data-b="{bd}" data-h="{full + half / 2 if ba else ""}" data-f="{sf}" data-d="{key}" data-p="{price}" data-s="{st}">'
            f'<td>{name}<small>{town}{", " + size if size else ""}</small></td><td class="c2">{town}</td><td class="r c3">{bd}</td><td class="r c3">{baths}</td>'
            f'<td class="r c3">{f"{int(sf):,}" if sf else ""}</td><td class="c4">{note}</td><td class="c2">{when}</td>'
            f'<td class="r dp">${int(price):,}{" /mo" if st == "For rent" else ""}<small>{when or st}</small></td><td class="c2"><span class="{DOT[st]}"><i></i>{st}</span></td></tr>')
    fb = ''.join(f'<button type="button" data-f="{k}" aria-pressed="{"true" if k == "" else "false"}">{lab}</button>' for k, lab in
                 (('', 'All'), ('now', 'Current'), ('sold', 'Sold'), ('s', 'For sellers'), ('b', 'For buyers')))
    th = ''.join(f'<th scope="col" class="{c}"><button type="button" data-col="{k}" data-n="{n}">{lab}</button></th>' for lab, k, n, c in
                 (('Address', 'a', 0, ''), ('Town', 'w', 0, 'c2'), ('Beds', 'b', 1, 'r c3'), ('Baths', 'h', 1, 'r c3'), ('Sq ft', 'f', 1, 'r c3'),
                  ('Nick\u2019s side', '', 0, 'c4'), ('Closed', 'd', 1, 'c2'), ('Price', 'p', 1, 'r'), ('Status', 's', 0, 'c2')) if k)
    th = th.replace('<th scope="col" class="c2"><button type="button" data-col="d"', '<th scope="col" class="c4 pl">Nick\u2019s side</th><th scope="col" class="c2"><button type="button" data-col="d"')
    return ('<section id="all" class="db" aria-labelledby="all-h"><div class="head"><div><p class="lab rv">Every listing</p>'
            '<h2 id="all-h" class="serif rv">Current and sold.</h2></div></div>'
            f'<div class="db-bar"><div class="db-fs" role="group" aria-label="Show">{fb}</div>'
            '<input class="db-q" type="search" placeholder="Search address or town" aria-label="Search address or town"></div>'
            f'<div class="db-box" tabindex="0" role="region" aria-label="Listings, scrollable"><table><thead><tr>{th}</tr></thead><tbody>{"".join(out)}</tbody></table>'
            '<p class="db-none" hidden>No homes match that search.</p></div>'
            f'<div class="db-ft"><span class="db-n" role="status">{len(rows)} homes</span><span>Closed sales since January 2025 and current listings, from Howard Hanna, Zillow and Nick\u2019s sales records as of January 1, 2027.</span></div></section>')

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
    areas = (ROOT / 'tools/areas.html').read_text(encoding='utf8').strip()  # its own page only, not on the home page

    for path, (secs, title, desc) in PAGES.items():
        main = ''.join(by_id(body, x) or by_id(areas, x) for x in secs)
        if path == 'properties':
            main = re.sub(r'<p class="p-all">.*?</p>', '', main) + ledger(src)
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
