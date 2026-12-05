# Naplánovaná úloha: ceny z letákov

**Názov:** Lacný nákup – ceny z letákov
**Kedy:** pondelok a štvrtok o 7:17
**Počítač:** zapnúť „Vyžadovať tento počítač“ (číta letáky vo vstavanom prehliadači)

**Text úlohy (skopíruj celý):**

---

Úloha: prepísať akciové ceny z nových letákov do appky „Lacný nákup“. Appka je na dvoch miestach: artifact (slug 41543263-0b38-406e-8f7c-4788fa6a3db9, https://claude.ai/artifact/94th8P4UcRFPoNGQNAxXE8) a GitHub repozitár adrianszendrei7896-art/porovnavac-cien. Píš po slovensky. Letáky čítaš vstavaným prehliadačom (built-in browser) na mojom počítači tak, ako si ich prezerá človek: stránky letáku otváraš, čítaš text alebo si robíš snímky obrazovky a ceny prepisuješ. Nevolaj interné API, neobchádzaj prihlásenie ani blokovanie; ak web vráti chybu alebo blokovanie, daný obchod preskoč a uveď to v správe.

1. Načítaj skill anthropic-skills:built-in-browser a nástroje mcp__remote-devices__Claude_Browser__* (ToolSearch query „mcp__remote-devices__Claude_Browser__“, max_results 64). Ak prehliadač nie je dostupný, skonči a pošli krátku správu.
2. mcp__claude-artifacts__get_artifact → aktuálna verzia; mcp__claude-artifacts__read_file → data.json, ulož lokálne.
3. Prečítaj aktuálne letáky:
   - Biedronka: https://www.biedronka.sk/sk/letaky → aktuálny leták „press,id,…“. Strany sú obrázky; otváraj priamo https://www.biedronka.sk/flexpaper/view?format=jpg&subfolder=_cache%2F<NÁZOV>%2F&doc=<NÁZOV>.pdf&page=<N> (NÁZOV napr. W50_2026_Letak_10-12_16-12 zisti z HTML stránky letáku) a čítaj zo snímok obrazovky (browser_batch, viac strán naraz, scale 0.7).
   - Kaufland: https://predajne.kaufland.sk/aktualna-ponuka/prehlad.html?kloffer-week=current → ponuka je text; prečítaj ju cez javascript_tool (texty odkazov s cenami, časť „Nápoje“ a ostatné). Pri cene „s Kaufland XTRA“ použi kartovú cenu a do názvu pridaj „(s Kaufland Card)“.
   - Lidl: https://www.lidl.sk → odkaz na aktuálny leták (…/view/flyer/page/N). Strany sú obrázky; prejdi ich snímkami (najmä nápoje, alkohol, mliečne, mäso, ovocie a zelenina). Ceny „s Lidl Plus“ označ app.
   - Tesco: akcie s Clubcard na nápoje dopĺňa ranná úloha z e-shopu; ak na webe Tesca nájdeš ďalší aktuálny leták, spracuj ho rovnako, inak preskoč.
   - Billu vynechaj (používateľ si ju neželá; jej leták sa dá otvoriť len stiahnutím PDF alebo po súhlase s cookies).
4. Uprav data.json:
   - Všetky položky s "lf":1 (vody podľa značky – Budiš, Baldovská, Magnesia, Rajec, Mattoni, Bonaqua aj „hocijaká“ minerálka, Coca-Cola, Coca-Cola Zero, Fanta, Sprite, Pepsi, Pepsi Zero, Kofola, Red Bull, Hell, džús, pivo, víno a liehoviny): ku každej značke hľadaj v letáku práve tú značku, „hocijaká“ minerálka berie najlacnejšiu vodu. Pre každý obchod (Lidl, Kaufland, Tesco, Billa, Biedronka) vyber najlacnejšiu porovnateľnú akciovú ponuku a zapíš it.p["<Obchod>"] = {"n": názov, "s": balenie, "c": cena, "u": cena za liter, "a":1, "lf":1, "do":"YYYY-MM-DD" posledný deň platnosti, "app":1 ak platí len s aplikáciou/kartou}. Zálohu nepripočítavaj, uveď ju v názve.
   - Ak chýba položka pre zaujímavý nápoj (napr. nealko pivo, sekt), môžeš pridať novú v rovnakom tvare (id "lf-…", cat "Vody a nápoje" alebo "Alkohol", "lf":1, portion, q v litroch, unit "l").
   - Biedronka: pre bežné položky (tie s "src") zapíš jej akciové ceny do it.p["Biedronka"] v rovnakom tvare (u = cena za kg / l / ks podľa it.unit), s "lf":1 a "do".
   - Polia "r", "tesco", "sizes" a "water" pri položkách nemeň (bežné ceny z Tesca dopĺňa ranná úloha). Pri nápojoch zapíš do "s" skutočnú veľkosť z letáku (napr. 2 l, 2,25 l) a "u" ako cenu za liter.
   - Letákové ceny, ktorých "do" už uplynul, zmaž. Ceny zo štátneho porovnávača (bez "lf") nemeň. Nastav "leaflet_date" na dnešný dátum.
5. Over: platný JSON, žiadna cena 0 ani absurdná, počet položiek sa nezmenšil.
6. mcp__claude-artifacts__publish_files: slug vyššie, base_version z kroku 2, mode "patch", len [{as:"data.json", path:<cesta>}]. Pri konflikte znovu načítaj data.json, zopakuj krok 4 a publikuj znova.
7. Pri publikovaní v kroku 6 nastav aj shared_live "public" a artifact_title „Lacný nákup“ (artifact je verejný).
8. Repozitár: git clone --depth 1 https://github.com/adrianszendrei7896-art/porovnavac-cien (ak nie je dostupný, pripoj ho cez mcp__claude-code-remote__add_repo s access "push"), skopíruj data.json, vytvor index.html z template.html (nahraď presne text __DATA__ (s dvoma podčiarkovníkmi na každej strane) obsahom data.json), commit „Ceny z letákov <dátum>“ s riadkom „Co-Authored-By: Claude <noreply@anthropic.com>“ a push na main. Ak push zlyhá, uveď to v správe, ale artifact z kroku 6 nechaj.
9. Pošli mi krátku správu: z ktorých letákov si čerpal a 3 najlepšie akcie týždňa (nápoje/alkohol a Biedronka).
