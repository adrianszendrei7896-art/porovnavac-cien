// Spúšťa sa v záložke stránky https://potravinydomov.itesco.sk/shop/sk-SK/search?query=voda po jej načítaní.
// Pre každé hľadané slovo načíta tú istú stránku s výsledkami vyhľadávania, akú vidí návštevník,
// a prečíta z nej názov, bežnú cenu a cenu s Clubcard. Výsledok uloží do window.__out ako JSON:
// { "<hľadané slovo>": [[názov, bežná cena, text ceny s Clubcard alebo null, platnosť akcie alebo null], ...] }
window.__out = null; window.__prog = "";
(async function () {
  const QUERIES = ["budiš", "baldovská", "magnesia", "rajec", "mattoni", "coca-cola", "fanta", "sprite", "pepsi", "kofola",
    "káva mletá", "zrnková káva", "mliečna čokoláda", "nutella", "horalky", "tavený syr", "toaletný papier", "prací gél", "šampón", "sprchový gél", "zubná pasta", "ovocná kapsička", "plienky"];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clean = t => t.replace(/ /g, " ").trim();
  const out = {};
  for (const q of QUERIES) {
    window.__prog = q;
    try {
      const h = await fetch("/shop/sk-SK/search?query=" + encodeURIComponent(q) + "&count=48").then(r => r.text());
      const d = new DOMParser().parseFromString(h, "text/html");
      out[q] = [...d.querySelectorAll("li[data-testid]")].map(li => {
        const n = li.querySelector("h2 a"); if (!n) return null;
        const ps = [...li.querySelectorAll("p")].map(p => clean(p.textContent));
        const reg = ps.find(t => /^\d+,\d+ €$/.test(t)) || null;
        const cc = ps.find(t => /Clubcard/.test(t)) || null;
        const valid = ps.find(t => /platná do/.test(t)) || null;
        return [clean(n.textContent), reg, cc, valid ? valid.replace("Cena je platná do ", "") : null];
      }).filter(Boolean);
    } catch (e) { out[q] = { error: String(e) }; }
    await sleep(1500);
  }
  window.__out = JSON.stringify(out);
})();
"started";
