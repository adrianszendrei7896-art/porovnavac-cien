"""Zlúči čerstvo zozbierané ceny z cenyslovensko.sk do data.json appky Lacný nákup.

Použitie:  python3 merge.py data.json raw1.json [raw2.json ...] DÁTUM(YYYY-MM-DD)
raw*.json = výstup collector.js (window.__out) pre jednotlivé kategórie.
Prepíše data.json len vtedy, ak sa aktualizovala aspoň polovica položiek; inak skončí s chybou.
"""
import json, sys

VMAP = {"LIDL": "Lidl", "KAUFLAND": "Kaufland", "TESCO": "Tesco", "BILLA": "Billa", "TERNO": "Terno", "FRESH Plus": "Fresh"}

def main():
    path, raws, date = sys.argv[1], sys.argv[2:-1], sys.argv[-1]
    data = json.load(open(path))
    raw = {}
    for f in raws:
        raw.update(json.load(open(f)))
    updated, kept = 0, []
    items = [it for it in data["items"] if it.get("src")]  # položky z letákov sa tu neaktualizujú
    for it in items:
        rows = {k: v for k, v in raw.get(it["src"], {}).items() if k != "c" and k in VMAP}
        rows = {k: v for k, v in rows.items() if v[4] == it["unit"]}  # len porovnateľná jednotka
        if len(rows) < 2:
            kept.append(it["name"])
            continue
        keep = {k: v for k, v in it["p"].items() if v.get("lf") and (v.get("do", "9999") >= date or (v.get("next") or {}).get("do", "") >= date)}  # ceny z letákov (napr. Biedronka) ponechaj
        it["p"] = {VMAP[k]: {"n": v[0], "s": v[1], "c": v[2], "u": v[3], "a": v[5]} for k, v in rows.items()}
        it["p"].update(keep)
        updated += 1
    total = len(items)
    print(f"aktualizované {updated}/{total}; ponechané staré: {', '.join(kept) or '-'}")
    if updated < total / 2:
        sys.exit("Príliš málo cien – data.json NEPREPISUJEM")
    data["date"] = date
    data["stale"] = kept
    json.dump(data, open(path, "w"), ensure_ascii=False)

main()
