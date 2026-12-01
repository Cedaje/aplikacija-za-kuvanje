# Kuvar: aplikacija za kuvanje

Jednostavna aplikacija za telefon: recepti, sastojci koji se preračunavaju po broju porcija,
režim kuvanja korak po korak sa tajmerima, i izbor pisma (latinica ili ćirilica).

Aplikacija je PWA: otvara se u pregledaču i instalira na Android preko Chrome-a
(meni ⋮ → "Instaliraj aplikaciju"). Radi i bez interneta. Kasnije se isti kod može
upakovati za Google Play i App Store (Capacitor).

## Pokretanje na računaru

Nije potrebna nikakva instalacija paketa, samo lokalni server:

```sh
python3 -m http.server 8000
```

Zatim otvori http://localhost:8000 u Chrome-u. Za prikaz telefona pritisni F12, pa Ctrl+Shift+M.

## Struktura

- `index.html`: početni fajl
- `css/style.css`: izgled (svetla i tamna tema)
- `js/app.js`: ekrani (lista, recept, režim kuvanja, podešavanja) i tajmeri
- `js/i18n.js`: tekstovi aplikacije i prebacivanje latinice u ćirilicu
- `js/recipes.js`: recepti i opis formata recepta
- `sw.js`: rad bez interneta (kada menjaš fajlove, povećaj broj verzije `CACHE`)
- `manifest.webmanifest`, `icons/`: podaci za instalaciju na telefon

## Plan

1. Osnovna aplikacija: recepti, porcije, režim kuvanja, latinica/ćirilica ✅
2. Dodavanje recepata preko Claude-a ili ručno u aplikaciji
3. Lista za kupovinu iz izabranih recepata
4. "Gde kupiti": dugmad za pretragu u Maxi, Idea, Šumadija, Sunce i drugim marketima

Kasnije: objava na Google Play i App Store, zajednica sa receptima.
