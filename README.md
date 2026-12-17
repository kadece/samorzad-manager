# Samorząd Manager

Przeglądarkowa gra menedżerska o lokalnym klubie radnych. Jeden plik `index.html`, bez instalacji.

Zagraj: https://kadece.github.io/samorzad-manager/

## Testy balansu

`testy/bot.js` rozgrywa automatyczne kampanie różnymi strategiami (tylko spotkania, tylko happeningi, tylko dogadywanie się z klubami, łapówki i synekury itd.):

```
node testy/bot.js index.html 150
```

## Wszystkie testy

```
npm test                # wszystkie testy node'owe (testy/run-all.js), kod wyjścia 1 przy błędzie
npm run test:balans     # bot balansu: 150 kampanii na strategię, kod wyjścia 1 przy błędach wykonania
npm run test:regresja   # porównanie przebiegów na poziomach easy/normal (domyślnie 20 iteracji)
```

Testy node'owe nie wymagają instalacji zależności. Testy przeglądarkowe (`testy/przegladarka-*.js`) wymagają `npm install`, lokalnego serwera na porcie 8765 (np. `npx http-server -p 8765`) i pobranych przeglądarek Playwright (`npx playwright install chromium`).

Na każdy PR i push na `main` GitHub Actions odpala testy node'owe oraz bota balansu (`.github/workflows/testy.yml`).

## Wersja testowa: panel testowy i zgłaszanie uwag

Na czas testów gra ma przycisk „Zgłoś uwagę” (zgłoszenia trafiają do arkusza Google) i ukryty panel testowy (adres z `?test`): skok do dowolnej tury lub fazy, ustawianie zasobów, ukryte liczby, wymuszanie wydarzeń, zapis i odczyt stanu. Szczegóły i podłączenie arkusza: [narzedzia/ZGLOSZENIA.md](narzedzia/ZGLOSZENIA.md).
