#!/usr/bin/env python3
"""Erstellt suche/personen.json aus den Personenlisten A-Z.

Nach jeder Änderung an den Personenlisten einmal ausführen:
    python3 genealogie/suche/index-erstellen.py
Personen mit [DS] und möglicherweise Lebende werden nicht aufgenommen.
"""
import glob, html, json, os, re

HIER = os.path.dirname(os.path.abspath(__file__))
LISTEN = os.path.join(HIER, '..', 'personenverzeichnis', 'personen', '*.html')
dateien, personen, ohne = [], [], 0

for pfad in sorted(glob.glob(LISTEN)):
    seite = open(pfad, encoding='utf-8').read()
    gruppen = re.findall(r'<p class="people-a-group">(.*?)</p>', seite, re.S)
    if not gruppen:
        continue
    nr = len(dateien)
    dateien.append(os.path.basename(pfad))
    for zeile in (z for g in gruppen for z in re.split(r'<br\s*/?>', g)):
        familien = [int(n) for n in re.findall(r'#fam(\d+)"', zeile)]
        text = html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<a .*?</a>', '', zeile, flags=re.S)))
        text = re.sub(r'\s+', ' ', text).strip()
        m = re.match(r'(.*?)(?= \*| \+| get\. |$)(.*)$', text)
        if not m or not m[1].strip(' ,'):
            continue
        name, daten = m[1].strip(' ,'), m[2].strip()
        tod = re.search(r'\+\s*\S', daten)
        geburt = re.search(r'(?:\*|get\.)[^+]*?(\d{4})', daten)
        if re.search(r'\bDS\b', text) or not (tod or geburt) or (not tod and int(geburt[1]) >= 1917):
            ohne += 1
            continue
        personen.append([name, daten, nr] + familien)

with open(os.path.join(HIER, 'personen.json'), 'w', encoding='utf-8') as f:
    json.dump({'dateien': dateien, 'personen': personen}, f, ensure_ascii=False, separators=(',', ':'))
print(len(personen), 'Personen im Suchindex,', ohne, 'ausgelassen')
