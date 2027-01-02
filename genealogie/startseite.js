/* Genealogie-Startseite: Bilder im Bildarchiv wechseln sich ab. */
(() => {
  const kacheln = [...document.querySelectorAll(".gh-art a")].map((a) => ({ a, bilder: [...a.querySelectorAll("img")], nr: 0 }));
  const knopf = document.querySelector(".gh-pause");
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
  let pause = ruhig.matches, dran = 0, sichtbar = false;
  const beschriften = () => {
    knopf.textContent = pause ? "Bildwechsel starten" : "Bildwechsel anhalten";
  };
  kacheln.forEach((k) => k.bilder[0].classList.add("ist-da"));
  async function weiter() {
    const k = kacheln[dran++ % kacheln.length];
    if (k.a.matches(":hover, :focus-visible")) return;
    const naechste = (k.nr + 1) % k.bilder.length, bild = k.bilder[naechste];
    if (bild.dataset.src) { bild.src = bild.dataset.src; delete bild.dataset.src; }
    try { await bild.decode(); } catch { return; }
    if (pause) return;
    k.bilder[k.nr].classList.remove("ist-da");
    bild.classList.add("ist-da");
    k.nr = naechste;
  }
  new IntersectionObserver((e) => { sichtbar = e[0].isIntersecting; }).observe(document.querySelector(".gh-art"));
  setInterval(() => { if (!pause && sichtbar && !document.hidden) weiter(); }, 3500);
  knopf.addEventListener("click", () => { pause = !pause; beschriften(); });
  ruhig.addEventListener("change", () => { pause = ruhig.matches; beschriften(); });
  knopf.removeAttribute("aria-pressed");
  knopf.hidden = false;
  beschriften();
})();

/* Handy: eine Familienlinie auswählen. Ohne JavaScript stehen alle vier untereinander. */
(() => {
  const liste = document.querySelector(".gh-lines");
  const linien = [...liste.querySelectorAll(".gh-line")];
  const wahl = document.createElement("div");
  wahl.className = "gh-wahl";
  wahl.setAttribute("role", "group");
  wahl.setAttribute("aria-label", "Familienlinie auswählen");
  const waehlen = (nr) => linien.forEach((l, i) => {
    l.classList.toggle("ist-gewaehlt", i === nr);
    wahl.children[i].setAttribute("aria-pressed", String(i === nr));
  });
  linien.forEach((l, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.append(l.querySelector(".gen-icon").cloneNode(true), l.querySelector("strong").textContent);
    b.addEventListener("click", () => waehlen(i));
    wahl.append(b);
  });
  liste.before(wahl);
  waehlen(0);
})();
