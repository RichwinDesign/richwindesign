/* RICHWIN DESIGN – GENEALOGIE: SUCHE NACH PERSONEN UND FAMILIENNUMMERN */
(() => {
  const script = document.currentScript;
  const basis = new URL("../", script.src);
  const form = document.querySelector("[data-genealogie-suche]");
  if (!form) return;

  const feld = form.querySelector("input");
  const status = form.querySelector("[role=status]");
  const liste = form.querySelector(".gs-results");
  const mehr = form.querySelector(".gs-more");
  const SCHRITT = 20;
  let daten, laden, treffer = [], gezeigt = 0, timer;

  const glatt = (t) => t.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u")
    /* ähnliche Schreibweisen: Flunckert/Flunkert, Richwien/Richwin */
    .replace(/ck/g, "k").replace(/th/g, "t").replace(/ie/g, "i").replace(/([a-z])\1/g, "$1");
  const worte = (t) => glatt(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

  const holen = () => laden ||= fetch(new URL("suche/personen.json", basis))
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      daten = d.personen.map(([name, info, datei, ...familien]) => ({
        name, info, familien, datei: d.dateien[datei],
        namen: worte(name), nach: glatt(name.split(",")[0]), rest: worte(info)
      }));
    })
    .catch((e) => { laden = null; throw e; });

  const familienSeite = (n) => {
    const a = Math.floor((n - 1) / 200) * 200 + 1;
    const z = (x) => String(x).padStart(3, "0");
    return new URL(`familienregister/familiennummern-${z(a)}-${z(a + 199)}.html#fam${n}`, basis).href;
  };
  const personenSeite = (p) => {
    const m = p.info.match(/^(?:\*|get\. )\s*(?:(?:um|vor|nach) )?[\d.]+/);
    const text = encodeURIComponent(m ? `${p.name} ${m[0]}` : p.name).replace(/-/g, "%2D");
    return new URL(`personenverzeichnis/personen/${p.datei}#:~:text=${text}`, basis).href;
  };
  const link = (href, text) => Object.assign(document.createElement("a"), { href, textContent: text });

  function suchen(eingabe) {
    const w = worte(eingabe);
    return daten.map((p) => {
      let punkte = 0;
      for (const x of w) {
        if (p.nach === x) punkte += 6;
        else if (p.namen.includes(x)) punkte += 4;
        else if (p.namen.some((n) => n.startsWith(x))) punkte += 2;
        else if (p.rest.some((n) => n.startsWith(x))) punkte += 1;
        else return null;
      }
      return [punkte, p];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  }

  function zeigen() {
    for (const p of treffer.slice(gezeigt, gezeigt + SCHRITT)) {
      const li = document.createElement("li");
      const name = link(personenSeite(p), p.name);
      name.className = "gs-name";
      const info = document.createElement("span");
      info.textContent = p.info.replace(/\*(?=\S)/, "* ").replace(/(^|\s)\+(?=\S)/, "$1† ");
      li.append(name, info);
      if (p.familien.length) {
        const fam = document.createElement("span");
        fam.append(p.familien.length > 1 ? "Familien: " : "Familie: ");
        p.familien.forEach((n, i) => fam.append(i ? ", " : "", link(familienSeite(n), n)));
        li.append(fam);
      }
      liste.append(li);
    }
    gezeigt = Math.min(gezeigt + SCHRITT, treffer.length);
    mehr.hidden = gezeigt >= treffer.length;
  }

  async function starten() {
    const eingabe = feld.value.trim();
    liste.replaceChildren(); mehr.hidden = true; treffer = []; gezeigt = 0;
    if (!eingabe) { status.textContent = ""; return; }

    if (/^\d{1,4}$/.test(eingabe)) {
      const n = Number(eingabe), max = Number(form.dataset.familienBis);
      if (n >= 1 && n <= max) {
        const li = document.createElement("li");
        const a = link(familienSeite(n), `Familie ${n} im Register öffnen`);
        a.className = "gs-name"; li.append(a); liste.append(li);
      }
    }
    if (worte(eingabe).join("").length < 2) { status.textContent = "Bitte mindestens zwei Zeichen eingeben."; return; }

    if (!daten) status.textContent = "Personen werden geladen …";
    try { await holen(); } catch {
      status.textContent = "Die Suche konnte nicht geladen werden. Bitte versuchen Sie es noch einmal."; return;
    }
    if (feld.value.trim() !== eingabe) return;
    treffer = suchen(eingabe);
    const n = treffer.length;
    status.textContent = n === 0
      ? (liste.children.length ? "" : "Keine Person gefunden. Versuchen Sie eine andere Schreibweise oder nur den Nachnamen.")
      : n === 1 ? "1 Person gefunden" : `${n.toLocaleString("de-DE")} Personen gefunden`;
    zeigen();
  }

  feld.addEventListener("focus", () => holen().catch(() => {}), { once: true });
  feld.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(starten, 180); });
  form.addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(timer); starten(); });
  mehr.addEventListener("click", () => {
    const erster = liste.children.length; zeigen();
    liste.children[erster]?.querySelector("a").focus();
  });
  form.hidden = false;
  if (feld.value) starten();
})();
