/* Genealogie: Quellen nach Familienlinie filtern. quellen.html#schmidt öffnet direkt eine Linie. */
(() => {
  const filter = document.querySelector(".q-filter");
  const knoepfe = [...filter.querySelectorAll("button")];
  const eintraege = [...document.querySelectorAll(".q-gruppe li")];
  const status = filter.querySelector("[role=status]");
  function zeigen(linie) {
    knoepfe.forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.linie === linie)));
    eintraege.forEach((e) => { e.hidden = Boolean(linie) && e.dataset.linie !== linie; });
    document.querySelectorAll(".q-gruppe").forEach((g) => { g.hidden = !g.querySelector("li:not([hidden])"); });
    status.textContent = `${eintraege.filter((e) => !e.hidden).length} Quellen`;
  }
  const ausAdresse = () => {
    const linie = location.hash.slice(1);
    zeigen(knoepfe.some((k) => k.dataset.linie === linie) ? linie : "");
  };
  filter.addEventListener("click", (e) => {
    const k = e.target.closest("button");
    if (!k) return;
    history.replaceState(null, "", k.dataset.linie ? `#${k.dataset.linie}` : location.pathname);
    zeigen(k.dataset.linie);
  });
  addEventListener("hashchange", ausAdresse);
  filter.hidden = false;
  ausAdresse();
})();

/* Vorschaubild vergrößern; ohne JavaScript öffnet der Link das Bild direkt. */
(() => {
  const gross = document.querySelector(".q-gross");
  if (!gross?.showModal) return;
  const bild = gross.querySelector("img");
  document.querySelectorAll(".q-bild[data-quelle]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    bild.src = a.href;
    bild.alt = a.querySelector("img").alt;
    gross.querySelector("p").textContent = a.dataset.quelle + (a.hasAttribute("data-frei") ? ", CC BY-SA 4.0" : "");
    gross.showModal();
    gross.scrollTop = 0;
  }));
  gross.addEventListener("click", (e) => { if (e.target === gross) gross.close(); });
  gross.addEventListener("close", () => bild.removeAttribute("src"));
})();
