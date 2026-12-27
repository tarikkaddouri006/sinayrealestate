#!/usr/bin/env python3
"""Runs on dist/ after the build. On the live site it removes mood-board placeholders,
which are other people's photos and only for the preview."""
import os, pathlib, re, shutil
D = pathlib.Path('dist')
if os.environ.get('CONTEXT', 'production') == 'production':
    for f in D.rglob('*.html'):
        s = f.read_text(encoding='utf8')
        t = re.sub(r'<!--fpo-->.*?<!--/fpo-->', '', s, flags=re.S)
        if t != s: f.write_text(t, encoding='utf8')
    shutil.rmtree(D / 'images/fpo', ignore_errors=True)
