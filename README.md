# Lacný nákup

Appka, ktorá porovná cenu celého nákupu v obchodoch Lidl, Kaufland, Tesco, Billa, Biedronka, Terno a Fresh.

- Ceny základných potravín sa každé ráno preberajú z verejného štátneho porovnávača [cenyslovensko.sk](https://cenyslovensko.sk) (Ministerstvo financií SR).
- Biedronka, vody a alkohol pochádzajú z aktuálnych akciových letákov a platia do dátumu uvedeného pri cene.
- Vlastné položky a nákupný zoznam sa ukladajú len v telefóne.

Všetky ceny sú orientačné.

## Súbory
- `index.html` – appka (ceny sú v nej aj vložené ako záloha)
- `data.json` – aktuálne ceny, appka ich načíta pri každom otvorení
- `template.html` – zdroj appky; `index.html` vzniká vložením `data.json` namiesto `__DATA__`
- `collector.js`, `merge.py` – pomôcky na rannú aktualizáciu cien
