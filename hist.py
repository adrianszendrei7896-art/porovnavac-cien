"""Pridá dnešné ceny z data.json do history.json (vývoj cien pre graf v appke Lacný nákup).

Použitie:  python3 hist.py data.json history.json DÁTUM(YYYY-MM-DD)
history.json = {"d": [dátumy], "i": {id_položky: {obchod: [cena za jednotku alebo null, ...]}}}
Za každý obchod sa uloží najnižšia platná cena za jednotku (kg / l / ks) v daný deň:
akcia z letáku (ak už začala a ešte neskončila), cena zo štátneho porovnávača alebo bežná cena z Tesca.
Ak už dnešný dátum v histórii je, prepíše sa. Uchováva sa najviac 400 dní.
"""
import json, os, sys


def unit_prices(it, date):
    out = {}
    stores = set(it.get("p", {})) | set(it.get("r", {}))
    for s in stores:
        best = None
        p = it.get("p", {}).get(s)
        for o in [p, (p or {}).get("next")]:
            if not o or o.get("u") is None:
                continue
            if o.get("do") and o["do"] < date:
                continue
            if o.get("od") and o["od"] > date:
                continue
            best = o["u"] if best is None else min(best, o["u"])
        for size, o in (it.get("r", {}).get(s) or {}).items():
            try:
                u = o["c"] / float(size)
            except (KeyError, ValueError, ZeroDivisionError):
                continue
            best = u if best is None else min(best, u)
        if best is not None:
            out[s] = round(best, 3)
    return out


def main():
    data_path, hist_path, date = sys.argv[1], sys.argv[2], sys.argv[3]
    data = json.load(open(data_path))
    h = json.load(open(hist_path)) if os.path.exists(hist_path) else {"d": [], "i": {}}
    if date in h["d"]:
        k = h["d"].index(date)
    else:
        h["d"].append(date)
        h["d"].sort()
        k = h["d"].index(date)
        for item in h["i"].values():
            for arr in item.values():
                arr.insert(k, None)
    n = len(h["d"])
    for it in data["items"]:
        prices = unit_prices(it, date)
        item = h["i"].setdefault(it["id"], {})
        for s, u in prices.items():
            arr = item.setdefault(s, [None] * n)
            arr[k] = u
    # orež na posledných 400 dní
    if n > 400:
        cut = n - 400
        h["d"] = h["d"][cut:]
        for item in h["i"].values():
            for s in item:
                item[s] = item[s][cut:]
    json.dump(h, open(hist_path, "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"história: {len(h['d'])} dní, {len(h['i'])} položiek")


main()
