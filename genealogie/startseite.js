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
