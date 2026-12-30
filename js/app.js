(() => {
const $ = s => document.querySelector(s), P = POSTEP;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wzor = (s, blok) => katex.renderToString(s, { displayMode: !!blok, throwOnError: false });
// Tekst z danych: $...$ w linii, $$...$$ w bloku
const tekst = s => s.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map(c =>
  c.startsWith('$$') ? c.slice(2, -2).split(/\\qquad|,\\quad/).map(w => `<div class="blok">${wzor(w, true)}</div>`).join('') : c.startsWith('$') ? wzor(c.slice(1, -1)) : esc(c)).join('');
const losuj = t => { t = [...t]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
const odmien = (n, a, b, c) => n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? b : c;
const proc = x => Math.round(x * 100) + '%';
const liczba = x => String(Math.round(x * 100) / 100).replace('.', ',');

/* ---------- wygląd ---------- */
const BARWY = { an: ['#2a62d9', '#1c469f'], alg: ['#7a42cf', '#582c9b'], prog: ['#0b7f59', '#075a3f'], tel: ['#c4570c', '#8f3e07'], ti: ['#c42f6b', '#8f1f4c'], mier: ['#0b7c96', '#07586b'] };
const barwa = id => `--c:${BARWY[id][0]};--c2:${BARWY[id][1]}`;
const ZNAK = { an: '∫', alg: '[ ]', prog: '{ }', tel: '((·))', ti: '&lt;/&gt;', mier: 'Ω' };
const IK = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), IKONA = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const IKONY = {
  dom: IK('M4 11l8-7 8 7v9h-5v-6H9v6H4z'), powt: IK('M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5'),
  proba: IK('M7 3h10v18H7zM10 8h4M10 12h4M10 16h2'), profil: IK('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-5 4-6 8-6s7 1 8 6'),
  karty: IK('M4 8h12v12H4zM8 8V4h12v12h-4'), lupa: IK('M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20 20'), cel: IK('M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'), blysk: IK('M13 3L5 14h6l-1 7 8-11h-6z'),
  ksiazka: IK('M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13'), ptaszek: IK('M5 13l4 4L19 7'), gwiazda: IK('M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z'),
  puchar: IK('M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1 5 4 5M16 6h4c0 3-1 5-4 5M12 14v4M8 20h8'), start: IK('M8 5l11 7-11 7z'), rozwin: IK('M7 10l5 5 5-5'), x: IK('M6 6l12 12M18 6L6 18'), ogien: IK('M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z'), wstecz: IK('M15 5l-7 7 7 7'), zarowka: IK('M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v1h6v-1a6 6 0 0 0-3-11z')
};

/* ---------- dane ---------- */
const przedmiot = id => BAZA.przedmioty.find(p => p.id === id);
const zadaniaDzialu = id => (BAZA.dzialy[id] || { zadania: [] }).zadania;
const zadaniaPrzedmiotu = p => p.dzialy.flatMap(([id]) => zadaniaDzialu(id));
const INDEKS = {};
BAZA.przedmioty.forEach(p => p.dzialy.forEach(([id, nazwa]) => zadaniaDzialu(id).forEach((z, i, t) => { INDEKS[z.id] = { z, p, dzial: id, nazwa, nr: i + 1, z_ilu: t.length }; })));
const rodzaj = z => z.opcje ? 'abcd' : z.rozwKod ? 'kod' : 'wynik';
// Dział dzieli się na krótkie lekcje podobnej długości.
const lekcje = d => { const z = zadaniaDzialu(d), na = z.some(q => q.rozwKod) ? 2 : z.every(q => q.opcje) ? 4 : 3, ile = Math.ceil(z.length / na);
  return Array.from({ length: ile }, (_, k) => z.slice(Math.round(k * z.length / ile), Math.round((k + 1) * z.length / ile))); };
const ocena = z => (P.stan.zadania[z.id] || {}).ocena;
const zrobiona = l => l.every(z => ocena(z) === 'umiem' || ocena(z) === 'prawie');
const WAGA = { umiem: 1, prawie: 0.5, nie: 0 };
const poziom = t => t.length ? t.reduce((s, z) => s + (WAGA[ocena(z)] || 0), 0) / t.length : 0;
const gotowosc = p => p.dzialy.reduce((s, [id]) => s + poziom(zadaniaDzialu(id)), 0) / p.dzialy.length;
const termin = p => P.stan.terminy[p.id] || p.termin;
const dniDo = t => Math.round((new Date(t.slice(0, 10) + 'T12:00') - new Date(P.dzien() + 'T12:00')) / 864e5);
const dataPl = t => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
const ileDni = p => { const t = termin(p); if (!t) return 'termin nieznany'; const d = dniDo(t); return d < 0 ? 'po terminie' : d === 0 ? 'dzisiaj' : d === 1 ? 'jutro' : `za ${d} dni`; };
const poTerminie = () => [...BAZA.przedmioty].sort((a, b) => { const k = p => { const t = termin(p); return !t ? '8' : dniDo(t) < 0 ? '9' + t : t; }; return k(a).localeCompare(k(b)); });
// Pierwsza niezrobiona lekcja przedmiotu
function nastepna(p) { for (const [d, nazwa] of p.dzialy) { const l = lekcje(d), k = l.findIndex(x => !zrobiona(x)); if (k >= 0) return { p, d, nazwa, k, ile: l.length }; } return null; }

// Plan dnia: reszta przedmiotu podzielona przez dni do terminu minus 5 dni zapasu na powtórki. Matematyka pierwsza.
const KOLEJ = ['an', 'alg', 'prog', 'tel', 'ti', 'mier'];
const doPowtorki = () => Object.values(INDEKS).filter(w => P.doPowtorki(w.z.id) && P.stan.zadania[w.z.id].data !== P.dzien()).map(w => w.z);
function plan() {
  const dzis = P.dzien(), norma = {}; let zostalo = 0;
  KOLEJ.forEach(id => { const p = przedmiot(id), dni = dniDo(termin(p) || p.planDo); if (dni < 0) return;
    const moje = zadaniaPrzedmiotu(p), wolne = moje.filter(z => !ocena(z)).length, dzisiaj = moje.filter(z => (P.stan.zadania[z.id] || {}).od === dzis).length;
    const n = Math.min(wolne, Math.max(0, Math.ceil((wolne + dzisiaj) / Math.max(1, dni - 5)) - dzisiaj)); if (n) norma[id] = n; zostalo += n; });
  const powt = doPowtorki().length, zrobione = Object.values(P.stan.zadania).filter(z => z.data === dzis).length;
  return { norma, powt, zrobione, cel: zrobione + zostalo + powt };
}
function seria() { let n = 0; const d = new Date(); d.setHours(12, 0, 0, 0); if (!P.stan.dni[P.dzien(d)]) d.setDate(d.getDate() - 1); while (P.stan.dni[P.dzien(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
const pasek = (x, opis) => `<div class="pasek" role="img" aria-label="${esc(opis)}: ${proc(x)}"><i style="width:${proc(x)}"></i></div>`;
const tytulZadania = z => z.nazwa ? esc(z.nazwa) : z.wzor && !z.opisowe ? wzor(z.wzor) : tekst(z.polecenie);

// Słabe punkty: najpierw zadania nieumiane, potem zrobione z pomocą
const slabe = id => Object.values(INDEKS).filter(w => (!id || w.p.id === id) && ['nie', 'prawie'].includes(ocena(w.z))).map(w => w.z);
const najslabsze = id => losuj(slabe(id)).sort((a, b) => WAGA[ocena(a)] - WAGA[ocena(b)]).slice(0, 8);
// Szybka piątka: po jednym zadaniu bez pisania kodu z pięciu losowych przedmiotów
const piatka = () => losuj(BAZA.przedmioty).map(p => losuj(zadaniaPrzedmiotu(p).filter(z => rodzaj(z) !== 'kod'))[0]).filter(Boolean).slice(0, 5);
// Fiszki: numer karty w dziale jest częścią id, więc nowe karty dopisuje się na końcu listy
const KARTY = BAZA.przedmioty.flatMap(p => p.dzialy.flatMap(([d, nazwa]) => (BAZA.lekcje[d] || { f: [] }).f.map(([q, a], i) => ({ id: `${d}.${i + 1}`, d, p, nazwa, q, a }))));
const kartaCzeka = k => { const f = P.stan.fiszki[k.id]; return !!f && f.nast <= P.dzien(); }, kartaNowa = k => !P.stan.fiszki[k.id];
const talia = t => [...losuj(t.filter(kartaCzeka)), ...t.filter(kartaNowa)].slice(0, 15); // zaległe najpierw, potem nowe w kolejności działów

// Szacunek wyniku: umiejętność w każdym typie z egzaminu, a gdy są próby, głównie średnia z trzech ostatnich
const TYPY = { 'potega-C': 'Potęga liczby zespolonej', 'pierwiastki-C': 'Pierwiastki zespolone', 'rownanie-C': 'Równanie zespolone', wielomian: 'Wielomiany', ulamki: 'Ułamki proste', macierzowe: 'Równanie macierzowe', wyznacznik: 'Wyznaczniki', uklad: 'Układ równań', parametr: 'Układ lub rząd z parametrem', wlasne: 'Wartości i wektory własne', slad: 'Ślad potęgi macierzy', sferyczne: 'Współrzędne sferyczne', wektorowy: 'Iloczyn wektorowy', czworoscian: 'Objętość czworościanu', kat: 'Kąt między płaszczyznami', 'punkt-prosta': 'Odległość punktu od prostej', skosne: 'Proste skośne', 'pole-trojkata': 'Pole trójkąta', rzut: 'Rzut punktu', prostopadle: 'Proste prostopadłe',
  pochodna: 'Pochodna złożenia', 'calka-czesci': 'Całka przez części', hospital: 'De l’Hospital', 'ciag-e': 'Granica ciągu typu e', 'dlugosc-krzywej': 'Długość krzywej', pole: 'Pole między krzywymi', mieszana: 'Pochodna mieszana', 'ekstrema-2zm': 'Ekstrema dwóch zmiennych', 'monotonicznosc-wypuklosc': 'Rosnąca i wypukła', asymptoty: 'Asymptoty', 'calka-oznaczona': 'Całka oznaczona' };
const grupa = (p, t) => { const z = zadaniaPrzedmiotu(p).filter(q => q.typ === t); return p.egzamin.typy.includes(t) ? z : p.dzialy.some(d => d[0] === t) ? zadaniaDzialu(t) : []; };
const nazwaGrupy = (p, t) => TYPY[t] || (p.dzialy.find(d => d[0] === t) || [t, t])[1];
function szacunek(p) {
  const e = p.egzamin, lista = e.uklad ? e.uklad.map(([d, n, pkt]) => [d, n * pkt]) : (e.typy.length ? e.typy : p.dzialy.map(d => d[0])).map(t => [t, 1]), waga = lista.reduce((s, x) => s + x[1], 0);
  const grupy = lista.map(([t, w]) => { const z = grupa(p, t), r = z.filter(ocena); return { t, w: w / waga, ruszone: r.length, u: r.reduce((s, q) => s + WAGA[ocena(q)], 0) / Math.max(Math.min(3, z.length), r.length, 1) }; });
  const zadania = grupy.reduce((s, g) => s + g.w * g.u, 0), pr = P.stan.proby.filter(x => x.przedmiot === p.id && x.max > 0).slice(-3), proby = pr.length ? pr.reduce((s, x) => s + x.pkt / x.max, 0) / pr.length : null;
  return { u: proby === null ? zadania : 0.7 * proby + 0.3 * zadania, zadania, proby, ile: pr.length, grupy: grupy.sort((a, b) => b.w * (1 - b.u) - a.w * (1 - a.u)) };
}
const werdykt = s => !s.ile ? 'Zrób próbę, żeby to sprawdzić' : s.ile >= 2 && s.proby >= 0.9 && s.u >= 0.85 ? 'Gotowy na najwyższą ocenę' : s.u >= 0.7 ? 'Zdasz, ale jest co poprawiać' : s.u >= 0.5 ? 'Blisko progu, ćwicz dalej' : 'Jeszcze nie jesteś gotowy';
const prosto = s => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const SPIS = Object.values(INDEKS).map(w => ({ w, t: prosto([w.nazwa, w.p.nazwa, w.z.nazwa || '', w.z.polecenie, w.z.wzor || ''].join(' ')) }));
function szukaj(q) {
  const s = prosto(q).split(/\s+/).filter(Boolean); if (!s.length) return '<p class="pusto">Wpisz temat albo fragment treści, np. „hospital”, „palindrom”, „OSI”.</p>';
  const ma = t => s.every(x => t.includes(x)), dz = BAZA.przedmioty.flatMap(p => p.dzialy.map(([id, n]) => ({ p, id, n }))).filter(d => ma(prosto([d.n, d.p.nazwa, ...BAZA.dzialy[d.id].teoria].join(' ')))), zad = SPIS.filter(x => ma(x.t));
  if (!dz.length && !zad.length) return '<p class="pusto">Nic nie znalazłem. Spróbuj krótszego słowa.</p>';
  return (dz.length ? `<h2>Działy</h2><ul class="lista">${dz.slice(0, 8).map(d => `<li><a href="#/dzial/${d.id}"><span class="wz">${esc(d.n)}</span><small>${esc(d.p.skrot)}</small></a></li>`).join('')}</ul>` : '')
    + (zad.length ? `<h2>Zadania: ${zad.length}</h2><ul class="lista">${zad.slice(0, 40).map(({ w }) => `<li><a href="#/zadanie/${w.z.id}"><i class="st ${ocena(w.z) || ''}"></i><span class="wz">${tytulZadania(w.z)}</span><small>${esc(w.p.skrot)}</small></a></li>`).join('')}</ul>${zad.length > 40 ? '<p class="drobne">Pokazuję pierwsze 40. Dopisz słowo, żeby zawęzić.</p>' : ''}` : '');
}
// Ostatnie 5 tygodni nauki, od poniedziałku
function kalendarz() {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 28); const dzis = P.dzien(); let h = '', ile = 0;
  for (let i = 0; i < 35; i++, d.setDate(d.getDate() + 1)) { const k = P.dzien(d), n = P.stan.dni[k] || 0; if (n) ile++;
    h += `<i class="${k > dzis ? 'pozniej' : n >= 100 ? 'n3' : n >= 40 ? 'n2' : n ? 'n1' : ''}${k === dzis ? ' dzis' : ''}" title="${dataPl(k + 'T12:00')}: ${n} pkt"></i>`; }
  return `<div class="kal" role="img" aria-label="Dni z nauką w ostatnich 5 tygodniach: ${ile}">${['pn', 'wt', 'śr', 'cz', 'pt', 'so', 'nd'].map(x => `<small>${x}</small>`).join('')}${h}</div>`;
}
// Skala ocen z zasad egzaminu z analizy i algebry
const stopien = u => u >= 0.9 ? '5,0' : u >= 0.8 ? '4,5' : u >= 0.7 ? '4,0' : u >= 0.6 ? '3,5' : u >= 0.5 ? '3,0' : '2,0';
// Lista do samooceny kodu, dobrana po tym, czego używa rozwiązanie wzorcowe
const kontrola = z => { const k = z.rozwKod, ma = w => w.test(k); return [
  'Nagłówek: ten sam rodzaj parametrów i ten sam zwracany wynik',
  ma(/\btypedef struct/) && 'Struktura ma wszystkie pola, a tablice znaków mają miejsce na znak końca',
  ma(/\bstrcmp\(/) && 'Teksty porównuję funkcją strcmp, a nie ==',
  ma(/\bfopen\(/) && 'Sprawdzam, czy plik się otworzył',
  ma(/"[rwa]b\+?"/) && 'Plik binarny otwieram w trybie z literą b',
  ma(/\bfclose\(/) && 'Zamykam każdy plik, także przed wcześniejszym return',
  ma(/\b(malloc|realloc|calloc)\(/) && 'Sprawdzam, czy przydział pamięci się udał, i podaję rozmiar w bajtach',
  ma(/\bfree\(/) && 'Zwalniam pamięć, której już nie potrzebuję',
  ma(/= '\\0'/) && 'Wynikowy tekst kończy się znakiem \\0',
  ma(/\bfor \(|\bwhile \(/) && 'Pętla nie wychodzi poza tablicę ani tekst',
  z.jezyk !== 'py' && 'Sprawdziłem na kartce przypadek pusty i jednoelementowy'
].filter(Boolean); };
const REPO = 'https://github.com/frani0k/sesja';
const zglos = z => `<p class="zglos"><a href="${REPO}/issues/new?title=${encodeURIComponent('Błąd w zadaniu ' + z.id)}&body=${encodeURIComponent('Zadanie: ' + z.id + ' (' + INDEKS[z.id].nazwa + ')\n\nCo jest źle:\n\nJaki wynik jest poprawny:\n')}" target="_blank" rel="noopener">Zgłoś błąd w tym zadaniu</a></p>`;

/* ---------- ekrany ---------- */
let fraza = ''; // zostaje po powrocie z zadania do wyszukiwarki
const EKRANY = {
  start() {
    const pl = plan(), s = seria(), id = KOLEJ.find(k => pl.norma[k]), n = (id && nastepna(przedmiot(id))) || KOLEJ.map(k => nastepna(przedmiot(k))).find(Boolean);
    return { nav: 'start', html: `
      <div class="gora"><h1>Sesja</h1><span class="licznik seria${P.stan.dni[P.dzien()] ? ' dzis' : ''}" aria-label="Seria: ${s} ${odmien(s, 'dzień', 'dni', 'dni')}">${IKONY.ogien}${s}</span><span class="licznik" aria-label="Punkty: ${P.stan.xp}">${IKONY.gwiazda}${P.stan.xp}</span><a class="lupa" href="#/szukaj" aria-label="Szukaj">${IKONY.lupa}</a></div>
      <section class="plan"><div><strong>Plan na dziś</strong><span>${pl.zrobione} z ${pl.cel} zadań</span></div>${pasek(pl.cel ? pl.zrobione / pl.cel : 1, 'Plan na dziś')}</section>
      ${IOS && !IKONA ? `<section class="przypomnij" id="ios"><span><strong>Dodaj Sesję do ekranu, zanim zaczniesz</strong>W Safari kliknij Udostępnij, potem „Do ekranu początkowego”. Otwieraj ją z ikony: postęp z Safari tam nie przejdzie, a w samym Safari może zniknąć po tygodniu przerwy.</span></section>` : ''}
      ${pl.powt ? `<a class="dalej powt" href="#/powtorka"><small>Najpierw powtórka</small><strong>${pl.powt} ${odmien(pl.powt, 'zadanie czeka', 'zadania czekają', 'zadań czeka')}</strong><span class="guzik">Ucz się</span></a>`
      : n ? `<a class="dalej" style="${barwa(n.p.id)}" href="${n.k || P.stan.lekcje[n.d] ? `#/lekcja/${n.d}/${n.k + 1}` : '#/nauka/' + n.d}"><small>${esc(n.p.nazwa)}</small><strong>${esc(n.nazwa)}</strong><span class="co">${n.k || P.stan.lekcje[n.d] ? `Zestaw ${n.k + 1} z ${n.ile}` : 'Lekcja od zera'}</span><span class="guzik">Ucz się</span></a>` : '<p class="pusto">Wszystkie zestawy zrobione. Zostały powtórki i próby.</p>'}
      <details class="wiecej"><summary>Więcej sposobów nauki</summary><div class="rzad skroty"><a class="guzik jasny" href="#/mix">${IKONY.blysk}Szybka piątka</a><a class="guzik jasny" href="#/slabe">${IKONY.cel}Słabe punkty</a><a class="guzik jasny" href="#/fiszki">${IKONY.karty}Fiszki</a><a class="guzik jasny" href="#/gotowosc">${IKONY.puchar}Czy zdam?</a></div></details>
      <h2>Przedmioty</h2><ul class="przedmioty">${poTerminie().map(p => { const g = gotowosc(p); return `<li><a style="${barwa(p.id)}" href="#/przedmiot/${p.id}"><span class="znak" aria-hidden="true">${ZNAK[p.id]}</span><span class="opis"><strong>${esc(p.nazwa)}</strong><small>${esc(ileDni(p))}</small>${pasek(g, 'Opanowanie')}</span><b>${proc(g)}</b></a></li>`; }).join('')}</ul>` };
  },
  przedmiot(id) {
    const p = przedmiot(id); if (!p) return null; const t = termin(p), akt = nastepna(p), g = gotowosc(p);
    return { nav: 'start', styl: barwa(id), wstecz: '#/', tytul: p.nazwa, html: `
      <section class="naglowek"><div class="duze"><b>${proc(g)}</b><span>opanowania</span></div><div class="duze"><b>${t && dniDo(t) >= 0 ? dniDo(t) : '?'}</b><span>${t ? `${odmien(dniDo(t), 'dzień', 'dni', 'dni')}, ${dataPl(t)}` : 'termin nieznany'}</span></div></section>
      <details class="szczegoly"><summary>Forma i zasady</summary><p>${esc(p.forma)}.</p><p>${t ? `Termin: ${dataPl(t)}, ${p.termin === t ? esc(p.terminOpis) : t.slice(11)}.` : `Termin nieznany (${esc(p.terminOpis)}). Wpiszesz go w Profilu.`}${p.poprawa ? ` II termin: ${esc(p.poprawa)}.` : ''}</p>
        ${p.arkusze ? `<p><a href="${esc(p.arkusze)}" target="_blank" rel="noopener">Prawdziwe arkusze na Drive</a>. Zostaw je na próbę od 25 stycznia.</p>` : ''}</details>
      ${p.uwaga ? `<p class="uwaga">${esc(p.uwaga)}</p>` : ''}
      <div class="rzad skroty"><a class="guzik jasny" href="#/teoria/${id}">${IKONY.ksiazka}Cała teoria</a><a class="guzik jasny" href="#/slabe/${id}">${IKONY.cel}Słabe punkty</a><a class="guzik jasny" href="#/fiszki/${id}">${IKONY.karty}Fiszki</a><a class="guzik jasny" href="#/gotowosc/${id}">${IKONY.puchar}Czy zdam?</a></div>
      ${p.dzialy.map(([d, nazwa], i) => sciezka(d, nazwa, i, akt)).join('')}
      <a class="guzik meta" href="#/proba/${id}">Próbny egzamin</a>`,
      po: () => { const a = $('details.dzial[open]'); if (a && akt.d !== p.dzialy[0][0]) a.scrollIntoView({ block: 'start' });
        setTimeout(() => document.querySelectorAll('details.dzial').forEach(d => d.ontoggle = () => { if (!d.open) return; document.querySelectorAll('details.dzial[open]').forEach(x => { if (x !== d) x.open = false; }); d.scrollIntoView({ block: 'nearest' }); }), 50); } };
  },
  dzial(id) {
    const d = BAZA.dzialy[id]; if (!d) return null; const p = przedmiot(d.przedmiot), nazwa = p.dzialy.find(x => x[0] === id)[1];
    return { nav: 'start', styl: barwa(p.id), wstecz: '#/przedmiot/' + p.id, tytul: nazwa, html: `
      ${d.uwaga ? `<p class="uwaga">${esc(d.uwaga)}</p>` : ''}
      ${BAZA.lekcje[id] ? `<div class="rzad skroty"><a class="guzik jasny" href="#/nauka/${id}">${IKONY.ksiazka}Lekcja od zera</a><a class="guzik jasny" href="#/fiszki/${id}">${IKONY.karty}Fiszki</a></div>` : ''}
      <h2>Teoria</h2>${d.teoria.map(t => `<div class="fiszka tresc">${tekst(t)}</div>`).join('')}
      ${d.metody.map(m => `<h2>${esc(m.nazwa)}</h2><ol class="kroki">${m.kroki.map(k => `<li><div>${tekst(k)}</div></li>`).join('')}</ol>`).join('')}
      ${d.pulapki.length ? `<h2>Pułapki</h2><ul class="pulapki">${d.pulapki.map(k => `<li><div>${tekst(k)}</div></li>`).join('')}</ul>` : ''}
      <h2>Wszystkie zadania</h2><ul class="lista">${d.zadania.map((z, i) => `<li><a href="#/zadanie/${z.id}"><i class="st ${ocena(z) || ''}"></i><span class="wz">${tytulZadania(z)}</span><small>${i + 1}</small></a></li>`).join('')}</ul>
      <p class="drobne">${esc(d.zrodlo)}. Zadania własne.</p>` };
  },
  teoria(id) {
    const p = przedmiot(id); if (!p) return null;
    return { nav: 'start', styl: barwa(id), wstecz: '#/przedmiot/' + id, tytul: 'Teoria: ' + p.skrot, html: `<p class="ekran">Wzory, metody i pułapki ze wszystkich działów. ${window.AndroidSesja ? '' : 'Możesz je wydrukować albo zapisać jako PDF.'}</p>${window.AndroidSesja ? '' : '<button class="guzik jasny szeroki ekran" id="drukuj">Drukuj</button>'}
      ${p.dzialy.map(([d, nazwa]) => { const x = BAZA.dzialy[d]; return `<section class="skrot"><h2><a href="#/dzial/${d}">${esc(nazwa)}</a></h2>${x.teoria.map(t => `<div class="fiszka tresc">${tekst(t)}</div>`).join('')}${x.metody.map(m => `<h3>${esc(m.nazwa)}</h3><ol class="kroki">${m.kroki.map(k => `<li><div>${tekst(k)}</div></li>`).join('')}</ol>`).join('')}${x.pulapki.length ? `<h3>Pułapki</h3><ul class="pulapki">${x.pulapki.map(k => `<li><div>${tekst(k)}</div></li>`).join('')}</ul>` : ''}</section>`; }).join('')}`,
      po: () => { const g = $('#drukuj'); if (g) g.onclick = () => window.print(); } };
  },
  szukaj() { return { nav: 'start', wstecz: '#/', tytul: 'Szukaj', html: `<input id="fraza" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Czego szukasz" placeholder="Temat lub treść zadania"><div id="wyniki" aria-live="polite">${szukaj('')}</div>`,
    po: () => { const f = $('#fraza'); f.value = fraza; const o = () => { fraza = f.value; $('#wyniki').innerHTML = szukaj(fraza); }; f.oninput = o; if (fraza) o(); else f.focus(); } }; },
  mix() { return sesja(piatka(), '#/', null, 'Piątka zrobiona'); },
  slabe(id) { const p = id && przedmiot(id), t = najslabsze(p && id), w = p ? '#/przedmiot/' + id : '#/';
    return t.length ? sesja(t, w, null, 'Słabe punkty przećwiczone') : { nav: 'start', styl: p ? barwa(id) : '', wstecz: w, tytul: 'Słabe punkty', html: '<p class="pusto">Na razie nie ma czego poprawiać. Trafią tu zadania zrobione źle albo z podpowiedzią.</p>' }; },
  nauka(d) { return BAZA.lekcje[d] ? { sesja: true, styl: barwa(BAZA.dzialy[d].przedmiot), html: '<div id="ses"></div>', po: () => nauka(d) } : null; },
  fiszki(id) {
    const p = id && przedmiot(id), dz = id && BAZA.dzialy[id];
    if (dz) { const t = KARTY.filter(k => k.d === id); return t.length ? { sesja: true, styl: barwa(dz.przedmiot), html: '<div id="ses"></div>', po: () => fiszki(t, '#/dzial/' + id) } : null; }
    if (id && !p) return null;
    const moje = p && KARTY.filter(k => k.p === p), t = p && talia(moje);
    if (p && t.length) return { sesja: true, styl: barwa(id), html: '<div id="ses"></div>', po: () => fiszki(t, '#/fiszki') };
    if (p) return { nav: 'powtorki', styl: barwa(id), wstecz: '#/fiszki', tytul: 'Fiszki: ' + p.skrot, html: '<p class="pusto">Na dziś wszystkie fiszki z tego przedmiotu zrobione. Najbliższe wrócą, gdy przyjdzie ich dzień.</p>' };
    const czeka = KARTY.filter(kartaCzeka).length, nowe = KARTY.filter(kartaNowa).length;
    return { nav: 'powtorki', wstecz: '#/', tytul: 'Fiszki', html: `<section class="naglowek zwykly"><div class="duze"><b>${czeka}</b><span>do powtórki</span></div><div class="duze"><b>${nowe}</b><span>nowych</span></div><div class="duze"><b>${KARTY.length}</b><span>razem</span></div></section>
      <p>Odpowiedz w głowie, dopiero potem odsłoń kartę. Fiszki, które umiesz, wracają coraz rzadziej. Pozostałe wracają następnego dnia.</p>
      <ul class="przedmioty">${poTerminie().map(q => { const k = KARTY.filter(x => x.p === q), c = k.filter(kartaCzeka).length, u = k.filter(x => (P.stan.fiszki[x.id] || { p: 0 }).p >= 2).length; return `<li><a style="${barwa(q.id)}" href="#/fiszki/${q.id}"><span class="znak" aria-hidden="true">${ZNAK[q.id]}</span><span class="opis"><strong>${esc(q.nazwa)}</strong><small>${c ? `${c} do powtórki, ` : ''}utrwalone ${u} z ${k.length}</small>${pasek(u / k.length, 'Utrwalone fiszki')}</span></a></li>`; }).join('')}</ul>` };
  },
  gotowosc(id) {
    const p = id && przedmiot(id); if (id && !p) return null;
    if (!p) return { nav: 'proby', wstecz: '#/', tytul: 'Czy zdam?', html: `<p>Szacunek na podstawie Twoich ostatnich prób i zadań. To nie jest obietnica wyniku.</p><ul class="przedmioty">${poTerminie().map(q => { const s = szacunek(q); return `<li><a style="${barwa(q.id)}" href="#/gotowosc/${q.id}"><span class="znak" aria-hidden="true">${ZNAK[q.id]}</span><span class="opis"><strong>${esc(q.nazwa)}</strong><small>${werdykt(s)}</small>${pasek(s.u, 'Szacowany wynik')}</span><b>${proc(s.u)}</b></a></li>`; }).join('')}</ul>` };
    const s = szacunek(p), slabeG = s.grupy.filter(g => g.u < 1);
    return { nav: 'proby', styl: barwa(id), wstecz: '#/gotowosc', tytul: 'Czy zdam: ' + p.skrot, html: `<section class="naglowek"><div class="duze"><b>${proc(s.u)}</b><span>szacowany wynik</span></div><div class="duze"><b>${s.proby === null ? '?' : proc(s.proby)}</b><span>${s.ile ? `średnia z ${s.ile} ${odmien(s.ile, 'próby', 'prób', 'prób')}` : 'nie było prób'}</span></div></section>
      <h2>${werdykt(s)}</h2><p>${s.ile ? 'Szacunek to w 70% wynik ostatnich prób, a w 30% oceny z zadań.' : 'Na razie liczę tylko oceny z zadań. Bez próby na czas ten wynik niewiele mówi.'} Prawdziwy egzamin może mieć inne zadania.</p>
      <a class="guzik szeroki" href="#/proba/${id}">Zrób próbny egzamin</a>
      ${slabeG.length ? `<h2>Tu tracisz najwięcej</h2><ul class="lista">${slabeG.slice(0, 6).map(g => `<li><a href="#/typ/${id}/${g.t}"><span class="wz">${esc(nazwaGrupy(p, g.t))}</span><b>${g.ruszone ? proc(g.u) : 'nie zaczęte'}</b></a></li>`).join('')}</ul><p class="drobne">Kliknij, żeby poćwiczyć tylko ten typ.</p>` : '<p class="pusto">Każdy typ masz opanowany. Zostały próby na czas.</p>'}` };
  },
  typ(id, t) { const p = przedmiot(id), z = p ? grupa(p, t) : [], w = q => ocena(q) ? WAGA[ocena(q)] : 0.25; return z.length ? sesja(losuj(z).sort((a, b) => w(a) - w(b)).slice(0, 5), '#/gotowosc/' + id, null, 'Typ przećwiczony') : null; },
  lekcja(d, nr) { const l = BAZA.dzialy[d] && lekcje(d)[nr - 1]; return l ? sesja(l, '#/przedmiot/' + BAZA.dzialy[d].przedmiot, { d, k: +nr }) : null; },
  sprawdzian(d) { const z = zadaniaDzialu(d); return z.length ? sesja(losuj(z).slice(0, 5), '#/przedmiot/' + BAZA.dzialy[d].przedmiot, null, 'Sprawdzian zaliczony') : null; },
  zadanie(id) { const w = INDEKS[id]; return w ? sesja([w.z], '#/dzial/' + w.dzial) : null; },
  powtorka(id) { const t = doPowtorki().filter(z => !id || INDEKS[z.id].p.id === id); return t.length ? sesja(losuj(t).slice(0, 10), '#/powtorki') : EKRANY.powtorki(); },
  powtorki() {
    const t = doPowtorki(), jutro = Object.values(P.stan.zadania).filter(z => dniDo(z.nast) === 1).length;
    return { nav: 'powtorki', tytul: 'Powtórki', html: `<section class="naglowek zwykly"><div class="duze"><b>${t.length}</b><span>na dziś</span></div><div class="duze"><b>${jutro}</b><span>na jutro</span></div></section>
      ${t.length ? '<a class="guzik szeroki" href="#/powtorka">Zacznij powtórkę</a>' : `<p class="pusto">${Object.keys(P.stan.zadania).length ? 'Na dziś wszystko powtórzone.' : 'Tu trafią zadania, które już zrobiłeś.'}</p>`}
      <p>Błędne zadanie wraca następnego dnia, zrobione z pomocą po 3 dniach, a zrobione samodzielnie po 7.</p>
      ${t.length ? `<h2>Według przedmiotu</h2><ul class="przedmioty">${KOLEJ.map(k => [przedmiot(k), t.filter(z => INDEKS[z.id].p.id === k).length]).filter(x => x[1]).map(([p, n]) => `<li><a style="${barwa(p.id)}" href="#/powtorka/${p.id}"><span class="znak" aria-hidden="true">${ZNAK[p.id]}</span><span class="opis"><strong>${esc(p.nazwa)}</strong></span><b>${n}</b></a></li>`).join('')}</ul>` : ''}` };
  },
  proby() {
    return { nav: 'proby', tytul: 'Próbne egzaminy', html: `<p>Losowy zestaw w układzie prawdziwego egzaminu. Rozwiązania zobaczysz dopiero na końcu.</p><ul class="przedmioty">${poTerminie().map(p => { const o = P.stan.proby.filter(x => x.przedmiot === p.id).slice(-1)[0];
      return `<li><a style="${barwa(p.id)}" href="#/proba/${p.id}"><span class="znak" aria-hidden="true">${ZNAK[p.id]}</span><span class="opis"><strong>${esc(p.nazwa)}</strong><small>${esc(p.egzamin.opis)}${czas(p) ? '' : ', bez limitu czasu'}</small></span><b>${o ? `${liczba(o.pkt)}/${o.max}` : ''}</b></a></li>`; }).join('')}</ul>` };
  },
  proba(id) { const p = przedmiot(id); return p ? { styl: barwa(id), wstecz: '#/proby', tytul: p.nazwa, html: '<div id="proba"></div>', po: () => ekranProby(p) } : null; },
  profil() {
    const s = seria(), zr = Object.values(P.stan.zadania);
    return { nav: 'profil', tytul: 'Profil', html: `
      <section class="naglowek zwykly"><div class="duze"><b>${s}</b><span>${odmien(s, 'dzień', 'dni', 'dni')} z rzędu</span></div><div class="duze"><b>${P.stan.xp}</b><span>${odmien(P.stan.xp, 'punkt', 'punkty', 'punktów')}</span></div><div class="duze"><b>${zr.length}</b><span>z ${Object.keys(INDEKS).length} zadań</span></div></section>
      <h2>Ostatnie 5 tygodni</h2>${kalendarz()}
      ${(t => t.length ? `<h2>Najsłabsze działy</h2><ul class="lista">${t.map(x => `<li><a href="#/dzial/${x.d}"><span class="wz">${esc(x.n)}</span><b>${proc(x.g)}</b></a></li>`).join('')}</ul>` : '')(BAZA.przedmioty.flatMap(p => p.dzialy.map(([d, n]) => ({ d, n, g: poziom(zadaniaDzialu(d)), r: zadaniaDzialu(d).some(ocena) }))).filter(x => x.r && x.g < 1).sort((a, b) => a.g - b.g).slice(0, 3))}
      <h2>Wygląd</h2><div class="wybor" role="group" aria-label="Motyw">${['auto', 'jasny', 'ciemny'].map(m => `<button data-motyw="${m}" aria-pressed="${P.stan.motyw === m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('')}</div>
      <h2>Terminy do uzupełnienia</h2>${BAZA.przedmioty.filter(p => !p.termin).map(p => `<label class="pole-t">${esc(p.nazwa)}<input type="datetime-local" data-termin="${p.id}" value="${esc(P.stan.terminy[p.id] || '')}"></label>`).join('')}
      <p class="drobne">Bez daty plan zakłada 20 stycznia. To założenie, a nie informacja z uczelni.</p>
      <h2>Kopia postępu</h2><p>Postęp jest zapisany tylko na tym urządzeniu. Raz w tygodniu zapisz go do pliku.</p>
      <div class="rzad"><button class="guzik jasny" id="eksport">Eksportuj</button><label class="guzik jasny">Importuj<input id="import" type="file" accept=".json,application/json"></label></div><p id="info" role="status"></p>
      <h2>O aplikacji</h2><p>Zadania są własne i mogą zawierać błędy. Kod i zgłoszenia są na <a href="${REPO}" target="_blank" rel="noopener">GitHubie</a>. Aplikacja nie zbiera żadnych danych.</p>` };
  }
};
EKRANY.ustawienia = EKRANY.profil;

/* Zagadnienie: baner i kręta ścieżka lekcji */
function sciezka(d, nazwa, i, akt) {
  const l = lekcje(d), n = zadaniaDzialu(d).length, z = zadaniaDzialu(d).filter(ocena).length, X = k => 160 + Math.round(Math.sin((k + (i % 2 ? 2 : 0)) * Math.PI / 2) * 62), H = 96;
  const M = l.length + 1, wszystko = l.every(zrobiona), px = X(l.length) - 34; // na końcu ścieżki sprawdzian z działu
  const linia = Array.from({ length: M - 1 }).map((_, k) => `M${X(k)} ${k * H + 42}C${X(k)} ${k * H + 92} ${X(k + 1)} ${k * H + 88} ${X(k + 1)} ${(k + 1) * H + 42}`).join('');
  return `<details class="dzial" name="dzialy"${akt && akt.d === d ? ' open' : ''}><summary><span class="nr${wszystko ? ' ok' : ''}">${wszystko ? IKONY.ptaszek : i + 1}</span><span class="opis"><strong>${esc(nazwa)}</strong><small>${z} z ${n} ${odmien(n, 'zadania', 'zadań', 'zadań')}</small></span>${IKONY.rozwin}</summary>
    <a class="od-zera" href="#/dzial/${d}">${IKONY.ksiazka}<span><strong>Teoria i lista zadań</strong>Wzory, metody, pułapki</span></a>
    ${BAZA.lekcje[d] ? `<a class="od-zera${P.stan.lekcje[d] ? ' ok' : ''}" href="#/nauka/${d}">${P.stan.lekcje[d] ? IKONY.ptaszek : IKONY.zarowka}<span><strong>Lekcja od zera</strong>${P.stan.lekcje[d] ? 'Przerobiona, możesz wrócić' : 'Wytłumaczenie i przykład'}</span></a>` : ''}
    <div class="droga" style="height:${M * H + 8}px"><svg viewBox="0 0 320 ${M * H}" height="${M * H}" aria-hidden="true"><path d="${linia}"/></svg>
    ${l.map((t, k) => { const teraz = akt && akt.d === d && akt.k === k, ok = zrobiona(t), wz = t.every(q => ocena(q) === 'umiem'), prawa = X(k) <= 160;
      return `<a class="wezel${ok ? ' ok' : ''}${teraz ? ' teraz' : ''}" style="left:${X(k) - 34}px;top:${k * H + 8}px" href="#/lekcja/${d}/${k + 1}" aria-label="Zestaw ${k + 1}, ${t.length} ${odmien(t.length, 'zadanie', 'zadania', 'zadań')}${ok ? ', zrobiony' : ''}">${wz ? IKONY.gwiazda : ok ? IKONY.ptaszek : teraz ? IKONY.start : `<span>${k + 1}</span>`}</a>
        <span class="podpis${prawa ? '' : ' lewy'}" style="top:${k * H + 22}px;${prawa ? `left:${X(k) + 46}px` : `right:${320 - X(k) + 46}px`}" aria-hidden="true"><b>${teraz ? 'Zacznij' : 'Zestaw ' + (k + 1)}</b>${t.length} ${odmien(t.length, 'zadanie', 'zadania', 'zadań')}</span>`; }).join('')}
    <a class="wezel puchar${wszystko ? ' ok' : ''}" style="left:${px}px;top:${l.length * H + 8}px" href="#/sprawdzian/${d}" aria-label="Sprawdzian: ${esc(nazwa)}">${IKONY.puchar}</a><span class="podpis${px <= 126 ? '' : ' lewy'}" style="top:${l.length * H + 22}px;${px <= 126 ? `left:${px + 80}px` : `right:${286 - px + 46}px`}" aria-hidden="true"><b>Sprawdzian</b>losowe zadania</span></div></details>`;
}

/* ---------- pola odpowiedzi ---------- */
const PRZYKLAD = z => z.typOdp === 'latex' ? 'np. \\frac{a}{b}' : z.typOdp === 'przedzialy' ? 'np. (-inf; 2) u (3; 5)' : z.typOdp === 'zbior' ? 'rozdziel średnikiem, np. 2; -1+3i' : z.typOdp === 'wektor' ? 'po kolei, np. 1; -2; 1/3'
  : z.punkty ? (z.zm ? 'np. 2x*y+sin(x*y)' : 'np. 2x*sin(3x)+ln(x)/x') : z.tol ? 'liczba, np. 12,5' : 'np. 3/4, e^2, sqrt(3)';
// Klawisze: [napis, wstawka]; znak | w wstawce to miejsce kursora
const KL = { pot: ['xⁿ', '^'], kw: ['x²', '^2'], pierw: ['√', 'sqrt(|)'], ul: ['a/b', '/'], naw: ['( )', '(|)'], pi: ['π', 'pi'], e: ['e', 'e'], ln: ['ln', 'ln(|)'], sin: ['sin', 'sin(|)'], cos: ['cos', 'cos(|)'], tg: ['tg', 'tg(|)'], ctg: ['ctg', 'ctg(|)'], atg: ['arctg', 'arctg(|)'], x: ['x', 'x'], y: ['y', 'y'], i: ['i', 'i'], sr: [';', '; '], inf: ['∞', 'inf'], u: ['∪', ' u '], mod: ['|x|', '|'], min: ['−', '-'], raz: ['·', '*'] };
KL.mod = ['|a|', '\u0001|\u0001'];
const LAT = [['a/b', '\\frac{|}{}'], ['xⁿ', '^{|}'], ['xₙ', '_{|}'], ['√', '\\sqrt{|}'], ['Σ', '\\sum'], ['∫', '\\int'], ['π', '\\pi'], ['sin', '\\sin '], ['odstęp', '\\,'], ['{ }', '{|}']];
const klawisze = z => { const k = z.typOdp === 'latex' ? LAT : (z.typOdp === 'przedzialy' ? ['naw', 'sr', 'inf', 'u', 'min', 'pierw', 'ul'] : z.punkty ? ['x', ...(z.zm ? ['y'] : []), 'kw', 'pot', 'ul', 'naw', 'pierw', 'e', 'ln', 'sin', 'cos', 'tg', 'ctg', 'atg', ...(z.typOdp === 'calka' ? ['mod'] : []), 'min', 'raz', 'pi']
    : z.tol || z.jedn ? [] : [...(['zbior', 'wektor'].includes(z.typOdp) ? ['sr'] : []), 'min', 'ul', 'pierw', 'kw', 'pot', 'naw', ...(/i(?![nm])/.test(z.odp) || INDEKS[z.id].dzial === 'alg-zespolone' ? ['i'] : []), 'pi', 'e', 'ln']).map(n => KL[n]);
  return k.length ? `<div class="klaw">${k.map(([n, w]) => `<button type="button" data-w="${esc(w)}">${esc(n)}</button>`).join('')}</div>` : ''; };
const HTML_TEX = s => katex.renderToString(s, { throwOnError: true, output: 'html' });

function pole(id, z) {
  if (z.opcje) return `${z.dobre.length > 1 || z.wiele ? '<p class="drobne">Może być więcej niż jedna poprawna odpowiedź.</p>' : ''}<div class="opcje" id="${id}" role="group" aria-label="Odpowiedzi">${losuj(z.opcje.map((o, k) => [o, k])).map(([o, k]) => `<label class="opcja"><input type="${z.dobre.length > 1 || z.wiele ? 'checkbox' : 'radio'}" name="${id}" value="${k}"><span>${tekst(o)}</span></label>`).join('')}</div>`;
  if (z.rozwKod) return `<label for="${id}">Twój kod</label><textarea id="${id}" rows="11" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea>`;
  return `<label for="${id}">Twój wynik${z.jedn ? ` [${esc(z.jedn)}]` : ''}</label><input id="${id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(PRZYKLAD(z))}"><div class="podglad" aria-live="polite"></div>${klawisze(z)}`;
}
function ozyw(id, z) { // podgląd wpisu na żywo i klawisze
  if (rodzaj(z) !== 'wynik') return;
  const inp = $('#' + id), el = inp.nextElementSibling, kl = el.nextElementSibling;
  inp.addEventListener('input', () => { el.classList.remove('zly'); if (!inp.value.trim()) return void (el.innerHTML = '');
    try { const t = z.typOdp === 'latex' ? (HTML_TEX(inp.value), inp.value) : WYR.podglad(inp.value, z); el.innerHTML = t === null ? '' : `<small>${z.typOdp === 'latex' ? 'Wygląda tak:' : 'Odczytuję jako'}</small> ` + wzor(t); }
    catch (e) { el.textContent = z.typOdp === 'latex' ? 'LaTeX jeszcze niepoprawny' : e.message; el.classList.add('zly'); } });
  if (kl && kl.matches('.klaw')) kl.querySelectorAll('button').forEach(b => { b.addEventListener('pointerdown', e => e.preventDefault()); // pole nie traci fokusu
    b.onclick = () => { const w = b.dataset.w, a = inp.selectionStart, zazn = inp.value.slice(a, inp.selectionEnd), k = w.indexOf('|'), txt = (k < 0 ? w : w.slice(0, k) + zazn + w.slice(k + 1)).replace(/\u0001/g, '|');
      inp.setRangeText(txt, a, inp.selectionEnd, 'end'); if (k >= 0 && !zazn) inp.setSelectionRange(a + k, a + k); inp.focus(); inp.dispatchEvent(new Event('input')); }; });
}
const wybrane = id => [...document.querySelectorAll(`#${id} input:checked`)].map(i => +i.value);
// Punkty cząstkowe w teście: (trafione - błędne) / wszystkie poprawne, nie mniej niż 0.
const punktyAbcd = (w, z) => Math.max(0, (w.filter(k => z.dobre.includes(k)).length - w.filter(k => !z.dobre.includes(k)).length) / z.dobre.length);
function ocenWynik(id, z) { // { stan, info, ulamek }
  if (z.opcje) { const w = wybrane(id); if (!w.length) return { stan: 'blad', info: 'Zaznacz odpowiedź', ulamek: 0 }; const u = punktyAbcd(w, z); return { stan: u === 1 ? 'ok' : 'zle', ulamek: u, wybor: w }; }
  const v = $('#' + id).value; let r;
  if (z.typOdp === 'latex') { try { r = { stan: HTML_TEX(v) === HTML_TEX(z.odp) ? 'ok' : 'zle' }; if (!v.trim()) r = { stan: 'blad', info: 'Pole jest puste' }; } catch (e) { r = { stan: 'blad', info: 'Ten zapis ma błąd składni' }; } }
  else r = WYR.porownaj(v, z);
  return { ...r, ulamek: r.stan === 'ok' ? 1 : 0, wpis: v };
}
const kod = k => `<pre tabindex="0"><code>${esc(k)}</code></pre>`;
const trescZadania = z => `<div class="polecenie tresc">${tekst(z.polecenie)}</div>${z.wzor ? `<div class="blok duzy">${wzor(z.wzor, true)}</div>` : ''}${z.svg ? `<div class="rys">${z.svg}</div>` : ''}${z.kod ? kod(z.kod) : ''}`;
const testy = t => `<h3>Sprawdź u siebie</h3>${t.map(x => `<div class="test"><small>Wejście</small><code>${esc(x.we.trim() || '(puste)')}</code><small>Wynik</small><code>${esc(x.wy.trim())}</code></div>`).join('')}`;
function rozwiazanie(z, wybor) {
  let h = '<div class="rozw"><h2>Rozwiązanie</h2>';
  if (z.opcje) h += `<ul class="klucz">${z.opcje.map((o, k) => `<li class="${z.dobre.includes(k) ? 'dobra' : ''}"><b>${z.dobre.includes(k) ? 'Tak' : 'Nie'}</b><span>${tekst(o)}${wybor && wybor.includes(k) ? ' <small>(Twój wybór)</small>' : ''}</span></li>`).join('')}</ul><div class="tresc">${tekst(z.wyjasnienie)}</div>`;
  if (z.rozwKod) h += kod(z.rozwKod);
  if (z.kroki) h += `<ol class="kroki">${z.kroki.map(k => `<li><div>${tekst(k.t)}</div></li>`).join('')}</ol>`;
  if (z.odpTex) h += `<div class="wynik"><small>Wynik</small><span class="blok">${wzor(z.odpTex, true)}</span></div>`;
  if (z.testy) h += testy(z.testy);
  if (z.main) h += `<details><summary>Program do sprawdzenia Twojej funkcji</summary><p>Wklej do edytora swoją funkcję, a pod nią ten program.</p>${kod(z.main)}</details>`;
  return h + zglos(z) + '</div>';
}

/* ---------- lekcja: jedno zadanie na ekran ---------- */
const XP = { umiem: 10, prawie: 6, nie: 2 };
const POCHWALY = ['Dobrze', 'Zgadza się', 'Tak jest', 'Trafione'];
function sesja(zadania, powrot, info, tytul) {
  const s = { kolejka: [...zadania], ile: zadania.length, zrobione: 0, xp: 0, wyniki: {}, powrot, info, tytul };
  return { sesja: true, styl: barwa(INDEKS[zadania[0].id].p.id), html: '<div id="ses"></div>', po: () => krok(s) };
}
function krok(s) {
  if (!s.kolejka.length) return koniec(s);
  const z = s.kolejka[0], w = INDEKS[z.id], r = rodzaj(z), powrotne = z.id in s.wyniki, SZKIC = 'sesja-szkic-' + z.id, el = $('#ses');
  const jestKrok = () => r === 'wynik' && z.kroki && kroki < z.kroki.length - 1; // ostatni krok zawiera wynik, więc zostaje dla Ciebie
  let proby = 0, pomoc = false, kroki = 0;
  $('#app').setAttribute('style', barwa(w.p.id));
  el.innerHTML = `<header class="ses-g"><a href="${s.powrot}" aria-label="Zakończ">${IKONY.x}</a><div class="pasek" role="img" aria-label="Postęp zestawu: ${s.zrobione} z ${s.ile}"><i style="width:${proc(s.zrobione / s.ile)}"></i></div><span>${s.zrobione}/${s.ile}</span></header>
    <div class="ses-t" id="tresc"><p class="etykieta">${powrotne ? 'Poprawka · ' : ''}${esc(w.nazwa)}</p>${trescZadania(z)}
      <form id="odp">${pole('wpis', z)}</form><p id="werdykt" role="status"></p>
      ${z.wskazowka ? `<div id="wskT" hidden class="wskazowka tresc">${tekst(z.wskazowka)}</div>` : ''}<ol id="krokiT" class="kroki" hidden></ol><div id="reszta"></div></div>
    <footer class="ses-d" id="dol"></footer>`;
  ozyw('wpis', z);
  if (r === 'kod') { try { $('#wpis').value = localStorage.getItem(SZKIC) || ''; } catch (e) { /* tryb prywatny */ }
    $('#wpis').oninput = () => { try { localStorage.setItem(SZKIC, $('#wpis').value); } catch (e) { /* tryb prywatny */ } }; }
  const dol = (klasa, html) => { const d = $('#dol'); d.className = 'ses-d ' + klasa; d.innerHTML = html; };
  const klik = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  const komunikat = (t, k = '') => { const v = $('#werdykt'); v.className = k; v.textContent = t; };
  function pytaj() {
    dol('', `<div class="rzad waski">${z.wskazowka && $('#wskT').hidden ? `<button class="guzik jasny" id="wsk">${IKONY.zarowka}Wskazówka</button>` : ''}${jestKrok() ? `<button class="guzik jasny" id="krok">Krok ${kroki + 1}</button>` : ''}${r === 'abcd' ? '' : '<button class="guzik jasny" id="kartka">Na kartce</button>'}</div><button class="guzik szeroki" id="sprawdz">${r === 'kod' ? 'Kod napisany' : 'Sprawdź'}</button>`);
    klik('wsk', () => { pomoc = true; $('#wskT').hidden = false; pytaj(); $('#wskT').scrollIntoView({ block: 'nearest' }); });
    klik('krok', krokDalej); klik('kartka', () => sam()); klik('sprawdz', sprawdz);
  }
  function krokDalej() { pomoc = true; const k = $('#krokiT'); k.hidden = false; k.insertAdjacentHTML('beforeend', `<li><div>${tekst(z.kroki[kroki++].t)}</div></li>`); pytaj(); k.lastElementChild.scrollIntoView({ block: 'nearest' }); }
  function sprawdz() {
    if (r === 'kod') { if ($('#wpis').value.replace(/\s/g, '').length < z.minZnakow) return komunikat('To za mało na próbę. Napisz całość, nawet z błędami.'); komunikat(''); return sam(); }
    const o = ocenWynik('wpis', z); if (o.stan === 'blad' || o.stan === 'blisko') return komunikat(o.info);
    komunikat(''); proby++; if (document.activeElement) document.activeElement.blur();
    if (r === 'abcd') { el.querySelectorAll('#odp .opcja').forEach(l => { const i = l.querySelector('input'), k = +i.value; i.disabled = true; if (z.dobre.includes(k)) l.classList.add('dobra'); else if (i.checked) l.classList.add('zla'); }); }
    if (o.stan === 'ok') {
      const oc = proby > 1 || pomoc ? 'prawie' : 'umiem', xp = zapisz(oc);
      dol('dobrze', `<p id="ocena"><strong>${proby > 1 ? 'Teraz dobrze' : POCHWALY[s.zrobione % POCHWALY.length]}</strong><span>+${xp} pkt</span></p><div class="rzad"><button class="guzik jasny" id="pokaz">Rozwiązanie</button>${r === 'abcd' && oc === 'umiem' && !powrotne ? '<button class="guzik jasny" id="strzal">Strzelałem</button>' : ''}</div><button class="guzik szeroki" id="nast">Dalej</button>`);
      klik('pokaz', () => { odslon(o.wybor); $('#pokaz').hidden = true; }); klik('strzal', () => { P.ocen(z.id, 'prawie'); $('#strzal').hidden = true; $('#ocena span').textContent = 'wróci za 3 dni'; });
      klik('nast', () => dalej(true));
    } else if (r === 'abcd') {
      zapisz('nie'); odslon(o.wybor);
      dol('zle', `<p id="ocena"><strong>${o.ulamek ? 'Częściowo dobrze' : 'Tym razem źle'}</strong><span>wróci na końcu zestawu</span></p><button class="guzik szeroki" id="nast">Dalej</button>`); klik('nast', () => dalej(false));
    } else {
      dol('zle', `<p id="ocena"><strong>Jeszcze nie</strong><span>znajdź błąd, zanim zajrzysz</span></p><div class="rzad"><button class="guzik jasny" id="pokaz">Pokaż rozwiązanie</button>${jestKrok() ? '<button class="guzik jasny" id="krok">Tylko następny krok</button>' : ''}</div><button class="guzik szeroki" id="znowu">Spróbuj ponownie</button>`);
      klik('krok', krokDalej); klik('znowu', () => { pytaj(); $('#wpis').focus(); });
      klik('pokaz', () => { zapisz('nie'); odslon(); dol('zle', '<p id="ocena"><strong>Przejdź przez kroki</strong><span>wróci na końcu zestawu</span></p><button class="guzik szeroki" id="nast">Dalej</button>'); klik('nast', () => dalej(false)); });
    }
  }
  function sam() { // samoocena: kod i zadania na kartce
    odslon(); const lk = r === 'kod' ? kontrola(z) : [];
    if (lk.length) $('#reszta').insertAdjacentHTML('afterbegin', `<h2>Sprawdź swój kod</h2><p>Porównaj go z rozwiązaniem i zaznacz, co się zgadza.</p><div class="opcje" id="kontrola">${lk.map(x => `<label class="opcja"><input type="checkbox"><span>${esc(x)}</span></label>`).join('')}</div>`);
    dol('', `<p id="ocena"><strong>Jak Ci poszło?</strong><span id="rada"></span></p><div class="oceny">${[['nie', 'Źle', 'jutro'], ['prawie', 'Prawie', 'za 3 dni'], ['umiem', 'Dobrze', 'za 7 dni']].map(([k, n, t]) => `<button data-ocena="${k}">${n}<small>${t}</small></button>`).join('')}</div>`);
    el.querySelectorAll('[data-ocena]').forEach(b => b.onclick = () => { zapisz(b.dataset.ocena); dalej(b.dataset.ocena !== 'nie'); });
    if (lk.length) $('#kontrola').onchange = () => { const n = $('#kontrola').querySelectorAll(':checked').length, o = n === lk.length ? 'umiem' : n * 2 >= lk.length ? 'prawie' : 'nie'; // tylko propozycja, ocenę wybiera uczeń
      el.querySelectorAll('[data-ocena]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ocena === o)); $('#rada').textContent = ` ${n} z ${lk.length}`; };
  }
  const odslon = wybor => { $('#krokiT').hidden = true; $('#reszta').innerHTML = rozwiazanie(z, wybor); $('#reszta').scrollIntoView({ block: 'start' }); };
  // Ocena liczy się z pierwszego podejścia. Poprawka na końcu lekcji daje tylko punkty.
  function zapisz(oc) { const xp = powrotne ? 5 : XP[oc]; if (!powrotne) { s.wyniki[z.id] = oc; P.ocen(z.id, oc); } P.dodajXp(xp); s.xp += xp; ostrzez(); return xp; }
  function dalej(ok) { s.kolejka.shift(); if (ok) s.zrobione++; else s.kolejka.push(z); krok(s); }
  $('#odp').onsubmit = e => { e.preventDefault(); if ($('#sprawdz')) sprawdz(); };
  pytaj(); $('#tresc').scrollTop = 0;
}
function koniec(s) {
  const w = Object.values(s.wyniki), dobre = w.filter(x => x === 'umiem').length, l = s.info && lekcje(s.info.d), d = seria(), p = s.info && przedmiot(BAZA.dzialy[s.info.d].przedmiot), n = p && nastepna(p);
  const cel = l && l[s.info.k] ? `#/lekcja/${s.info.d}/${s.info.k + 1}` : n && s.info.d !== n.d ? `#/lekcja/${n.d}/${n.k + 1}` : null;
  $('#ses').innerHTML = `<div class="ses-t meta-ekran"><div class="medal">${dobre === w.length ? IKONY.gwiazda : IKONY.ptaszek}</div><h1>${s.tytul || s.info ? s.tytul || 'Zestaw zrobiony' : s.ile > 1 ? 'Powtórka zrobiona' : 'Zadanie zrobione'}</h1>
    <section class="naglowek zwykly"><div class="duze"><b>${dobre}/${w.length}</b><span>za pierwszym razem</span></div><div class="duze"><b>+${s.xp}</b><span>punktów</span></div><div class="duze"><b>${d}</b><span>${odmien(d, 'dzień', 'dni', 'dni')} z rzędu</span></div></section>
    ${dobre < w.length ? '<p>Zadania z błędem lub podpowiedzią same wrócą w powtórkach.</p>' : ''}</div>
    <footer class="ses-d">${cel ? `<a class="guzik szeroki" href="${cel}">Następny zestaw</a>` : ''}<a class="guzik ${cel ? 'jasny ' : ''}szeroki" id="wroc" href="${s.powrot}">${s.info ? 'Wróć na ścieżkę' : 'Wróć'}</a></footer>`;
}

/* ---------- lekcja od zera ---------- */
const naglowekSes = (powrot, k, n, co) => `<header class="ses-g"><a href="${powrot}" aria-label="Zakończ">${IKONY.x}</a><div class="pasek" role="img" aria-label="${co}: ${k} z ${n}"><i style="width:${proc(k / n)}"></i></div><span>${k}/${n}</span></header>`;
function nauka(d) {
  const L = BAZA.lekcje[d], w = przedmiot(BAZA.dzialy[d].przedmiot), nazwa = w.dzialy.find(x => x[0] === d)[1], powrot = '#/przedmiot/' + w.id, n = L.cz.length + 2, el = $('#ses');
  let k = 0;
  const rama = (tresc, dol) => { el.innerHTML = `${naglowekSes(powrot, k, n, 'Postęp lekcji')}<div class="ses-t" id="tresc"><p class="etykieta">${esc(nazwa)}</p>${tresc}</div><footer class="ses-d" id="dol">${dol}</footer>`;
    const b = $('#nast'), c = $('#cofnij'); if (b) b.onclick = () => { k++; rysujCzesc(); }; if (c) c.onclick = () => { k--; rysujCzesc(); }; };
  const dalej = `<div class="rzad pary">${'<button class="guzik jasny" id="cofnij">Wstecz</button>'}<button class="guzik" id="nast">Dalej</button></div>`, pierwszy = '<button class="guzik szeroki" id="nast">Dalej</button>';
  function rysujCzesc() {
    if (k < L.cz.length) { const [t, p, kodC] = L.cz[k]; return rama(`<h1 class="temat">${tekst(t)}</h1><div class="tresc wyklad">${tekst(p)}</div>${kodC ? kod(kodC) : ''}`, k ? dalej : pierwszy); }
    if (k === L.cz.length) { // przykład: kroki odsłaniane po jednym
      const e = L.prz; let i = 0; rama(`<h1 class="temat">Przykład</h1><div class="tresc wyklad">${tekst(e.tr)}</div><p class="drobne">Zanim odsłonisz krok, pomyśl, co byś zrobił.</p><ol class="kroki" id="krokiP"></ol><div id="kodP"></div>`, '');
      const pokaz = () => { $('#krokiP').insertAdjacentHTML('beforeend', `<li><div>${tekst(e.kroki[i++])}</div></li>`); if (i === e.kroki.length && (e.kod || e.kodP)) $('#kodP').innerHTML = kod(e.kod || e.kodP) + (e.kod ? `<p>Program wypisze:</p>${kod(e.wy)}` : ''); stopka(); $('#krokiP').lastElementChild.scrollIntoView({ block: 'nearest' }); };
      const stopka = () => { $('#dol').innerHTML = i < e.kroki.length ? `<button class="guzik szeroki" id="odslonKrok">${i ? 'Następny krok' : 'Pierwszy krok'}</button>` : dalej; if (i < e.kroki.length) $('#odslonKrok').onclick = pokaz; else { $('#nast').onclick = () => { k++; rysujCzesc(); }; $('#cofnij').onclick = () => { k--; rysujCzesc(); }; } };
      return stopka(); }
    if (k === L.cz.length + 1) { const [q, op, dl] = L.py;
      rama(`<h1 class="temat">Sprawdź się</h1><div class="polecenie tresc">${tekst(q)}</div><div class="opcje">${losuj(op.map((o, j) => [o, j])).map(([o, j]) => `<button class="opcja odp" data-j="${j}"><span>${tekst(o)}</span></button>`).join('')}</div><div id="reszta" role="status"></div>`, '<button class="guzik jasny szeroki" id="cofnij">Wstecz</button>');
      el.querySelectorAll('.odp').forEach(b => b.onclick = () => { const ok = b.dataset.j === '0'; el.querySelectorAll('.odp').forEach(x => { x.disabled = true; if (x.dataset.j === '0') x.classList.add('dobra'); else if (x === b) x.classList.add('zla'); });
        $('#reszta').innerHTML = `<div class="fiszka tresc">${tekst(dl)}</div>`; const s = $('#dol'); s.className = 'ses-d ' + (ok ? 'dobrze' : 'zle'); s.innerHTML = `<p id="ocena"><strong>${ok ? 'Dobrze' : 'Tym razem źle'}</strong></p><button class="guzik szeroki" id="nast">Zakończ lekcję</button>`; $('#nast').onclick = () => { k++; rysujCzesc(); }; });
      return; }
    const nowa = P.lekcja(d); if (nowa) P.dodajXp(10); ostrzez();
    const l = lekcje(d), j = Math.max(0, l.findIndex(x => !zrobiona(x)));
    el.innerHTML = `<div class="ses-t meta-ekran"><div class="medal">${IKONY.ksiazka}</div><h1>Lekcja przerobiona</h1><p>${nowa ? 'Dostajesz 10 punktów. ' : ''}Teraz zrób zadania sam, bo dopiero wtedy to zostaje w głowie.</p></div>
      <footer class="ses-d"><a class="guzik szeroki" href="#/lekcja/${d}/${j + 1}">Zrób zadania</a><a class="guzik jasny szeroki" href="#/fiszki/${d}">Fiszki z tego działu</a><a class="guzik jasny szeroki" id="wroc" href="${powrot}">Wróć na ścieżkę</a></footer>`;
  }
  rysujCzesc();
}

/* ---------- fiszki ---------- */
function fiszki(karty, powrot) {
  const kolejka = [...karty], byly = {}, el = $('#ses'); let zrobione = 0, umiane = 0;
  function karta() {
    if (!kolejka.length) { el.innerHTML = `<div class="ses-t meta-ekran"><div class="medal">${IKONY.karty}</div><h1>Fiszki zrobione</h1><section class="naglowek zwykly"><div class="duze"><b>${umiane}/${karty.length}</b><span>za pierwszym razem</span></div><div class="duze"><b>+${2 * karty.length}</b><span>punktów</span></div></section></div><footer class="ses-d"><a class="guzik szeroki" id="wroc" href="${powrot}">Wróć</a></footer>`; return; }
    const k = kolejka[0]; $('#app').setAttribute('style', barwa(k.p.id));
    el.innerHTML = `${naglowekSes(powrot, zrobione, karty.length, 'Postęp fiszek')}<div class="ses-t" id="tresc"><p class="etykieta">${k.id in byly ? 'Jeszcze raz · ' : ''}${esc(k.nazwa)}</p><div class="karta"><div class="tresc przod">${tekst(k.q)}</div><div class="tresc tyl" id="tyl" hidden aria-live="polite"></div></div></div><footer class="ses-d" id="dol"><button class="guzik szeroki" id="nast">Pokaż odpowiedź</button></footer>`;
    $('#nast').onclick = () => { const t = $('#tyl'); t.innerHTML = tekst(k.a); t.hidden = false;
      $('#dol').innerHTML = '<div class="rzad pary"><button class="guzik jasny" id="nieumiem">Nie umiem</button><button class="guzik" id="umiem">Umiem</button></div>';
      $('#nieumiem').onclick = () => wynik(false); $('#umiem').onclick = () => wynik(true); };
    function wynik(ok) { // liczy się pierwsza odpowiedź, poprawka tylko utrwala
      if (!(k.id in byly)) { byly[k.id] = ok; P.fiszka(k.id, ok); P.dodajXp(2); if (ok) umiane++; ostrzez(); }
      kolejka.shift(); if (ok) zrobione++; else kolejka.push(k); karta(); }
  }
  karta();
}

/* ---------- próbny egzamin ---------- */
// Grupy, z których losuje się po jednym zadaniu: [{ zadania, pkt }]
function zestaw(p) {
  const e = p.egzamin, z = zadaniaPrzedmiotu(p);
  if (e.uklad) return e.uklad.flatMap(([d, ile, pkt]) => losuj(zadaniaDzialu(d)).slice(0, ile).map(x => ({ zadania: [x], pkt })));
  if (e.typy.length) return e.typy.map(t => ({ zadania: z.filter(x => x.typ === t), pkt: 1 })).filter(x => x.zadania.length);
  const dz = losuj(p.dzialy.map(([d]) => losuj(zadaniaDzialu(d))).filter(t => t.length)), w = []; // równo z działów
  for (let k = 0; w.length < e.ile && dz.some(t => t[k]); k++) dz.forEach(t => t[k] && w.push({ zadania: [t[k]], pkt: 1 }));
  return w;
}
const docelowo = p => p.egzamin.uklad ? p.egzamin.uklad.reduce((s, u) => s + u[1], 0) : p.egzamin.ile;
const czas = p => p.egzamin.minuty;
let zegar = null, pisze = false;
function ekranProby(p) {
  const el = $('#proba'), min = czas(p), byly = P.stan.proby.filter(x => x.przedmiot === p.id).slice(-5).reverse();
  el.innerHTML = `<section class="naglowek"><div class="duze"><b>${docelowo(p)}</b><span>zadań</span></div><div class="duze"><b>${min || '∞'}</b><span>${min ? 'minut' : 'czas nieznany'}</span></div></section><p>${esc(p.egzamin.opis)}. Przygotuj kartkę i odłóż notatki. Po zakończeniu zobaczysz punkty i rozwiązania.</p>${p.uwaga ? `<p class="uwaga">${esc(p.uwaga)}</p>` : ''}
    <button class="guzik szeroki" id="zacznij">Zacznij próbę</button>${byly.length ? `<h2>Ostatnie próby</h2><ul class="lista proste">${byly.map(x => `<li><span>${dataPl(x.data)}</span><b>${liczba(x.pkt)}/${x.max}</b></li>`).join('')}</ul>` : ''}`;
  $('#zacznij').onclick = () => arkusz(p);
}
function arkusz(p) {
  const zad = losuj(zestaw(p)).slice(0, docelowo(p)).map(g => ({ z: losuj(g.zadania)[0], pkt: g.pkt })), min = czas(p), koniec = Date.now() + (min || 0) * 6e4, el = $('#proba');
  pisze = true; $('#nav').hidden = true;
  el.innerHTML = `<div id="pasekProby"><p><span id="zegar" role="timer">Bez limitu czasu</span><span id="ileOdp"></span></p><div class="numery">${zad.map((_, i) => `<button type="button" data-do="${i}" aria-label="Przejdź do zadania ${i + 1}">${i + 1}</button>`).join('')}</div></div><form id="arkusz">${zad.map(({ z, pkt }, i) => `<fieldset class="kartka" id="z${i}"><legend>Zadanie ${i + 1} · ${pkt} pkt</legend>${trescZadania(z)}${pole('w' + i, z)}</fieldset>`).join('')}<button class="guzik szeroki">Zakończ i sprawdź</button></form>`;
  zad.forEach(({ z }, i) => ozyw('w' + i, z)); window.scrollTo(0, 0);
  const max = zad.reduce((s, x) => s + x.pkt, 0);
  const licz = () => { const jest = zad.map(({ z }, i) => z.opcje ? wybrane('w' + i).length > 0 : !!$('#w' + i).value.trim());
    el.querySelectorAll('[data-do]').forEach((b, i) => { b.classList.toggle('jest', jest[i]); b.setAttribute('aria-label', `Przejdź do zadania ${i + 1}${jest[i] ? ', jest odpowiedź' : ''}`); }); $('#ileOdp').textContent = `Odpowiedzi: ${jest.filter(Boolean).length}/${zad.length}`; };
  $('#arkusz').addEventListener('input', licz); licz();
  el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => $('#z' + b.dataset.do).scrollIntoView({ block: 'start' }));
  const oddaj = () => { clearInterval(zegar); zegar = null; pisze = false; $('#nav').hidden = false;
    const w = zad.map(({ z, pkt }, i) => rodzaj(z) === 'kod' ? { z, pkt, wpis: $('#w' + i).value, ulamek: null } : { z, pkt, ...ocenWynik('w' + i, z) });
    const zapisz = () => { const suma = w.reduce((s, x) => s + x.pkt * x.ulamek, 0);
      P.stan.proby.push({ data: P.dzien(), przedmiot: p.id, pkt: Math.round(suma * 100) / 100, max }); P.dodajXp(20);
      w.forEach(x => { if (x.ulamek < 1) P.ocen(x.z.id, x.ulamek >= 0.5 ? 'prawie' : 'nie'); }); ostrzez(); return suma; };
    const naglowek = suma => `<section class="naglowek"><div class="duze punkty"><b>${liczba(suma)}/${max}</b><span>${suma / max >= 0.5 ? 'próg 50% osiągnięty' : 'poniżej progu 50%'}</span></div>${['an', 'alg'].includes(p.id) ? `<div class="duze"><b>${stopien(suma / max)}</b><span>taka byłaby ocena</span></div>` : ''}</section><p>Zadania bez kompletu punktów wrócą w powtórkach.</p>`;
    const doOceny = w.some(x => x.ulamek === null);
    el.innerHTML = `<div id="podsum">${doOceny ? '<p>Porównaj swój kod z rozwiązaniem i oceń każde zadanie. Wtedy zapiszę wynik.</p>' : naglowek(zapisz())}</div>${w.map((x, i) => `<section class="kartka"><h2>Zadanie ${i + 1}${x.ulamek === null ? '' : `: ${liczba(x.pkt * x.ulamek)}/${x.pkt} pkt`}</h2>${trescZadania(x.z)}${x.wpis && x.wpis.trim() ? (x.ulamek === null ? `<h3>Twój kod</h3>${kod(x.wpis)}` : `<p>Twój wynik: <code>${esc(x.wpis)}</code></p>`) : x.wybor ? '' : '<p>Bez odpowiedzi.</p>'}${rozwiazanie(x.z, x.wybor)}${x.ulamek === null ? `<div class="oceny" data-nr="${i}">${[[0, 'Źle'], [0.5, 'Częściowo'], [1, 'Dobrze']].map(([u, n]) => `<button data-u="${u}" aria-pressed="false">${n}</button>`).join('')}</div>` : ''}</section>`).join('')}`;
    el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const g = b.parentElement; if ($('#podsum .punkty')) return; w[g.dataset.nr].ulamek = +b.dataset.u;
      g.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === b)); if (!w.some(x => x.ulamek === null)) { $('#podsum').innerHTML = naglowek(zapisz()); window.scrollTo(0, 0); } });
    window.scrollTo(0, 0); };
  $('#arkusz').onsubmit = e => { e.preventDefault(); oddaj(); };
  if (!min) return;
  const tyk = () => { const s = Math.max(0, Math.round((koniec - Date.now()) / 1000)); $('#zegar').textContent = `Zostało ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) oddaj(); };
  zegar = setInterval(tyk, 1000); tyk();
}

/* ---------- ramka ---------- */
const motyw = () => { const m = P.stan.motyw; if (m === 'auto') delete document.documentElement.dataset.motyw; else document.documentElement.dataset.motyw = m; };
const ostrzez = () => { $('#awaria').hidden = !P.awaria; };
let ostatni = location.hash; history.scrollRestoration = 'manual';
function rysuj() {
  if (pisze && location.hash !== ostatni) { if (!confirm('Przerwać próbny egzamin? Odpowiedzi przepadną.')) { history.replaceState(null, '', ostatni || '#/'); return; } }
  pisze = false; ostatni = location.hash; clearInterval(zegar); zegar = null;
  const [, nazwa = '', ...arg] = location.hash.split('/');
  const e = (Object.hasOwn(EKRANY, nazwa || 'start') && EKRANY[nazwa || 'start'](...arg)) || { tytul: 'Nie ma takiej strony', wstecz: '#/', html: '<p><a href="#/">Wróć na start</a></p>' };
  document.title = e.tytul ? e.tytul + ' · Sesja' : 'Sesja';
  const app = $('#app'); app.className = e.sesja ? 'w-sesji' : ''; app.setAttribute('style', e.styl || '');
  $('#gora').hidden = !e.tytul; $('#tytul').textContent = e.tytul || ''; $('#wstecz').hidden = !e.wstecz; $('#wstecz').href = e.wstecz || '#/';
  $('#nav').hidden = !!e.sesja; document.querySelectorAll('#nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.n === e.nav));
  $('main').innerHTML = e.html; window.scrollTo(0, 0); if (e.po) e.po();
  document.querySelectorAll('[data-termin]').forEach(i => i.onchange = () => { if (i.value) P.stan.terminy[i.dataset.termin] = i.value; else delete P.stan.terminy[i.dataset.termin]; P.zapisz(); ostrzez(); });
  document.querySelectorAll('button[data-motyw]').forEach(b => b.onclick = () => { P.stan.motyw = b.dataset.motyw; P.zapisz(); motyw(); rysuj(); });
  if ($('#eksport')) {
    $('#eksport').onclick = () => { const n = `sesja-postep-${P.dzien()}.json`; if (window.AndroidSesja) return AndroidSesja.zapisz(n, P.eksport());
      const f = IOS && navigator.canShare && new File([P.eksport()], n, { type: 'application/json' }); // iPhone: systemowe Udostępnij, bo pobieranie z ikony na ekranie bywa zawodne
      if (f && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([P.eksport()], { type: 'application/json' })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
    $('#import').onchange = async ev => { const pl = ev.target.files[0]; if (!pl) return; let info;
      try { P.import(await pl.text()); motyw(); rysuj(); info = `Wczytano postęp: ${Object.keys(P.stan.zadania).length} ocenionych zadań.`; } catch (err) { info = err.message + '. Obecny postęp bez zmian.'; ev.target.value = ''; }
      $('#info').textContent = info; };
  }
  ostrzez();
}
$('#nav').innerHTML = [['start', '#/', 'Nauka', 'dom'], ['powtorki', '#/powtorki', 'Powtórki', 'powt'], ['proby', '#/proby', 'Próby', 'proba'], ['profil', '#/profil', 'Profil', 'profil']].map(([n, h, t, i]) => `<a href="${h}" data-n="${n}">${IKONY[i]}${t}</a>`).join('');
$('#wstecz').innerHTML = IKONY.wstecz;
window.addEventListener('hashchange', rysuj);
// Enter sprawdza wynik: na telefonie klawiatura może zasłaniać przycisk
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'wpis' && e.target.tagName === 'INPUT') { const g = $('#sprawdz'); if (g) { e.preventDefault(); e.target.blur(); g.click(); } } });
// Komputer: cyfry wybierają odpowiedź, Enter sprawdza i przechodzi dalej
document.addEventListener('keydown', e => { const t = e.target, pole = t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !['radio', 'checkbox'].includes(t.type)); if (!$('#ses') || pole || e.ctrlKey || e.altKey || e.metaKey) return;
  if (/^[1-9]$/.test(e.key)) { const o = document.querySelectorAll('#wpis .opcja input')[e.key - 1]; if (o && !o.disabled) { e.preventDefault(); o.click(); } }
  else if (e.key === 'Enter' && !['BUTTON', 'A', 'SUMMARY'].includes(t.tagName)) { const g = $('#nast') || $('#sprawdz'); if (g) { e.preventDefault(); g.click(); } } });
motyw(); rysuj();
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.JEDEN_PLIK) navigator.serviceWorker.register('sw.js');
})();
