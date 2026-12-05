// Spúšťa sa v záložke stránky https://kompaszliav.sk/produkty po jej načítaní.
// Pre každý produkt (slug) načíta tú istú stránku s akciami, akú vidí návštevník, aj ďalšie strany
// (tlačidlo „ďalšie produkty“) a prečíta karty akcií: obchod, platnosť, cena, názov, odkaz na stranu letáku.
// Necháva len sledované obchody a akcie, ktoré ešte neskončili.
// Výsledok: window.__out = JSON { "<slug>": [[obchod, "od", "do", cena, názov, odkaz], ...] }
window.__out = null; window.__prog = "";
(async function () {
  const SLUGS = window.__slugs || [
    "chlieb", "rozok", "mlieko", "maslo", "vajcia", "biely-jogurt", "smotana", "smotana-na-slahanie", "eidam",
    "kuracie-prsia", "kuracie-stehna", "kurca", "kuracie-stvrte", "bravcove-kare", "bravcova-krkovicka", "bravcove-stehno",
    "hovadzie-stehno", "sunka", "kuracia-sunka", "morcacia-sunka", "nitran", "malokarpatska-salama",
    "zemiaky", "cibula", "mrkva", "zeler", "jablka", "banany", "citrony",
    "muka", "cukor", "praskovy-cukor", "ryza", "cestoviny", "spagety", "ovsene-vlocky", "sosovica", "fazula",
    "slnecnicovy-olej", "repkovy-olej",
    "budis", "baldovska", "magnesia", "rajec", "mattoni", "mineralna-voda", "coca-cola", "fanta", "sprite", "pepsi", "kofola",
    "red-bull", "hell", "dzus", "pivo", "vino", "vodka", "rum", "whisky", "bylinny-liker", "becherovka",
    "kava", "zrnkova-kava", "cokolada", "nutella", "horalky", "taveny-syr", "toaletny-papier", "praci-prostriedok", "sampon", "sprchovaci-gel", "zubna-pasta", "plienky", "detska-vyziva"];
  const STORES = { "Lidl": "Lidl", "Kaufland": "Kaufland", "TESCO": "Tesco", "TESCO supermarket": "Tesco",
    "Biedronka": "Biedronka", "COOP Jednota": "COOP Jednota", "Terno": "Terno", "FRESH": "Fresh" };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const t = new Date(), today = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  const iso = (d, m, y) => y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  const parse = html => {
    const d = new DOMParser().parseFromString(html, "text/html");
    return [...d.querySelectorAll("a.product-card")].map(a => {
      const g = c => (a.querySelector(c) || {}).textContent?.replace(/\s+/g, " ").trim() || "";
      return [g(".product-store"), g(".product-availability"), g(".product-price"), g(".product-card__monitoring-data"), a.getAttribute("href")];
    });
  };
  const out = {};
  for (const slug of SLUGS) {
    window.__prog = slug;
    const rows = [];
    try {
      const r1 = await fetch("/produkty/" + slug);
      if (!r1.ok) { out[slug] = []; continue; }
      let cards = parse(await r1.text());
      rows.push(...cards);
      for (let page = 2; page <= 25 && cards.length; page++) {
        await sleep(500);
        const r = await fetch("/produkty/" + slug + "?productCardGrid-page=" + page + "&productCardGrid-order=asc&productCardGrid-column=0&do=productCardGrid-showProducts",
          { headers: { "X-Requested-With": "XMLHttpRequest" } });
        const j = await r.json().catch(() => null);
        const html = j && j.snippets ? Object.values(j.snippets).join("") : "";
        cards = parse(html);
        rows.push(...cards);
      }
    } catch (e) { out[slug] = { error: String(e) }; continue; }
    const seen = new Set();
    out[slug] = rows.map(([st, av, pr, n, href]) => {
      const m = av.match(/(\d+)\.(\d+)\.\s*-\s*(\d+)\.(\d+)\.(\d{4})/);
      if (!m || !STORES[st]) return null;
      const y = +m[5], from = iso(m[1], m[2], +m[2] > +m[4] ? y - 1 : y), to = iso(m[3], m[4], y);
      if (to < today) return null;
      const price = parseFloat(pr.replace(/[^\d,]/g, "").replace(",", "."));
      const row = [STORES[st], from, to, price, n, href];
      const k = row.join("|"); if (seen.has(k)) return null; seen.add(k);
      return row;
    }).filter(Boolean);
    await sleep(700);
  }
  window.__out = JSON.stringify(out);
})();
"started";
