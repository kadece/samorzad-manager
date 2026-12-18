# Zgłoszenia uwag i panel testowy (moduł tymczasowy)

Oba moduły siedzą w jednym bloku `index.html` między komentarzami `TESTY` i `/TESTY`, przed głównym skryptem gry. Po testach wystarczy skasować ten blok (haczyki `TH(...)` w grze same staną się puste).

## Panel testowy

- Włączenie: dopisz `?test` do adresu, np. `https://kadece.github.io/samorzad-manager/?test`. Przeglądarka zapamiętuje to, więc potem działa też bez dopisku.
- Wyłączenie: `?test=0`.
- Na ekranie startowym panel jest pod ramkami. W trakcie gry otwiera go przycisk „🔧 Narzędzia testowe” w lewym pasku.
- Skok do tury lub fazy zawsze zaczyna nową grę. Bot (ten sam co w `testy/bot.js`) rozgrywa wcześniejsze tury w ułamku sekundy.
- „Stałe ziarno losowości” sprawia, że ten sam skok daje za każdym razem tę samą grę.

## Zgłoszenia: podłączenie arkusza Google (raz, ok. 10 minut)

1. Utwórz nowy arkusz Google, np. „Samorząd Manager – zgłoszenia”.
2. W arkuszu: **Rozszerzenia → Apps Script**. Skasuj, co tam jest, i wklej całą zawartość pliku `narzedzia/zgloszenia-apps-script.gs`. Zapisz (ikona dyskietki).
3. Na górze wybierz funkcję **ustaw** i kliknij **Uruchom**. Google poprosi o uprawnienia: wybierz swoje konto, potem „Zaawansowane → Przejdź do projektu (niebezpieczne)” i „Zezwól”. To normalne dla własnych skryptów. Arkusz dostanie zakładkę „Zgłoszenia” z nagłówkami i listą statusów.
4. **Wdróż → Nowe wdrożenie**. Typ (ikona koła zębatego): **Aplikacja internetowa**. Wykonaj jako: **Ja**. Kto ma dostęp: **Każdy**. Kliknij **Wdróż** i skopiuj **adres URL aplikacji internetowej** (kończy się na `/exec`).
5. Wklej ten adres do `ZGL_URL` w bloku TESTY w `index.html` (albo przekaż go Claude'owi). Żeby wypróbować przed zmianą kodu: w panelu testowym jest pole „Adres arkusza zgłoszeń”.

Przy każdej zmianie skryptu: **Wdróż → Zarządzaj wdrożeniami → ołówek → Wersja: nowa → Wdróż**. Adres zostaje ten sam.

## Prywatność i dostęp (świadomie bez „firewalli”)

- **Bez limitów zapytań i bez autoryzacji** — baza graczy jest mała, więc nie ma sensu stawiać barier. Stan gry pobiera się po samym kodzie zgłoszenia (`akcja=stan&kod=WRZ-XXXX`).
- **Checkbox „Dołącz stan gry” jest domyślnie odznaczony** — stan wysyłany tylko za świadomą zgodą testera, a w formularzu jest krótka informacja, co jest wysyłane (opis, opcjonalny podpis, kontekst techniczny: przeglądarka/system, rozmiar ekranu, tura, widok, wersja).
- Identyfikator testera i kody zgłoszeń lecą w query stringu GET (zakładka „Moje zgłoszenia”), więc trafiają do logów Google — to celowe, żeby tester widział odpowiedzi na różnych urządzeniach.
- Arkusz „Stany” ma kolumny **Kod, Tester, stan** — kolumna Tester jest informacyjna dla autora; przy odczycie stanu skrypt pomija ją (`slice(2)`). Stany zapisane przed dodaniem tej kolumny mają inny układ i nie odczytają się poprawnie — w razie potrzeby odczytaj je ręcznie z arkusza.
- Po wdrożeniu nowej wersji skryptu **zaktualizuj `ZGL_URL` w grze tylko jeśli zmienił się adres** (przy edycji istniejącego wdrożenia adres zostaje ten sam).

## Praca ze zgłoszeniami

- Nowe zgłoszenie trafia do arkusza ze statusem **Do zrobienia**.
- Zmieniasz kolumnę **Status** (lista: Do zrobienia, W trakcie, Zrobione, Odrzucone) i wpisujesz **Odpowiedź / uzasadnienie**.
- Przy **Zrobione** i **Odrzucone** uzasadnienie jest wymagane: bez niego arkusz cofnie status i pokaże komunikat. Najpierw wpisz uzasadnienie, potem zmień status.
- Kolumna **Zmieniono** uzupełnia się sama. Na jej podstawie tester widzi w grze „nowa odpowiedź”.
- Tester nie musi się logować. Gra zapamiętuje w przeglądarce jego identyfikator i kody zgłoszeń. Na innym urządzeniu wpisuje kod (np. `WRZ-7K3Q`) w zakładce „Moje zgłoszenia”.
- Jeśli zgłoszenie ma dołączony stan gry, w panelu testowym wpisz jego kod i kliknij „Wczytaj stan”, żeby zobaczyć dokładnie to, co tester.
