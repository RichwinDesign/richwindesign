#!/usr/bin/env python3
"""Erstellt suche/personen.json aus den Personenlisten A-Z.

Schreibt außerdem familienregister/nummern.js (Familiennummer -> Registerseite).
Nach jeder Änderung an den Personenlisten oder am Familienregister einmal ausführen:
    python3 genealogie/suche/index-erstellen.py
Personen mit [DS], möglicherweise Lebende und Personen innerhalb der Sperrfristen
(Geburt 110 Jahre, Tod 30 Jahre) werden nicht aufgenommen.
"""
import datetime, glob, html, json, os, re

JAHR = datetime.date.today().year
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
        todesjahr = re.search(r'\+.*?(\d{4})', daten)
        gesperrt = ((geburt and int(geburt[1]) >= JAHR - 110)
                    or (todesjahr and int(todesjahr[1]) >= JAHR - 30))
        if re.search(r'\bDS\b', text) or not (tod or geburt) or gesperrt:
            ohne += 1
            continue
        personen.append([name, daten, nr] + familien)

with open(os.path.join(HIER, 'personen.json'), 'w', encoding='utf-8') as f:
    json.dump({'dateien': dateien, 'personen': personen}, f, ensure_ascii=False, separators=(',', ':'))
print(len(personen), 'Personen im Suchindex,', ohne, 'ausgelassen')

REGISTER = os.path.join(HIER, '..', 'familienregister')
seiten = {}
for pfad in glob.glob(os.path.join(REGISTER, 'familien-*.html')):
    blatt = os.path.basename(pfad)[len('familien-'):-len('.html')]
    for n in re.findall(r'id="fam(\d+)"', open(pfad, encoding='utf-8').read()):
        seiten[int(n)] = '-' if blatt == 'ohne-namen' else blatt
zeichen = ''.join(seiten.get(n, '?') for n in range(1, max(seiten) + 1))
js = os.path.join(REGISTER, 'nummern.js')
text = open(js, encoding='utf-8').read()
text = re.sub(r'familienSeiten = "[^"]*"', f'familienSeiten = "{zeichen}"', text)
open(js, 'w', encoding='utf-8').write(text)
print(len(seiten), 'Familien zugeordnet')
