# Dziennik zmian

## 1.2 „Polityka to sztuka niewiedzy” (wersja testowa)

Zakres: moduł 2 specyfikacji Samorząd Manager 2.0 (poziomy trudności i informacja niepełna), punkty 1–21.

### Wybór poziomu trudności
- Po „Rozpocznij grę” pojawia się formularz w stylu BIP „Wybór trybu sprawowania funkcji publicznej” z trzema kartami: SAMORZĄDOWIEC (łatwy), STARY WYJADACZ (normalny, rekomendowany i zaznaczony domyślnie), POLSKA POWIATOWA (trudny). Przyciski „Obejmuję funkcję” i „Wróć do strony głównej”, zachowana opcja „Pomiń samouczek”.
- Poziom jest stały do końca kadencji i zapisuje się razem z grą. Jego nazwa jest w nagłówku gry, na ekranie wprowadzenia i w podsumowaniu.

### Co widać na którym poziomie
- **Samorządowiec**: liczby jak dotąd (skutki decyzji, lojalność, relacje, szanse w procentach, Teczka).
- **Stary wyjadacz**: opisowe skutki decyzji pisane ręcznie dla każdej opcji, progi lojalności (7 progów z trendem), progi relacji (9 progów), opisowe szanse, przybliżona Teczka, kierunek zmian poparcia zamiast liczb. Pieniądze, kapitał polityczny i PA zawsze dokładnie.
- **Polska powiatowa**: zamiast nazw progów obserwacje („Ostatnio częściej rozmawia z…”, co najmniej 4 warianty na próg, zależne od płci i roli, stałe w obrębie półrocza), relacje opisane sytuacją, cechy w skali (●●○○○), skutki decyzji jako narracja bez liczb poparcia, sondaże z mniejszą liczbą ocen i komentarzem członka klubu.
- Mechanika poziomów łatwego i normalnego jest identyczna. Różni się wyłącznie sposób prezentacji. Teksty wariantowe nie zużywają generatora losowego.

### „Co mówią nasi ludzie?”
- Przy decyzjach (normalny i trudny) można zapytać członków klubu o zdanie. Opinia zależy od kompetencji, charyzmy, komisji związanej ze sprawą, dzielnicy, roli i dostępności. Im lepszy doradca, tym trafniejsza i głębsza opinia. Gdy nikt się nie zna: „Nikt z naszych ludzi nie zna wystarczająco dobrze tej sprawy.”

### Sondaże
- Każdy sondaż ma datę, pracownię, metodę, próbę i ocenę jakości. Historia wyników tej samej pracowni z kolejnych półroczy.
- Kilka sondaży z tego samego półrocza pokazuje zakres wyników i nazwy pracowni z komunikatem o różnicach metodologii.
- Na trudnym błąd sondaży ×1,25 (poza własnym badaniem klubu) i komentarz kompetentnego członka klubu.

### Informacja zwrotna po decyzji
- Po każdej decyzji ramka „Co się stało” wyliczona z rzeczywistych zmian stanu gry: na łatwym liczby, na normalnym opis, na trudnym narracja. Koszty w pieniądzach, kapitale i PA zawsze dokładnie. Gra nie zdradza skutków odroczonych.

### Odroczone konsekwencje
- Wspólna kolejka skutków (identyfikator, decyzja źródłowa, tura utworzenia, tura aktywacji, efekt, komunikat, informacja o rozliczeniu). Każdy skutek rozlicza się dokładnie raz, także po odświeżeniu strony. Dotychczasowe skutki odroczone przeniesiono do kolejki, a kilka decyzji (przysługa dla dewelopera w Lipkach, synekury, przysługa dla koalicjanta) rozkłada teraz skutki w czasie. To przygotowanie pod łańcuchy wydarzeń z 1.5.

### Tryb trudny: modyfikatory
- Negatywne wydarzenia ×1,15, pozytywne ×0,90, błąd sondaży ×1,25, negocjacje ×0,90, ujawnienie afery ×1,15, niespełnione oczekiwania ×1,15, aktywność rywali ×1,15. Budżet, PA i energia bez zmian. Szanse przycinane do 0–100%, a pewne i niemożliwe zostają pewne i niemożliwe. Każdy modyfikator działa w jednym miejscu (bez podwójnego naliczania).

### „Teraz już można powiedzieć”
- Na ekranie końcowym odtajniony dokument z czerwoną pieczęcią „ODTAJNIONO”: najmniej lojalny radny, kto był najbliżej odejścia, najlepsza i najdroższa decyzja dla poparcia, najdokładniejsza pracownia, prawdziwe poparcie w każdym półroczu, jak blisko było do afery, najbardziej przychylne ugrupowanie, dzielnica, która najbardziej zmieniła zdanie. Wyłącznie z danych zapisanych w trakcie gry; brakujące fakty są pomijane.

### Zapisy
- Zapis w wersji 5. Stare zapisy (v3, v4) wczytują się jako „Samorządowiec”, z pustą historią (gra nie dorabia przeszłości). Odświeżenie strony nie zmienia poziomu, opinii doradców, sondaży, aktywnego wydarzenia ani nie rozlicza decyzji drugi raz.

### Jak konfigurować poziomy trudności
Wszystko jest w jednym miejscu w `index.html`, w obiekcie `DIFF` (wyszukaj `const DIFF={`):
- `n`, `lv`, `q`, `feat`, `who`, `rec`: nazwa, podpis, cytat, lista cech i opis na karcie wyboru; `rec:1` oznacza poziom rekomendowany.
- `show`: sposób prezentacji poszczególnych informacji: `fx` (skutki decyzji: `num`/`desc`/`narr`), `loy` (lojalność: `num`/`band`/`obs`), `loyClub`, `rel` (relacje), `trait` (cechy: `num`/`band`), `chance` (szanse), `tz` (Teczka), `sup` (zmiany poparcia: `num`/`dir`/`none`), `poll` (`full`/`limited`), `future` (zapowiedź skutków odroczonych), `img` (wizerunek).
- `mod`: mnożniki mechaniki (`negEv`, `posEv`, `pollErr`, `nego`, `scandal`, `unmet`, `rival`); 1 = bez zmian. Stosuje je funkcja `pMod` (szanse, z przycięciem) i `evMul` (wagi losowania wydarzeń).
- Listy wydarzeń, których dotyczą modyfikatory: `EV_NEG`, `EV_POS`, `EV_SCANDAL`.
- Progi i teksty: `LOYB`/`LOYO` (lojalność), `RELB`/`RELO` (relacje), `PRB` (szanse), `TZB` (Teczka), `POLLQ` (pracownie sondażowe).
- Ręcznie pisane opisy skutków decyzji: `ED` (wydarzenia, klucz `id|tytuł opcji`, wersja normalna i trudna), `ED_KOM`, `CED` (kampania).

### Pliki
- Zmienione: `index.html`, `CHANGELOG.md`, `testy/bot.js` (zmienne `DIFF` i `KEEP`).
- Nowe: `testy/test-1.2.js` (testy jednostkowe i funkcjonalne), `testy/regresja-latwy-normalny.js`, `testy/przegladarka-1.2.js` (Playwright), `testy/wyniki-balansu-1.2.txt`.

### Testy
- `node testy/test-1.2.js`: 160 zaliczonych, 0 niezaliczonych (progi, obserwacje, trendy, relacje, szanse, modyfikatory, błąd sondaży, doradcy, informacja zwrotna, kolejka skutków, zapis i migracja, odświeżenie, podsumowanie, niezmienność widoków w obrębie progu, pokrycie opisów `ED`).
- `node testy/regresja-latwy-normalny.js ../index.html 48`: 48 z 48 gier z tym samym ziarnem kończy się identycznym stanem na łatwym i normalnym.
- `node testy/przegladarka-1.2.js` (serwer na porcie 8765): 65 z 65: ekran wyboru, start z samouczkiem i bez, odświeżenie, migracja starego zapisu, pełna kadencja do ekranu końcowego na normalnym i trudnym, telefon (iPhone 13) bez przewijania w bok, brak błędów JS.
- Symulacje botów (60 gier na strategię na każdym poziomie): `testy/wyniki-balansu-1.2.txt`.

### Znane ograniczenia
- Opinie doradców opierają się na ręcznych opisach opcji i ich podpowiedziach, nie na symulacji przyszłości; czasem będą ogólnikowe.
- Starsze wpisy w dzienniku są na normalnym i trudnym przepuszczane przez filtr usuwający liczby; teksty pisane przed 1.2 mogą brzmieć sztywniej.
- Ekrany testowano automatycznie i na zrzutach (komputer, iPhone 13). Nie było testów na prawdziwym telefonie ani ręcznej rozgrywki człowieka.

### Do dalszego balansu
- Trudny poziom: boty wygrywają rzadziej (np. strategia „dobry” 55% → 40%, „kasa i kampania” 30% → 20%), ale przewrót w radzie dla bota „dobry” spadł z 28% do 0% (szansa ×0,9 spada poniżej progu bota). Do sprawdzenia, czy to nie za mocne.
- Strategia „media” na trudnym wygrywa częściej niż na łatwym (27% vs 15%), prawdopodobnie przez zmieniony układ wydarzeń; do obserwacji.
- Wartości modyfikatorów są startowe (jak w specyfikacji) i wymagają testów z ludźmi.

## 1.1 „Porządki w urzędzie” (wersja testowa)

Zakres: moduł 1 (poprawki błędów i UX) i moduł 6 (finanse i planowanie) specyfikacji Samorząd Manager 2.0.

### Mieszkańcy czekają na spotkanie
- „Zobacz” przy wezwaniu mieszkańców otwiera Akcje w terenie od razu w tej dzielnicy, której dotyczy wezwanie, i podstawia polecaną osobę.
- Polecana osoba: radny z wymaganej komisji, który ma jeszcze siły, potem charyzma, prestiż i pochodzenie z dzielnicy.
- Karta wezwania ma przycisk szybkiej akcji („Wyślij: … · 1 PA”) i listę do ręcznej zmiany osoby. Spotkanie odbywa się dopiero po kliknięciu.
- Gdy nikt z komisji nie ma sił albo nie macie nikogo w komisji, karta to mówi.
- Akcje, które odpowiadają na wezwanie, są obwiedzione na zielono. Jeśli wybrana jest inna dzielnica, gra proponuje przełączenie.

### Pulpit
- Nowa sekcja „Sprawy wymagające uwagi”: kompaktowe karty (tytuł, dzielnica, termin, komisja, polecani, ryzyko, koszt, przyciski, rozwijane szczegóły), w trzech zwijanych grupach: Pilne, Ważne, Okazje i przypomnienia. Stan zwinięcia zapamiętuje się w zapisie.
- Zbiera: decyzje w skrzynce, wezwanie mieszkańców, osoby zagrożone odejściem, zbliżające się terminy oczekiwań, obietnice stanowisk, kryzys koalicyjny i chłodne relacje z koalicjantem, wolne stanowiska i inwestycje w toku, problemy z płynnością i stojące projekty, sesję budżetową, prekampanię, okazje wygasające z końcem półrocza (akcje w terenie, synekury, interpelacje, niewykorzystane PA).
- Na pulpicie długie banery zastąpiła ta sekcja; na pozostałych zakładkach banery są jednolinijkowe.
- Dziennik pokazuje 6 ostatnich wpisów, starsze po rozwinięciu.

### Drobne poprawki
- Koniec z „+-0 tys. zł”: jedno formatowanie kwot i liczb ze znakiem (typograficzny minus, zero bez znaku).
- Odmiana „mandat / mandaty / mandatów” i podobnych w wielu miejscach.
- Odstęp między autorem a treścią komentarza w wierzbinbooku.
- Objaśnienia skrótów (K, Ch, A, D, ★, PA, ●, kap., Teczka, kasa klubu, fundusz miasta): podpowiedzi po najechaniu i rozwijana lista na pulpicie i w Kadrze.
- Punkty akcji w nagłówku także liczbą, np. 4/6.
- Nieaktywny przycisk po kliknięciu (także na telefonie) pokazuje powód, np. „Za mało kapitału politycznego: macie 12, potrzeba 20”.
- Ochrona przed przypadkowym podwójnym kliknięciem.
- Poprawione podwójne cudzysłowy w nazwach projektów („Gazeta „Głos Wierzbina””).

### Finanse (nowa zakładka)
- Cztery osobne zasoby: kasa klubu (zł), fundusz miasta (mln zł, tylko u władzy), kapitał polityczny, punkty akcji.
- Historia finansów klubu po półroczach: saldo na start i na koniec, wpływy i wydatki według kategorii (akcje w terenie, wydarzenia, projekty i dotacje, darczyńcy, składki, kampania, pożyczki).
- Aktywne zobowiązania i prognoza do końca planu, płynność na koniec półrocza i ryzyko utraty płynności (niskie / umiarkowane / wysokie / bardzo wysokie).
- Opisy kosztów mówią, skąd idą pieniądze: „z kasy klubu” albo „z funduszu miasta”.

### Plan na dwa lata
- Prognoza finansowa liczona na żywo przy każdej zmianie wyboru: kasa dziś, koszt startu, koszt każdego półrocza, łączny koszt, wpływy gwarantowane i przewidywane, saldo po każdym półroczu i na koniec, ryzyko utraty płynności. Kolumna „Łącznie przez 2 lata”. Przed kampanią przypomnienie o jej kosztach.

### Gdy brakuje pieniędzy (stopniowo)
- Ostrzeżenie o płynności na pulpicie.
- Projekt bez pieniędzy stoi: koordynator traci cierpliwość, klub wiarygodność.
- Po dwóch półroczach postoju wydarzenie „W kasie klubu pustki”: darczyńcy (Teczka), zawieszenie projektu, rezygnacja z projektu albo pożyczka od członków. Skarbnik dostaje burę.
- Zawieszanie, wznawianie i rezygnacja z projektów w zakładce Finanse.
- Pożyczka od członków (bez PA, gdy w kasie jest mniej niż 30 tys. zł), spłacana po roku; brak pieniędzy na spłatę nie blokuje gry.

### Technicznie
- Numer wersji gry (1.1) na ekranie startowym.
- Zapis w wersji 4; zapisy z wersji 1.0 (v3) wczytują się i dostają brakujące pola.
- Wszystkie liczby nowych mechanik w jednym obiekcie `BAL` w index.html.
- Balans dotychczasowych mechanik bez zmian (boty z testy/bot.js dają wyniki w granicach szumu).
