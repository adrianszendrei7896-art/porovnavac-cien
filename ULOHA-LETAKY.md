# Naplánovaná úloha: ceny z letákov

**Názov:** Lacný nákup – ceny z letákov
**Kedy:** pondelok a štvrtok o 7:17
**Počítač:** zapnúť „Vyžadovať tento počítač“ (číta letáky vo vstavanom prehliadači)

**Text úlohy (skopíruj celý):**

---

Úloha: prepísať akciové ceny z nových letákov do appky „Lacný nákup“. Appka je na dvoch miestach: artifact (slug 41543263-0b38-406e-8f7c-4788fa6a3db9, https://claude.ai/artifact/94th8P4UcRFPoNGQNAxXE8) a GitHub repozitár adrianszendrei7896-art/porovnavac-cien. Píš po slovensky. Letáky čítaš vstavaným prehliadačom (built-in browser) na mojom počítači tak, ako si ich prezerá človek: stránky letáku otváraš, čítaš text alebo si robíš snímky obrazovky a ceny prepisuješ. Nevolaj interné API, neobchádzaj prihlásenie ani blokovanie; ak web vráti chybu alebo blokovanie, daný obchod preskoč a uveď to v správe.

1. Načítaj skill anthropic-skills:built-in-browser a nástroje mcp__remote-devices__Claude_Browser__* (ToolSearch query „mcp__remote-devices__Claude_Browser__“, max_results 64). Ak prehliadač nie je dostupný, skonči a pošli krátku správu.
2. mcp__claude-artifacts__get_artifact → aktuálna verzia; mcp__claude-artifacts__read_file → data.json a kompas.js, ulož lokálne.
3. Zisti akcie z letákov. Hlavný zdroj je agregátor letákov kompaszliav.sk (obsahuje aj letáky na budúci týždeň):
   - Otvor v prehliadači https://kompaszliav.sk/produkty, spusti celý obsah kompas.js cez javascript_tool (vráti "started") a opakovane volaj javascript_tool s kódom `for(let i=0;i<42&&!window.__out;i++) await new Promise(r=>setTimeout(r,1000)); window.__out ? 'done '+window.__out.length : ('running: '+window.__prog)`, kým nevráti „done“ (trvá 3–5 minút). Skript prejde stránky akcií jednotlivých výrobkov (aj ďalšie strany výsledkov) a nechá len akcie obchodov Lidl, Kaufland, Tesco, Biedronka, COOP Jednota, Terno a Fresh, ktoré ešte neskončili: { slug: [[obchod, od, do, cena, názov, odkaz na stranu letáku], …] }. Výsledok je veľký – prenášaj ho po častiach (napr. JSON.parse(window.__out) a vyber len to, čo potrebuješ).
   - Karty často neuvádzajú veľkosť balenia ani podmienky. Ak ich názov neobsahuje jasnú veľkosť (napr. „1,5 l“, „100 g“, „1 kg“), otvor stranu letáku: z HTML stránky letáku (…/letak-XXXXX-0) vezmi N-tý obrázok strany (src obsahuje /public/gimg/ a končí -900-100000.jpg alebo -950-100000.jpg; poradie obrázkov = číslo strany z #page_N), otvor ho v prehliadači (browser_batch: navigate + screenshot, viac strán naraz) a prečítaj veľkosť, či cena platí len s kartou/aplikáciou (Lidl Plus, Clubcard, Kaufland Card XTRA → "app":1), či len pri kúpe viac kusov (uveď v názve, napr. „pri kúpe 6 ks“) a skutočnú platnosť (pätička strany). Cookies na kompaszliav.sk neodsúhlasuj.
   - Ak kompaszliav.sk nefunguje, použi priamo weby obchodov: Kaufland https://predajne.kaufland.sk/aktualna-ponuka/prehlad.html?kloffer-week=current (sekcia „Nápoje“, rozbaľ ju tlačidlom pod ňou), Lidl https://www.lidl.sk (leták), Biedronka https://www.biedronka.sk/sk/letaky.
   - Billu vynechaj (používateľ si ju neželá).
4. Uprav data.json:
   - Nápoje a alkohol = všetky položky s "lf":1 (vody podľa značky – Budiš, Baldovská, Magnesia, Rajec, Mattoni, Bonaqua aj „hocijaká“ minerálka, Coca-Cola, Coca-Cola Zero, Fanta, Sprite, Pepsi, Pepsi Zero, Kofola, Red Bull, Hell, džús, pivo 10°, pivo 12°, víno, vodka, tuzemák, whisky, rum, bylinný likér): ku každej značke hľadaj práve tú značku, „hocijaká“ minerálka berie najlacnejšiu vodu, pri pive, víne a liehovinách najlacnejšiu porovnateľnú ponuku za liter. Pre každý obchod (Lidl, Kaufland, Tesco, Biedronka, COOP Jednota, Terno, Fresh) zapíš it.p["<Obchod>"] = {"n": názov, "s": balenie, "c": cena, "u": cena za liter, "a":1, "lf":1, "do":"YYYY-MM-DD" posledný deň platnosti, "app":1 ak platí len s aplikáciou/kartou}. Zálohu nepripočítavaj, uveď ju v názve.
   - Bežné potraviny (položky s "src") dopĺňaj z letákov LEN pre obchody Biedronka a COOP Jednota (ostatné obchody má ranná úloha zo štátneho porovnávača): it.p["Biedronka"] / it.p["COOP Jednota"] v rovnakom tvare (u = cena za kg / l / ks podľa it.unit), s "lf":1 a "do". Ber len ponuky, ktoré naozaj zodpovedajú položke (napr. „Jablká červené 1 kg“ k Jablká červené; nie ochutené ani iné druhy).
   - Ak chýba položka pre zaujímavý nápoj (napr. nealko pivo, sekt), môžeš pridať novú v rovnakom tvare (id "lf-…", cat "Vody a nápoje" alebo "Alkohol", "lf":1, portion, q v litroch, unit "l").
   - Polia "r", "tesco", "sizes" a "water" pri položkách nemeň (bežné ceny z Tesca dopĺňa ranná úloha). Pri nápojoch zapíš do "s" skutočnú veľkosť z letáku (napr. 2 l, 2,25 l) a "u" ako cenu za liter.
   - Akcia, ktorá ešte nezačala (napr. leták od budúceho pondelka), dostane aj "od":"YYYY-MM-DD" (prvý deň platnosti). Ak má obchod pri položke ešte platnú súčasnú akciu, budúcu ulož do jej poľa "next" (it.p["Lidl"]["next"] = {…}); inak ju ulož priamo do it.p["<Obchod>"]. Appka sama prepne na budúcu akciu v deň jej začiatku.
   - Letákové ceny, ktorých "do" už uplynul, zmaž; ak mali "next", presuň ho na ich miesto. Ceny zo štátneho porovnávača (bez "lf") nemeň. Nastav "leaflet_date" na dnešný dátum.
5. Over: platný JSON, žiadna cena 0 ani absurdná, počet položiek sa nezmenšil.
6. mcp__claude-artifacts__publish_files: slug vyššie, base_version z kroku 2, mode "patch", len [{as:"data.json", path:<cesta>}]. Pri konflikte znovu načítaj data.json, zopakuj krok 4 a publikuj znova.
7. Pri publikovaní v kroku 6 nastav aj shared_live "public" a artifact_title „Lacný nákup“ (artifact je verejný).
8. Repozitár: git clone --depth 1 https://github.com/adrianszendrei7896-art/porovnavac-cien (ak nie je dostupný, pripoj ho cez mcp__claude-code-remote__add_repo s access "push"), skopíruj data.json, vytvor index.html z template.html (nahraď presne text __DATA__ (s dvoma podčiarkovníkmi na každej strane) obsahom data.json), commit „Ceny z letákov <dátum>“ s riadkom „Co-Authored-By: Claude <noreply@anthropic.com>“ a push na main. Ak push zlyhá, uveď to v správe, ale artifact z kroku 6 nechaj.
9. Pošli mi krátku správu: koľko akcií si zapísal, z ktorých obchodov a 3 najlepšie akcie týždňa.
