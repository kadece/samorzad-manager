# Samorząd Manager

Przeglądarkowa gra menedżerska o lokalnym klubie radnych. Jeden plik `index.html`, bez instalacji.

Zagraj: https://kadece.github.io/samorzad-manager/

## Testy balansu

`testy/bot.js` rozgrywa automatyczne kampanie różnymi strategiami (tylko spotkania, tylko happeningi, tylko dogadywanie się z klubami, łapówki i synekury itd.):

```
node testy/bot.js index.html 150
```

## Wersja testowa: panel testowy i zgłaszanie uwag

Na czas testów gra ma przycisk „Zgłoś uwagę” (zgłoszenia trafiają do arkusza Google) i ukryty panel testowy (adres z `?test`): skok do dowolnej tury lub fazy, ustawianie zasobów, ukryte liczby, wymuszanie wydarzeń, zapis i odczyt stanu. Szczegóły i podłączenie arkusza: [narzedzia/ZGLOSZENIA.md](narzedzia/ZGLOSZENIA.md).
