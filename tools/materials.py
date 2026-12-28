#!/usr/bin/env python3
"""Cuts the Material Library tiles (images/mat-*.webp) from the photos named in materials.txt
and writes the library into index.html. Run it after editing materials.txt, then build_pages.py."""
import pathlib, re
from html import escape
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
def rows():
    for l in (R / 'tools/materials.txt').read_text(encoding='utf8').splitlines():
        if l and l[0] != '#': yield l.split('|')
if __name__ == '__main__':
    for i, cat, name, src, cx, cy, s, *_ in rows():
        im = Image.open(R / f'images/{src}.webp').convert('RGB'); W, H = im.size
        w = min(float(s) * W, H); x = min(max(float(cx) * W - w / 2, 0), W - w); y = min(max(float(cy) * H - w / 2, 0), H - w)
        o = im.crop((round(x), round(y), round(x + w), round(y + w)))
        if o.width > 900: o = o.resize((900, 900), Image.LANCZOS)
        o.save(R / f'images/mat-{i}.webp', quality=84); print(i, W, o.width)
    CAT = {'stone': 'Brick and stone', 'wood': 'Wood', 'counter': 'Counters and cabinets', 'metal': 'Fixtures and doors'}
    all_ = list(rows()); tiles = tpl = ''
    for n, (i, cat, name, src, cx, cy, s, place, link, tip) in enumerate(all_):
        W, H = Image.open(R / f'images/{src}.webp').size; short = place.split(',')[0]
        w = min(float(s) * W, H); x = min(max(float(cx) * W, w / 2), W - w / 2) / W; y = min(max(float(cy) * H, w / 2), H - w / 2) / H
        tiles += (f'<button class="lb-t" type="button" data-cat="{cat}" data-i="{n}" data-cx="{x:.4f}" data-cy="{y:.4f}" data-s="{w / W:.4f}" data-ar="{W / H:.4f}" data-w="{W}" data-full="/images/{src}.webp">'
                  f'<span class="lb-crop"><img loading="lazy" src="/images/mat-{i}.webp" alt="{escape(name)}, {place}" width="900" height="900" decoding="async"></span>'
                  f'<span class="lb-lab"><span class="serif">{name}</span><span class="lab">{short}</span></span></button>')
        go = f'<a class="ul lb-go" href="{link}" data-leave>See {short}</a>' if link in ('#build', '#home-woodridge') and link == '#build' else f'<a class="ul lb-go" href="{link}">Open {short}</a>'
        tpl += (f'<template id="lbi-{n}"><p class="lab lb-cat">{CAT[cat]}</p><h3 class="serif">{name}</h3><p class="lab grey">{place}</p>'
                f'<div class="lb-doc"><p class="lab">What to check</p><p class="serif">{escape(tip, False)}</p></div>{go}</template>')
    tabs = f'<button class="lb-tab on" type="button" role="tab" aria-selected="true" data-cat="all">All<b>{len(all_)}</b></button>' + ''.join(
        f'<button class="lb-tab" type="button" role="tab" aria-selected="false" data-cat="{k}">{v}<b>{sum(a[1] == k for a in all_)}</b></button>' for k, v in CAT.items())
    f = R / 'index.html'; d = f.read_text(encoding='utf8')
    d = re.sub(r'(<div class="lb-head"><p class="lab">)[^<]*(</p><div class="lb-tabs"[^>]*>).*?(</div>)', lambda m: f'{m[1]}{len(all_)} details from Nick&#8217;s listings and sales{m[2]}{tabs}{m[3]}', d, count=1, flags=re.S)
    d = re.sub(r'(<div class="lb-grid">).*?(</div>)', lambda m: m[1] + tiles + m[2], d, count=1, flags=re.S)
    a = d.index('<template id="lbi-0">'); b = d.rindex('</template>', a, d.index('</div>', d.rindex('<template id="lbi-'))) + 11
    d = d[:a] + tpl + d[b:]
    f.write_text(d, encoding='utf8')
