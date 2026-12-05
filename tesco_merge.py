"""Doplní do data.json appky Lacný nákup bežné ceny vôd a nápojov z e-shopu Tesco.

Použitie:  python3 tesco_merge.py data.json tesco.json DÁTUM(YYYY-MM-DD)
tesco.json = výstup tesco.js (window.__out).

Položka v data.json má pole "tesco": {"q": hľadané slovo, "1.5": presný názov výrobku, "2": ..., "2.25": ...}.
Bežné ceny sa zapíšu do it["r"]["Tesco"] = {"<veľkosť>": {"n": názov, "c": cena}}.
Cena s Clubcard (ak platí) sa zapíše ako akcia do it["p"]["Tesco"] (lf, app, do).
Položka s "tesco": {"min": true} dostane najlacnejšiu vodu z ostatných položiek s "water": true.
Prepíše data.json len vtedy, ak sa našla aspoň polovica výrobkov; inak skončí s chybou.
"""
import json, re, sys


def num(t):
    m = re.search(r"(\d+),(\d+)", t or "")
    return float(m.group(1) + "." + m.group(2)) if m else None


def iso(t):
    m = re.match(r"(\d+)\. (\d+)\. (\d{4})", t or "")
    return f"{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}" if m else None


def fmt_size(q, unit):
    if unit == "kg":
        return f"{round(q * 1000)} g" if q < 1 else f"{q:g} kg".replace(".", ",")
    if unit == "l":
        return f"{round(q * 1000)} ml" if q < 0.5 else f"{q:g} l".replace(".", ",")
    return f"{q:g} ks"


def main():
    path, raw_path, date = sys.argv[1], sys.argv[2], sys.argv[3]
    data = json.load(open(path))
    raw = json.load(open(raw_path))
    if isinstance(raw, str):
        raw = json.loads(raw)
    found = wanted = 0
    missing = []
    for it in data["items"]:
        cfg = it.get("tesco")
        if not cfg or cfg.get("min"):
            continue
        rows = raw.get(cfg["q"])
        rows = rows if isinstance(rows, list) else []
        by_name = {r[0].lower(): r for r in rows}
        reg, promo = {}, None
        for size, name in cfg.items():
            if size == "q":
                continue
            wanted += 1
            r = by_name.get(name.lower())
            c = num(r[1]) if r else None
            if not c or c <= 0 or c > 60:
                missing.append(name)
                continue
            found += 1
            reg[size] = {"n": name, "c": c}
            cc, valid = num(r[2]), iso(r[3])
            if cc and valid and valid >= date and cc < c and (not promo or cc / float(size) < promo["u"]):
                promo = {"n": name + " (s Clubcard)", "s": fmt_size(float(size), it.get("unit", "l")), "c": cc,
                         "u": round(cc / float(size), 2), "a": 1, "lf": 1, "app": 1, "do": valid}
        if reg:
            it.setdefault("r", {})["Tesco"] = reg
        if promo:
            old = it["p"].get("Tesco")
            if not old or old.get("do", "") < date or old["u"] >= promo["u"]:
                if old and old.get("next"):
                    promo["next"] = old["next"]
                it["p"]["Tesco"] = promo
    # „hocijaká“ minerálka = najlacnejšia voda za liter pri každej veľkosti
    waters = [it for it in data["items"] if it.get("water") and it.get("r", {}).get("Tesco")]
    for it in data["items"]:
        cfg = it.get("tesco")
        if not cfg or not cfg.get("min"):
            continue
        best = {}
        for w in waters:
            for size, v in w["r"]["Tesco"].items():
                if size not in best or v["c"] < best[size]["c"]:
                    best[size] = v
        if best:
            it.setdefault("r", {})["Tesco"] = best
        promos = [w["p"]["Tesco"] for w in waters if w["p"].get("Tesco", {}).get("do", "") >= date]
        if promos:
            p = min(promos, key=lambda x: x["u"])
            old = it["p"].get("Tesco")
            if not old or old.get("do", "") < date or old["u"] >= p["u"]:
                it["p"]["Tesco"] = dict(p)
    print(f"Tesco: nájdené {found}/{wanted}; chýba: {', '.join(missing) or '-'}")
    if wanted and found < wanted / 2:
        sys.exit("Príliš málo cien z Tesca – data.json NEPREPISUJEM")
    data["tesco_date"] = date
    json.dump(data, open(path, "w"), ensure_ascii=False)


main()
