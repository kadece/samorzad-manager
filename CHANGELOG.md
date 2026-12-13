# Dziennik zmian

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
