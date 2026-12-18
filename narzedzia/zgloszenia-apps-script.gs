/**
 * Samorząd Manager: zgłoszenia uwag testerów (moduł tymczasowy).
 * Skrypt Google Apps Script podpięty do arkusza Google. Instrukcja: narzedzia/ZGLOSZENIA.md
 *
 * Arkusz „Zgłoszenia”: jeden wiersz = jedno zgłoszenie. Zmieniasz kolumnę Status (lista rozwijana)
 * i wpisujesz Odpowiedź. Przy „Zrobione” i „Odrzucone” odpowiedź (uzasadnienie) jest wymagana.
 * Arkusz „Stany” (ukryty): zapis gry dołączony do zgłoszenia, do odtworzenia w panelu testowym.
 * Kolumny: Kod, Tester, stan w kawałkach. Stan pobiera tylko tester, który go wysłał (kod + identyfikator).
 *
 * Ochrona: limity zapytań w CacheService (LIMITY poniżej). Uwaga: po zmianie układu „Stany”
 * (dodana kolumna Tester) stany zapisane wcześniej nie są już pobieralne przez „Wczytaj stan”.
 */
const ARK = 'Zgłoszenia', STANY = 'Stany';
const KOL = ['Nr', 'Kod', 'Data', 'Typ', 'Opis', 'Podpis', 'Tester', 'Kontekst', 'Status', 'Odpowiedź / uzasadnienie', 'Zmieniono'];
const C = { nr: 1, kod: 2, data: 3, typ: 4, opis: 5, podpis: 6, tester: 7, kontekst: 8, status: 9, odp: 10, zm: 11 };
const STATUSY = ['Do zrobienia', 'W trakcie', 'Zrobione', 'Odrzucone'];
const ZAMYKAJACE = ['Zrobione', 'Odrzucone'];
const TYPY = ['Błąd', 'Balans', 'Tekst / literówka', 'Grafika', 'Pomysł'];

/** Uruchom raz ręcznie (Uruchom → ustaw), żeby przygotować arkusz. */
function ustaw() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(ARK) || ss.insertSheet(ARK, 0);
  sh.getRange(1, 1, 1, KOL.length).setValues([KOL]).setFontWeight('bold').setBackground('#2e3a40').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  const n = sh.getMaxRows() - 1;
  sh.getRange(2, C.status, n, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSY, true).setAllowInvalid(false).build());
  const kolory = { 'Do zrobienia': '#e9edf5', 'W trakcie': '#bfe6d4', 'Zrobione': '#b7e1c4', 'Odrzucone': '#e5e1da' };
  const zakres = sh.getRange(2, 1, n, KOL.length);
  sh.setConditionalFormatRules(STATUSY.map(s => SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$I2="' + s + '"').setBackground(kolory[s]).setRanges([zakres]).build()));
  [60, 90, 130, 110, 420, 110, 120, 300, 120, 360, 130].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange(2, C.opis, n, 1).setWrap(true);
  sh.getRange(2, C.odp, n, 1).setWrap(true);
  sh.getRange(2, C.data, n, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  sh.getRange(2, C.zm, n, 1).setNumberFormat('dd.MM.yyyy HH:mm');
  const st = ss.getSheetByName(STANY) || ss.insertSheet(STANY);
  st.getRange(1, 1, 1, 3).setValues([['Kod', 'Tester', 'Stan gry (JSON, w kawałkach)']]);
  st.hideSheet();
  const domyslny = ss.getSheetByName('Arkusz1') || ss.getSheetByName('Sheet1');
  if (domyslny && domyslny.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(domyslny);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
// Tekst zaczynający się od =, +, -, @ arkusz potraktowałby jak formułę.
function tekst_(v, max) {
  let s = String(v == null ? '' : v).slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function nowyKod_(sh) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const zajete = new Set(sh.getLastRow() > 1 ? sh.getRange(2, C.kod, sh.getLastRow() - 1, 1).getValues().map(r => r[0]) : []);
  for (;;) {
    let k = 'WRZ-';
    for (let i = 0; i < 4; i++) k += A[Math.floor(Math.random() * A.length)];
    if (!zajete.has(k)) return k;
  }
}

const LIMITY = { naGodzine: 10, naGodzineGet: 60, dziennie: 200 };
/** Prosty limit zapytań w CacheService: okno czasowe liczone od pierwszego zapytania w oknie. */
function limit_(klucz, limit, oknoSek) {
  const cache = CacheService.getScriptCache(), k = 'lim_' + klucz, teraz = Math.floor(Date.now() / 1000);
  let w = null;
  try { w = JSON.parse(cache.get(k) || 'null'); } catch (err) {}
  if (!w || teraz - w.start > oknoSek) w = { start: teraz, n: 0 };
  w.n++;
  cache.put(k, JSON.stringify(w), oknoSek + 60);
  return w.n <= limit;
}

/** Gra wysyła nowe zgłoszenie (POST, treść JSON). */
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, blad: 'zły format' }); }
  if (d.akcja !== 'dodaj') return json_({ ok: false, blad: 'nieznana akcja' });
  const opis = String(d.opis || '').trim();
  if (opis.length < 5) return json_({ ok: false, blad: 'pusty opis' });
  const tester = String(d.tester || '').slice(0, 40);
  if (!tester) return json_({ ok: false, blad: 'brak identyfikatora testera' });
  if (!limit_('post_' + tester, LIMITY.naGodzine, 3600)) return json_({ ok: false, blad: 'limit zgłoszeń na godzinę wyczerpany — spróbuj za chwilę' });
  if (!limit_('post_all', LIMITY.dziennie, 86400)) return json_({ ok: false, blad: 'dzienny limit zgłoszeń wyczerpany' });
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(ARK);
    const nr = sh.getLastRow(); // wiersz 1 to nagłówek
    const kod = nowyKod_(sh), teraz = new Date();
    sh.appendRow([nr, kod, teraz, TYPY.includes(d.typ) ? d.typ : 'Błąd', tekst_(opis, 4000), tekst_(d.podpis, 60),
      tekst_(d.tester, 40), tekst_(d.kontekst, 500), 'Do zrobienia', '', teraz]);
    if (d.stan) {
      const s = String(d.stan).slice(0, 2000000), kaw = [];
      for (let i = 0; i < s.length; i += 45000) kaw.push(s.slice(i, i + 45000));
      ss.getSheetByName(STANY).appendRow([kod, tester].concat(kaw));
    }
    return json_({ ok: true, nr: nr, kod: kod });
  } finally {
    lock.releaseLock();
  }
}

/** Gra pyta o zgłoszenia testera (akcja=lista) albo o stan gry ze zgłoszenia (akcja=stan). */
function doGet(e) {
  const p = e.parameter || {}, ss = SpreadsheetApp.getActive();
  if (!limit_('get_' + String(p.tester || p.kod || 'anon').slice(0, 40), LIMITY.naGodzineGet, 3600)) return json_({ ok: false, blad: 'limit zapytań wyczerpany — spróbuj za chwilę' });
  if (p.akcja === 'lista') {
    const sh = ss.getSheetByName(ARK), n = sh.getLastRow() - 1;
    const kody = String(p.kody || '').split(',').filter(Boolean), t = String(p.tester || '');
    if (n < 1 || (!t && !kody.length)) return json_({ ok: true, lista: [] });
    const lista = sh.getRange(2, 1, n, KOL.length).getValues()
      .filter(r => (t && r[C.tester - 1] === t) || kody.includes(r[C.kod - 1]))
      .map(r => ({
        nr: r[C.nr - 1], kod: r[C.kod - 1], data: r[C.data - 1] instanceof Date ? r[C.data - 1].getTime() : r[C.data - 1],
        typ: r[C.typ - 1], opis: String(r[C.opis - 1]).replace(/^'/, ''), status: r[C.status - 1] || 'Do zrobienia',
        odp: r[C.odp - 1], zm: r[C.zm - 1] instanceof Date ? r[C.zm - 1].getTime() : 0
      }));
    return json_({ ok: true, lista: lista });
  }
  if (p.akcja === 'stan') {
    const st = ss.getSheetByName(STANY), n = st.getLastRow() - 1, kod = String(p.kod || '').toUpperCase(), t = String(p.tester || '').slice(0, 40);
    if (n < 1) return json_({ ok: false, blad: 'brak zapisanych stanów' });
    if (!t) return json_({ ok: false, blad: 'brak identyfikatora testera' });
    const w = st.getRange(2, 1, n, st.getLastColumn()).getValues().find(r => r[0] === kod && String(r[1]) === t);
    if (!w) return json_({ ok: false, blad: 'to zgłoszenie nie ma dołączonego stanu gry albo kod nie należy do tego testera' });
    return json_({ ok: true, stan: w.slice(2).join('') });
  }
  return json_({ ok: true, info: 'Samorząd Manager: zgłoszenia działają.' });
}

/** Automatycznie przy każdej edycji: wymaga uzasadnienia przy zamknięciu i zapisuje czas zmiany. */
function onEdit(e) {
  const r = e.range, sh = r.getSheet();
  if (sh.getName() !== ARK || r.getRow() < 2) return;
  const c1 = r.getColumn(), c2 = c1 + r.getNumColumns() - 1;
  if (c2 < C.status || c1 > C.odp) return;
  for (let w = r.getRow(); w < r.getRow() + r.getNumRows(); w++) {
    const status = sh.getRange(w, C.status).getValue(), odp = String(sh.getRange(w, C.odp).getValue()).trim();
    if (ZAMYKAJACE.includes(status) && !odp) {
      if (r.getNumRows() === 1 && c1 === C.status && c2 === C.status) sh.getRange(w, C.status).setValue(e.oldValue || 'W trakcie');
      else sh.getRange(w, C.status).setValue('W trakcie');
      e.source.toast('Przy statusie „' + status + '” najpierw wpisz uzasadnienie w kolumnie „Odpowiedź / uzasadnienie”, potem zmień status.', 'Brak uzasadnienia', 8);
      continue;
    }
    sh.getRange(w, C.zm).setValue(new Date());
  }
}
