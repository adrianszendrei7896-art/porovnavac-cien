// Spúšťa sa v záložke stránky https://cenyslovensko.sk/kategoria/<N>/<slug> po jej načítaní.
// Prechádza typy výrobkov (filtre "Typ produktu"), číta ceny, ktoré stránka zobrazuje návštevníkovi,
// a výsledok uloží do window.__out ako JSON: { "<typ>": { c: "počet/celkom", "<PREDAJCA>": [názov, balenie, cena, cena_za_jednotku, jednotka, akcia] } }
window.__out = null; window.__prog = "";
(async function () {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 40 && !document.querySelector('input[id^="productType-"]'); i++) await sleep(250);
  for (let i = 0; i < 40 && !/Nájdených \d+/.test(document.body.innerText); i++) await sleep(250);
  await sleep(1000);
  const sig = () => [...document.querySelectorAll('main a[href^="/detail/"]')].map(a => a.getAttribute("href")).join("|") + (document.body.innerText.match(/Nájdených \d+/) || [""])[0] + location.search;
  async function settle(old) { for (let i = 0; i < 40; i++) { await sleep(250); if (sig() !== old) break; } let s = sig(); for (let i = 0; i < 8; i++) { await sleep(300); const n = sig(); if (n === s) return; s = n; } }
  function cards() {
    return [...document.querySelectorAll('main a[href^="/detail/"]')].map(a => {
      const c = a.parentElement;
      const v = ((c.querySelector('img[alt^="Logo predajcu"]') || {}).alt || "").replace("Logo predajcu ", "");
      const s = (c.querySelector("p") || {}).innerText;
      const h = [...c.querySelectorAll(".govuk-visually-hidden")].map(x => x.innerText);
      return { n: a.innerText.trim(), v, s, p: h.find(t => /€/.test(t) && !/Jednotková/.test(t)), z: /Zľava do/.test(c.innerText) };
    });
  }
  const num = s => s ? (s.match(/\d+,\d+/g) || []).map(x => +x.replace(",", ".")) : [];
  function qty(s) { const m = (s || "").replace(",", ".").match(/([\d.]+)\s*(kg|g|ml|l|ks)/i); if (!m) return [1, "?"]; let q = +m[1], u = m[2].toLowerCase(); if (u === "g") { q /= 1000; u = "kg"; } if (u === "ml") { q /= 1000; u = "l"; } return [q, u]; }
  const types = [...document.querySelectorAll('input[id^="productType-"]')].map(i => ({ id: i.id, label: document.querySelector(`label[for="${i.id}"]`).innerText.trim() }));
  const out = {};
  for (const t of types) {
    for (const o of types) { const el = document.getElementById(o.id); const want = o.id === t.id; if (el.checked !== want) { const s = sig(); el.click(); await settle(s); } }
    await sleep(400);
    const total = +((document.body.innerText.match(/Nájdených (\d+)/) || [0, 0])[1]);
    let items = cards(), page = 1;
    while (items.length < total && page < 40) {
      page++; const b = document.querySelector(`nav[aria-label="Stránkovanie"] button[aria-label="Stránka ${page}"]`); if (!b) break;
      const o = sig(); b.click(); await settle(o); items = items.concat(cards());
    }
    const by = {};
    for (const i of items) { const p = num(i.p)[0]; if (p == null) continue; const [q, u] = qty(i.s); const up = +(p / q).toFixed(2); if (!by[i.v] || up < by[i.v][3]) by[i.v] = [i.n, i.s, p, up, u, i.z ? 1 : 0]; }
    out[t.label] = { c: items.length + "/" + total, ...by };
    window.__prog = t.label;
  }
  window.__out = JSON.stringify(out);
})();
"started";
