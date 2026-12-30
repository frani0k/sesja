// Nowe zadania z C: nauka, struktury, pliki, pamięć, napisy. Zadania własne, każde z programem sprawdzającym i testami.
(() => {
const r = String.raw;
const dodaj = (id, zadania) => BAZA.dzialy[id].zadania.push(...BAZA.normuj(zadania));
const P = (id, poziom, nazwa, kod, odp, wskazowka, kroki) => ({ id, typ: 'nauka', poziom, nazwa: 'Przewidź: ' + nazwa, polecenie: 'Co wypisze program? Podaj jedną liczbę.', kod: '#include <stdio.h>\n\n' + kod, odp, odpTex: odp, wskazowka, kroki });
const T = (id, typ, poziom, nazwa, polecenie, minZnakow, rozwKod, main, testy, wskazowka, kroki) => ({ id, typ, poziom, nazwa, polecenie, minZnakow, rozwKod, main, testy: testy.map(([we, wy]) => ({ we, wy })), wskazowka, kroki });
const IO = '#include <stdio.h>\n\n', IOS = '#include <stdio.h>\n#include <string.h>\n\n', IOL = '#include <stdio.h>\n#include <stdlib.h>\n\n';
const LICZBY = 'int t[50], n = 0;\n    while (n < 50 && scanf("%d", &t[n]) == 1) n++;\n    ';
const M = w => `int main(void) {\n    ${w}\n    return 0;\n}`;
const LINIA = r`static void linia(char *s, int n) {
    if (!fgets(s, n, stdin)) s[0] = '\0';
    s[strcspn(s, "\n")] = '\0';
}
`;

dodaj('prog-petle', [
  P('prog-petle-04', 1, 'pętla while', r`int main(void) {
    int n = 4725, s = 0;
    while (n > 0) {
        s += n % 10;
        n /= 10;
    }
    printf("%d\n", s);
    return 0;
}`, '18', 'n % 10 to ostatnia cyfra, a n / 10 ją odcina.', [ 'Kolejno dodajesz 5, 2, 7 i 4.', '5 + 2 + 7 + 4 = 18.' ]),
  P('prog-petle-05', 2, 'break i continue', r`int main(void) {
    int s = 0;
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0)
            continue;
        if (i > 7)
            break;
        s += i;
    }
    printf("%d\n", s);
    return 0;
}`, '19', 'continue pomija resztę obrotu, a break kończy całą pętlę.', [ 'Pominięte są 3 i 6, a przy i = 8 pętla się kończy.', '1 + 2 + 4 + 5 + 7 = 19.' ]),
  P('prog-petle-06', 2, 'pętla w pętli', r`int main(void) {
    int ile = 0;
    for (int i = 0; i < 5; i++)
        for (int j = i; j < 5; j++)
            ile++;
    printf("%d\n", ile);
    return 0;
}`, '15', 'Policz, ile obrotów robi wewnętrzna pętla dla każdego i.', [ 'Dla i = 0, 1, 2, 3, 4 jest 5, 4, 3, 2, 1 obrotów.', 'Razem 15.' ]),
  T('prog-petle-07', 'nauka', 1, 'Policz parzyste', 'Napisz funkcję zwracającą liczbę elementów parzystych w tablicy n liczb całkowitych.', 40, IO + r`int parzyste(const int t[], int n) {
    int ile = 0;
    for (int i = 0; i < n; i++)
        if (t[i] % 2 == 0)
            ile++;
    return ile;
}`, M(LICZBY + 'printf("%d\\n", parzyste(t, n));'), [['1 2 4 7 -6', '3'], ['1 3', '0'], ['', '0'], ['0', '1']], 'Licznik zaczyna od zera. Warunek: t[i] % 2 == 0.', [ 'Zero też jest parzyste.', 'Dla liczb ujemnych nieparzystych t[i] % 2 daje -1, dlatego porównuj z zerem, a nie z jedynką.' ]),
  T('prog-petle-08', 'nauka', 2, 'Odwróć tablicę', 'Napisz funkcję odwracającą kolejność elementów tablicy n liczb całkowitych. Bez drugiej tablicy.', 50, IO + r`void odwroc(int t[], int n) {
    for (int i = 0, j = n - 1; i < j; i++, j--) {
        int x = t[i];
        t[i] = t[j];
        t[j] = x;
    }
}`, M(LICZBY + 'odwroc(t, n);\n    printf("[");\n    for (int i = 0; i < n; i++) printf(" %d", t[i]);\n    printf(" ]\\n");'), [['1 2 3 4', '[ 4 3 2 1 ]'], ['1 2 3', '[ 3 2 1 ]'], ['5', '[ 5 ]'], ['', '[ ]']], 'Dwa indeksy idą z obu końców i spotykają się w środku.', [ 'Zamiana wymaga zmiennej pomocniczej.', 'Warunek i < j pilnuje, żeby nie zamienić wszystkiego dwa razy.' ]),
  T('prog-petle-09', 'nauka', 2, 'Czy tablica rośnie', 'Napisz funkcję sprawdzającą, czy każdy element tablicy jest większy od poprzedniego. Zwraca 1 lub 0. Dla n < 2 zwraca 1.', 50, IO + r`int rosnie(const int t[], int n) {
    for (int i = 1; i < n; i++)
        if (t[i] <= t[i - 1])
            return 0;
    return 1;
}`, M(LICZBY + 'printf("%d\\n", rosnie(t, n));'), [['1 2 5 9', '1'], ['1 2 2', '0'], ['3 1', '0'], ['7', '1'], ['', '1']], 'Wystarczy znaleźć jedną parę, która psuje porządek.', [ 'Zacznij od i = 1, bo porównujesz z t[i - 1].', 'return 1 stoi dopiero za pętlą.' ]),
  T('prog-petle-10', 'nauka', 3, 'Drugi największy', 'Napisz funkcję zwracającą drugą co do wielkości różną wartość w tablicy, np. dla 5 9 9 3 jest to 5. Zwraca 1 przy powodzeniu, 0 gdy takiej nie ma. Wynik oddaje przez parametr. Jedno przejście po tablicy.', 110, IO + r`int drugi(const int t[], int n, int *w) {
    int jest = 0, max;
    if (n < 1)
        return 0;
    max = t[0];
    for (int i = 1; i < n; i++) {
        if (t[i] > max) {
            *w = max;
            max = t[i];
            jest = 1;
        } else if (t[i] < max && (!jest || t[i] > *w)) {
            *w = t[i];
            jest = 1;
        }
    }
    return jest;
}`, M(LICZBY + 'int w = 0;\n    if (drugi(t, n, &w)) printf("%d\\n", w);\n    else printf("brak\\n");'), [['5 9 9 3', '5'], ['1 2 3', '2'], ['9 1 4', '4'], ['4 4', 'brak'], ['', 'brak'], ['-5 -2', '-5']], 'Gdy trafisz na nowe maksimum, stare staje się drugie.', [ 'Zmienna jest mówi, czy drugi element został już znaleziony.', 'Równe maksimum pomijasz, bo chodzi o różne wartości.' ]) ]);

dodaj('prog-funkcje', [
  P('prog-funkcje-05', 1, 'parametr przez wartość', r`int zmien(int a) {
    a = a * 2;
    return a + 1;
}

int main(void) {
    int a = 5;
    int b = zmien(a);
    printf("%d\n", a * 100 + b);
    return 0;
}`, '511', 'Funkcja dostaje kopię a.', [ 'zmien(5) zwraca 11, ale a w main dalej wynosi 5.', '5 · 100 + 11 = 511.' ]),
  P('prog-funkcje-06', 2, 'rekurencja', r`int f(int n) {
    if (n <= 1)
        return 1;
    return n * f(n - 2);
}

int main(void) {
    printf("%d\n", f(7));
    return 0;
}`, '105', 'Rozpisz wywołania: f(7), f(5), f(3), f(1).', [ 'f(7) = 7 · f(5) = 7 · 5 · f(3) = 7 · 5 · 3 · f(1).', '7 · 5 · 3 · 1 = 105.' ]),
  P('prog-funkcje-07', 2, 'zmienna static', r`int licz(void) {
    static int n = 10;
    n += 3;
    return n;
}

int main(void) {
    licz();
    licz();
    printf("%d\n", licz());
    return 0;
}`, '19', 'Zmienna static zachowuje wartość między wywołaniami.', [ 'Początkowe 10 jest ustawiane tylko raz.', 'Po trzech wywołaniach: 13, 16, 19.' ]),
  T('prog-funkcje-08', 'nauka', 1, 'Czy pierwsza', 'Napisz funkcję sprawdzającą, czy liczba całkowita n jest pierwsza. Zwraca 1 lub 0.', 50, IO + r`int pierwsza(int n) {
    if (n < 2)
        return 0;
    for (int d = 2; d <= n / d; d++)
        if (n % d == 0)
            return 0;
    return 1;
}`, M('int n;\n    while (scanf("%d", &n) == 1) printf("%d", pierwsza(n));\n    printf("\\n");'), [['2 3 4 9 17 1 0 -7 49 97', '1100100001'], ['2147483647', '1']], 'Dzielniki wystarczy sprawdzać do pierwiastka z n.', [ 'Liczby mniejsze od 2 nie są pierwsze.', 'Warunek d <= n / d działa jak d * d <= n, ale nie przekroczy zakresu int.' ]),
  T('prog-funkcje-09', 'nauka', 2, 'Sekundy na czas', 'Napisz funkcję, która zamienia liczbę sekund na godziny, minuty i sekundy. Trzy wyniki oddaje przez parametry. Zakładamy, że liczba nie jest ujemna.', 50, IO + r`void naCzas(int s, int *g, int *m, int *sek) {
    *g = s / 3600;
    *m = s % 3600 / 60;
    *sek = s % 60;
}`, M('int s, a, b, c;\n    if (scanf("%d", &s) != 1) return 1;\n    naCzas(s, &a, &b, &c);\n    printf("%d %d %d\\n", a, b, c);'), [['3661', '1 1 1'], ['59', '0 0 59'], ['7200', '2 0 0'], ['0', '0 0 0']], 'Trzy wyniki, więc trzy parametry wskaźnikowe.', [ 'Reszta z dzielenia przez 3600 to sekundy bez pełnych godzin.', 'W wywołaniu podajesz adresy: naCzas(s, &a, &b, &c).' ]),
  T('prog-funkcje-10', 'nauka', 3, 'Rozdziel dodatnie i ujemne', 'Napisz funkcję, która liczby dodatnie z tablicy a kopiuje do b, a ujemne do c. Zera pomija. Liczby skopiowanych elementów oddaje przez parametry. Kolejność ma zostać.', 90, IO + r`void rozdziel(const int a[], int n, int b[], int *nb, int c[], int *nc) {
    *nb = 0;
    *nc = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > 0)
            b[(*nb)++] = a[i];
        else if (a[i] < 0)
            c[(*nc)++] = a[i];
    }
}`, M(LICZBY + 'int b[50], c[50], x, y;\n    rozdziel(t, n, b, &x, c, &y);\n    for (int i = 0; i < x; i++) printf("%d ", b[i]);\n    printf("|");\n    for (int i = 0; i < y; i++) printf(" %d", c[i]);\n    printf("\\n");'), [['1 -2 0 3 -4', '1 3 | -2 -4'], ['0 0', '|'], ['5', '5 |']], 'Każda tablica wynikowa ma własny licznik.', [ 'Liczniki wyzeruj na początku funkcji.', 'Nawias w (*nb)++ jest konieczny. *nb++ przesunęłoby wskaźnik.' ]) ]);

dodaj('prog-wskazniki', [
  P('prog-wskazniki-04', 1, 'zapis przez wskaźnik', r`int main(void) {
    int a = 3, b = 8;
    int *p = &a, *q = &b;
    *p = *q;
    p = q;
    *p = 1;
    printf("%d\n", a * 10 + b);
    return 0;
}`, '81', '*p = *q kopiuje wartość, a p = q kopiuje adres.', [ 'Po *p = *q zmienna a ma wartość 8.', 'Po p = q oba wskazują na b, więc *p = 1 zmienia b.', '8 · 10 + 1 = 81.' ]),
  P('prog-wskazniki-05', 2, 'różnica wskaźników', r`int main(void) {
    int t[6] = {1, 2, 3, 4, 5, 6};
    int *p = t + 1, *q = &t[5];
    printf("%d\n", (int)(q - p) * 10 + *(q - 2));
    return 0;
}`, '44', 'Różnica wskaźników to liczba elementów, a nie bajtów.', [ 'q - p = 5 - 1 = 4.', '*(q - 2) to t[3] = 4.', '4 · 10 + 4 = 44.' ]),
  P('prog-wskazniki-06', 2, 'znaki jako liczby', r`int main(void) {
    char s[] = "b7d";
    int x = s[1] - '0';
    int y = s[2] - s[0];
    printf("%d\n", x * 10 + y);
    return 0;
}`, '72', 'Odjęcie znaku 0 zamienia cyfrę na liczbę.', [ "'7' - '0' = 7.", "'d' - 'b' = 2, bo litery stoją w kodzie po kolei.", '7 · 10 + 2 = 72.' ]),
  T('prog-wskazniki-07', 'nauka', 1, 'Policz znak', 'Napisz funkcję zwracającą, ile razy podany znak występuje w tekście. Chodź po tekście wskaźnikiem, bez indeksów i string.h.', 40, IO + r`int ileZnakow(const char *s, char c) {
    int ile = 0;
    for (; *s != '\0'; s++)
        if (*s == c)
            ile++;
    return ile;
}`, '#include <string.h>\n' + LINIA + M('char s[100];\n    linia(s, 100);\n    printf("%d %d\\n", ileZnakow(s, \'a\'), ileZnakow(s, \' \'));'), [['ala ma kota', '4 2'], ['xyz', '0 0'], ['', '0 0']], 'Przesuwaj s, aż *s będzie znakiem końca.', [ "Warunek pętli: *s != '\\0'.", 'Zmiana s nie psuje niczego w main, bo to kopia adresu.' ]),
  T('prog-wskazniki-08', 'nauka', 2, 'Własny strcpy', 'Napisz funkcję kopiującą tekst z do tablicy na, bez string.h. Zakładamy, że tablica jest wystarczająco duża.', 40, IO + r`void kopiuj(char *na, const char *z) {
    while (*z != '\0') {
        *na = *z;
        na++;
        z++;
    }
    *na = '\0';
}`, '#include <string.h>\n' + LINIA + M('char s[100], w[100] = "stare";\n    linia(s, 100);\n    kopiuj(w, s);\n    printf("[%s]\\n", w);'), [['ala ma', '[ala ma]'], ['a', '[a]'], ['', '[]']], 'Kopiuj znak po znaku. Co musi stać na końcu?', [ 'Pętla zatrzymuje się na znaku końca i go nie kopiuje.', "Dlatego po pętli trzeba dopisać *na = '\\0'." ]),
  T('prog-wskazniki-09', 'nauka', 2, 'Adres maksimum', 'Napisz funkcję zwracającą wskaźnik na największy element tablicy n liczb albo NULL dla pustej tablicy. Przy powtórzeniach pierwszy z nich.', 60, IO + r`int *najwiekszy(int *t, int n) {
    if (n <= 0)
        return NULL;
    int *naj = t;
    for (int *p = t + 1; p < t + n; p++)
        if (*p > *naj)
            naj = p;
    return naj;
}`, M(LICZBY + 'int *p = najwiekszy(t, n);\n    if (p == NULL) printf("NULL\\n");\n    else printf("%d %d\\n", (int)(p - t), *p);'), [['3 9 1 9', '1 9'], ['-5', '0 -5'], ['', 'NULL']], 'Zapamiętuj adres, a nie wartość.', [ 'naj zaczyna od pierwszego elementu.', 'Znak > (a nie >=) zostawia pierwszy z równych.' ]),
  T('prog-wskazniki-10', 'nauka', 3, 'Tekst na liczbę', 'Napisz funkcję zamieniającą tekst z cyframi na liczbę int. Na początku może stać minus. Zwraca 1 przy powodzeniu, a 0, gdy tekst jest pusty albo ma inny znak. Wynik oddaje przez parametr. Liczba mieści się w int.', 110, IO + r`int naLiczbe(const char *s, int *w) {
    int znak = 1, x = 0;
    if (*s == '-') {
        znak = -1;
        s++;
    }
    if (*s == '\0')
        return 0;
    for (; *s != '\0'; s++) {
        if (*s < '0' || *s > '9')
            return 0;
        x = 10 * x + (*s - '0');
    }
    *w = znak * x;
    return 1;
}`, '#include <string.h>\n' + LINIA + M('char s[100];\n    int w = 0;\n    linia(s, 100);\n    if (naLiczbe(s, &w)) printf("%d\\n", w);\n    else printf("blad\\n");'), [['123', '123'], ['-45', '-45'], ['12a', 'blad'], ['', 'blad'], ['-', 'blad'], ['007', '7']], 'Każda kolejna cyfra: x = 10 * x + cyfra.', [ 'Minus sprawdź raz, na początku, i przesuń wskaźnik.', 'Sam minus albo pusty tekst to błąd.' ]) ]);

const S = (id, ...x) => T(id, 'prog-struktury', ...x);
dodaj('prog-struktury', [
  S('prog-struktury-10', 1, 'Podwyżka cen', 'Zdefiniuj strukturę Towar (nazwa, kategoria, cena). Napisz funkcję, która podnosi o p procent ceny towarów z podanej kategorii i zwraca ich liczbę.', 120, IOS + r`typedef struct {
    char nazwa[31];
    char kategoria[31];
    double cena;
} Towar;

int podwyzka(Towar t[], int n, const char *kat, double p) {
    int ile = 0;
    for (int i = 0; i < n; i++)
        if (strcmp(t[i].kategoria, kat) == 0) {
            t[i].cena *= 1 + p / 100;
            ile++;
        }
    return ile;
}`, M('Towar t[10];\n    char k[31];\n    double p;\n    int n = 0;\n    if (scanf("%30s %lf", k, &p) != 2) return 1;\n    while (n < 10 && scanf("%30s %30s %lf", t[n].nazwa, t[n].kategoria, &t[n].cena) == 3) n++;\n    printf("%d", podwyzka(t, n, k, p));\n    for (int i = 0; i < n; i++) printf(" %.2f", t[i].cena);\n    printf("\\n");'), [['agd 10 mlynek agd 100 mis zabawki 50 toster agd 80', '2 110.00 50.00 88.00'], ['x 10 mis zabawki 50', '0 50.00'], ['x 5', '0']], 'Tablica nie jest const, bo zmieniasz ceny.', [ 'Teksty porównuje strcmp, a nie ==.', 'Podwyżka o p procent to mnożenie przez 1 + p / 100.' ]),
  S('prog-struktury-11', 2, 'Sortowanie po punktach', 'Zdefiniuj strukturę Zawodnik (nazwisko, punkty). Napisz funkcję sortującą tablicę malejąco po punktach. Przy remisie alfabetycznie po nazwisku. Bez qsort.', 140, IOS + r`typedef struct {
    char nazwisko[31];
    int punkty;
} Zawodnik;

static int przed(const Zawodnik *a, const Zawodnik *b) {
    if (a->punkty != b->punkty)
        return a->punkty > b->punkty;
    return strcmp(a->nazwisko, b->nazwisko) < 0;
}

void sortuj(Zawodnik t[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int naj = i;
        for (int j = i + 1; j < n; j++)
            if (przed(&t[j], &t[naj]))
                naj = j;
        Zawodnik x = t[i];
        t[i] = t[naj];
        t[naj] = x;
    }
}`, M('Zawodnik t[10];\n    int n = 0;\n    while (n < 10 && scanf("%30s %d", t[n].nazwisko, &t[n].punkty) == 2) n++;\n    sortuj(t, n);\n    for (int i = 0; i < n; i++) printf("%s%d ", t[i].nazwisko, t[i].punkty);\n    printf(".\\n");'), [['Lis 5 Wilk 9 Bocian 5', 'Wilk9 Bocian5 Lis5 .'], ['Lis 1', 'Lis1 .'], ['', '.'], ['A 1 B 2 C 3', 'C3 B2 A1 .']], 'Porównanie dwóch zawodników wydziel do osobnej funkcji.', [ 'Sortowanie przez wybór: szukasz najlepszego w reszcie tablicy i wstawiasz na miejsce i.', 'Całe struktury można przypisywać znakiem =.' ]),
  S('prog-struktury-12', 2, 'Zakup biletów', 'Zdefiniuj strukturę Seans (tytuł, wolne miejsca, cena). Napisz funkcję kupującą k biletów na seans o podanym tytule. Zmniejsza liczbę miejsc i zwraca koszt. Gdy seansu nie ma lub brakuje miejsc, zwraca -1 i niczego nie zmienia.', 130, IOS + r`typedef struct {
    char tytul[31];
    int wolne;
    double cena;
} Seans;

double kup(Seans t[], int n, const char *tytul, int k) {
    for (int i = 0; i < n; i++)
        if (strcmp(t[i].tytul, tytul) == 0) {
            if (t[i].wolne < k)
                return -1;
            t[i].wolne -= k;
            return k * t[i].cena;
        }
    return -1;
}`, M('Seans t[10];\n    char s[31];\n    int k, n = 0;\n    if (scanf("%30s %d", s, &k) != 2) return 1;\n    while (n < 10 && scanf("%30s %d %lf", t[n].tytul, &t[n].wolne, &t[n].cena) == 3) n++;\n    printf("%.2f", kup(t, n, s, k));\n    for (int i = 0; i < n; i++) printf(" %d", t[i].wolne);\n    printf("\\n");'), [['Duna 2 Obcy 5 20 Duna 3 25.5', '51.00 5 1'], ['Duna 4 Duna 3 25', '-1.00 3'], ['Brak 1 Duna 3 25', '-1.00 3'], ['Duna 3 Duna 3 10', '30.00 0']], 'Najpierw sprawdź, czy miejsc wystarczy, dopiero potem je odejmij.', [ 'Po znalezieniu seansu można od razu zwrócić wynik.', 'return -1 za pętlą oznacza, że tytułu nie było.' ]),
  S('prog-struktury-13', 3, 'Najczęstsza marka', 'Zdefiniuj strukturę Auto (marka, przebieg). Napisz funkcję zwracającą wskaźnik na pierwsze auto marki, która występuje najczęściej. Przy remisie marka, która pojawia się wcześniej. Dla pustej tablicy NULL.', 140, IOS + r`typedef struct {
    char marka[31];
    int przebieg;
} Auto;

const Auto *najczestsza(const Auto t[], int n) {
    const Auto *naj = NULL;
    int max = 0;
    for (int i = 0; i < n; i++) {
        int ile = 0;
        for (int j = 0; j < n; j++)
            if (strcmp(t[i].marka, t[j].marka) == 0)
                ile++;
        if (ile > max) {
            max = ile;
            naj = &t[i];
        }
    }
    return naj;
}`, M('Auto t[10];\n    int n = 0;\n    while (n < 10 && scanf("%30s %d", t[n].marka, &t[n].przebieg) == 2) n++;\n    const Auto *a = najczestsza(t, n);\n    if (a == NULL) printf("NULL\\n");\n    else printf("%s %d\\n", a->marka, a->przebieg);'), [['Fiat 10 Audi 20 Audi 30', 'Audi 20'], ['Fiat 10 Audi 20', 'Fiat 10'], ['', 'NULL'], ['A 1 B 2 B 3 A 4', 'A 1']], 'Dla każdego auta policz, ile razy jego marka jest w tablicy.', [ 'Dwie pętle: zewnętrzna wybiera markę, wewnętrzna liczy.', 'Warunek ile > max zostawia markę, która była wcześniej.' ]),
  S('prog-struktury-14', 2, 'Punkt w prostokącie', 'Zdefiniuj strukturę Punkt (x, y) i strukturę Prostokat z dwoma punktami: lewy dolny i prawy górny róg. Napisz funkcję zwracającą liczbę punktów z tablicy, które leżą w prostokącie lub na jego brzegu.', 140, IO + r`typedef struct {
    double x, y;
} Punkt;

typedef struct {
    Punkt ld, pg;
} Prostokat;

int ileW(const Punkt t[], int n, Prostokat p) {
    int ile = 0;
    for (int i = 0; i < n; i++)
        if (t[i].x >= p.ld.x && t[i].x <= p.pg.x &&
            t[i].y >= p.ld.y && t[i].y <= p.pg.y)
            ile++;
    return ile;
}`, M('Prostokat p;\n    Punkt t[20];\n    int n = 0;\n    if (scanf("%lf %lf %lf %lf", &p.ld.x, &p.ld.y, &p.pg.x, &p.pg.y) != 4) return 1;\n    while (n < 20 && scanf("%lf %lf", &t[n].x, &t[n].y) == 2) n++;\n    printf("%d\\n", ileW(t, n, p));'), [['0 0 4 3 1 1 4 3 5 1 2 -1', '2'], ['0 0 1 1', '0'], ['-2 -2 2 2 0 0 -2 2 2.1 0', '2']], 'Do pola struktury w strukturze sięgasz przez dwie kropki: p.ld.x.', [ 'Cztery warunki połączone &&.', 'Brzeg też się liczy, więc >= i <=.' ]),
  S('prog-struktury-15', 3, 'Złącz powtórzone pozycje', 'Zdefiniuj strukturę Pozycja (kod, ilość). Napisz funkcję, która łączy pozycje o tym samym kodzie: ilości dodaje do pierwszej z nich, a powtórki usuwa z tablicy. Zwraca nową liczbę pozycji. Kolejność ma zostać.', 140, IOS + r`typedef struct {
    char kod[11];
    int ilosc;
} Pozycja;

int zlacz(Pozycja t[], int n) {
    int m = 0;
    for (int i = 0; i < n; i++) {
        int j = 0;
        while (j < m && strcmp(t[j].kod, t[i].kod) != 0)
            j++;
        if (j < m)
            t[j].ilosc += t[i].ilosc;
        else
            t[m++] = t[i];
    }
    return m;
}`, M('Pozycja t[20];\n    int n = 0;\n    while (n < 20 && scanf("%10s %d", t[n].kod, &t[n].ilosc) == 2) n++;\n    n = zlacz(t, n);\n    printf("%d:", n);\n    for (int i = 0; i < n; i++) printf(" %s=%d", t[i].kod, t[i].ilosc);\n    printf("\\n");'), [['a 1 b 2 a 3 c 1 b 5', '3: a=4 b=7 c=1'], ['a 1', '1: a=1'], ['', '0:'], ['x 1 x 1 x 1', '1: x=3']], 'Początek tablicy, t[0] do t[m-1], trzyma już złączone pozycje.', [ 'Dla każdej pozycji szukasz kodu w gotowej części.', 'Znaleziony kod: dodaj ilość. Nowy kod: przepisz na miejsce m.' ]) ]);

const BIN = r`static void zrob(const char *n) {
    FILE *f = fopen(n, "wb");
    int x;
    if (f == NULL) return;
    while (scanf("%d", &x) == 1) fwrite(&x, sizeof x, 1, f);
    fclose(f);
}
static void pokaz(const char *n) {
    FILE *f = fopen(n, "rb");
    int x;
    printf("[");
    while (f != NULL && fread(&x, sizeof x, 1, f) == 1) printf(" %d", x);
    printf(" ]\n");
    if (f != NULL) fclose(f);
}
`, ZNAKI = r`static void zrob(const char *n) {
    FILE *f = fopen(n, "w");
    int c;
    if (f == NULL) return;
    while ((c = getchar()) != EOF) fputc(c, f);
    fclose(f);
}
`;
const F = (id, ...x) => T(id, 'prog-pliki', ...x);
dodaj('prog-pliki', [
  F('prog-pliki-12', 2, 'Najdłuższa linia', 'Napisz funkcję zwracającą długość najdłuższej linii w pliku tekstowym (bez znaku końca linii) albo -1, gdy nie da się go otworzyć. Linie mogą być dowolnie długie, więc czytaj znak po znaku.', 110, IO + r`int najdluzszaLinia(const char *nazwa) {
    FILE *f = fopen(nazwa, "r");
    if (f == NULL)
        return -1;
    int c, dl = 0, max = 0;
    while ((c = fgetc(f)) != EOF) {
        if (c == '\n')
            dl = 0;
        else if (++dl > max)
            max = dl;
    }
    fclose(f);
    return max;
}`, ZNAKI + M('zrob("d.txt");\n    printf("%d %d\\n", najdluzszaLinia("d.txt"), najdluzszaLinia("brak.txt"));'), [['ala\nma kota\nx\n', '7 -1'], ['abc', '3 -1'], ['', '0 -1'], ['\n\n', '0 -1']], 'Zmienna na znak ma typ int, żeby zmieścił się EOF.', [ 'Znak końca linii zeruje licznik.', 'Maksimum sprawdzaj przy każdym znaku. Wtedy ostatnia linia bez końca linii też się liczy.' ]),
  F('prog-pliki-13', 2, 'Dopisz sumę', 'Plik binarny zawiera nieznaną liczbę liczb int. Napisz funkcję, która dopisuje na jego końcu sumę wszystkich liczb. Zwraca 1 przy powodzeniu, 0 gdy pliku nie ma. Bez tablicy.', 110, IO + r`int dopiszSume(const char *nazwa) {
    FILE *f = fopen(nazwa, "rb+");
    if (f == NULL)
        return 0;
    int x, s = 0;
    while (fread(&x, sizeof x, 1, f) == 1)
        s += x;
    fseek(f, 0, SEEK_END);
    int ok = fwrite(&s, sizeof s, 1, f) == 1;
    fclose(f);
    return ok;
}`, BIN + M('zrob("d.bin");\n    printf("%d%d ", dopiszSume("d.bin"), dopiszSume("brak.bin"));\n    pokaz("d.bin");'), [['1 2 3', '10 [ 1 2 3 6 ]'], ['', '10 [ 0 ]'], ['-4 4', '10 [ -4 4 0 ]']], 'Tryb rb+ pozwala czytać i pisać, a nie tworzy pliku.', [ 'Między czytaniem a pisaniem musi stać fseek.', 'Tryb wb skasowałby zawartość pliku.' ]),
  F('prog-pliki-14', 3, 'Zamień pierwszą z ostatnią', 'Plik binarny zawiera nieznaną liczbę liczb int. Napisz funkcję zamieniającą miejscami pierwszą i ostatnią liczbę. Zwraca 1 przy powodzeniu, 0 gdy pliku nie ma albo jest pusty. Bez tablicy.', 140, IO + r`int zamien(const char *nazwa) {
    FILE *f = fopen(nazwa, "rb+");
    if (f == NULL)
        return 0;
    int a, b, ok = 0;
    long r = (long)sizeof(int);
    if (fread(&a, sizeof a, 1, f) == 1 && fseek(f, -r, SEEK_END) == 0 &&
        fread(&b, sizeof b, 1, f) == 1) {
        fseek(f, -r, SEEK_END);
        fwrite(&a, sizeof a, 1, f);
        fseek(f, 0, SEEK_SET);
        fwrite(&b, sizeof b, 1, f);
        ok = 1;
    }
    fclose(f);
    return ok;
}`, BIN + M('zrob("d.bin");\n    printf("%d ", zamien("d.bin"));\n    pokaz("d.bin");'), [['1 2 3', '1 [ 3 2 1 ]'], ['7', '1 [ 7 ]'], ['', '0 [ ]'], ['1 2', '1 [ 2 1 ]']], 'fseek(f, -r, SEEK_END) ustawia na ostatniej liczbie, gdy r to jej rozmiar.', [ 'Rozmiar zapisz jako long. Samo -sizeof(int) jest liczbą bez znaku.', 'Po przeczytaniu ostatniej liczby pozycja jest na końcu, więc trzeba wrócić.' ]),
  F('prog-pliki-15', 2, 'Zapisz i wczytaj struktury', 'Dana jest struktura Wynik (nick, punkty). Plik binarny zawiera nieznaną liczbę takich struktur. Napisz funkcję, która znajduje w nim wynik z największą liczbą punktów i oddaje go przez parametr. Zwraca 1 przy powodzeniu, 0 dla błędu lub pustego pliku. Bez tablicy.', 130, IO + r`typedef struct {
    char nick[21];
    int punkty;
} Wynik;

int najlepszy(const char *nazwa, Wynik *naj) {
    FILE *f = fopen(nazwa, "rb");
    if (f == NULL)
        return 0;
    Wynik w;
    int jest = 0;
    while (fread(&w, sizeof w, 1, f) == 1)
        if (!jest || w.punkty > naj->punkty) {
            *naj = w;
            jest = 1;
        }
    fclose(f);
    return jest;
}`, M('Wynik w = {"", 0};\n    FILE *f = fopen("d.bin", "wb");\n    if (f == NULL) return 1;\n    while (scanf("%20s %d", w.nick, &w.punkty) == 2) fwrite(&w, sizeof w, 1, f);\n    fclose(f);\n    if (najlepszy("d.bin", &w)) printf("%s %d\\n", w.nick, w.punkty);\n    else printf("brak\\n");'), [['ola 5 jan 9 ewa 9', 'jan 9'], ['ola -3', 'ola -3'], ['', 'brak']], 'Całą strukturę czyta jeden fread z rozmiarem sizeof w.', [ 'Zmienna jest pozwala przyjąć pierwszy wynik, nawet ujemny.', '*naj = w kopiuje całą strukturę pod podany adres.' ]) ]);

const D = (id, ...x) => T(id, 'prog-pamiec', ...x);
const WYPISZ = 'if (w == NULL) printf("NULL %d\\n", k);\n    else {\n        for (int i = 0; i < k; i++) printf("%d ", w[i]);\n        printf("(%d)\\n", k);\n    }\n    free(w);';
dodaj('prog-pamiec', [
  D('prog-pamiec-10', 1, 'Kopia tablicy', 'Napisz funkcję zwracającą dynamiczną kopię tablicy n liczb int. Dla n <= 0 lub braku pamięci zwraca NULL.', 80, IOL + r`int *kopia(const int t[], int n) {
    if (n <= 0)
        return NULL;
    int *w = (int *)malloc(n * sizeof(int));
    if (w == NULL)
        return NULL;
    for (int i = 0; i < n; i++)
        w[i] = t[i];
    return w;
}`, M(LICZBY + 'int k = n, *w = kopia(t, n);\n    if (w != NULL) t[0] = 99;\n    ' + WYPISZ), [['1 2 3', '1 2 3 (3)'], ['7', '7 (1)'], ['', 'NULL 0']], 'Rozmiar w malloc podaje się w bajtach.', [ 'Sprawdź wynik malloc, zanim zaczniesz pisać.', 'Pamięć zwalnia ten, kto wywołał funkcję.' ]),
  D('prog-pamiec-11', 2, 'Złącz dwie tablice', 'Napisz funkcję tworzącą nową tablicę dynamiczną, w której najpierw są elementy a, a potem b. Zwraca jej adres albo NULL, gdy obie są puste lub brakuje pamięci.', 100, IOL + r`int *zlacz(const int a[], int na, const int b[], int nb) {
    if (na + nb <= 0)
        return NULL;
    int *w = (int *)malloc((na + nb) * sizeof(int));
    if (w == NULL)
        return NULL;
    for (int i = 0; i < na; i++)
        w[i] = a[i];
    for (int i = 0; i < nb; i++)
        w[na + i] = b[i];
    return w;
}`, M('int m, k;\n    if (scanf("%d", &m) != 1) return 1;\n    ' + LICZBY + 'k = n;\n    int *w = zlacz(t, m, t + m, n - m);\n    ' + WYPISZ), [['2 1 2 3 4 5', '1 2 3 4 5 (5)'], ['0 7 8', '7 8 (2)'], ['1 4', '4 (1)'], ['0', 'NULL 0']], 'Druga tablica zaczyna się w wyniku od indeksu na.', [ 'Rozmiar to suma obu długości.', 'Element b[i] trafia na w[na + i].' ]),
  D('prog-pamiec-12', 2, 'Tekst odwrócony', 'Napisz funkcję zwracającą nowy, dynamiczny tekst z odwróconą kolejnością znaków. Oryginał bez zmian. Przydziel dokładnie tyle pamięci, ile trzeba.', 90, '#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n' + r`char *odwrocony(const char *s) {
    size_t n = strlen(s);
    char *w = (char *)malloc(n + 1);
    if (w == NULL)
        return NULL;
    for (size_t i = 0; i < n; i++)
        w[i] = s[n - 1 - i];
    w[n] = '\0';
    return w;
}`, LINIA + M('char s[100];\n    linia(s, 100);\n    char *w = odwrocony(s);\n    if (w == NULL) return 1;\n    printf("[%s] [%s]\\n", w, s);\n    free(w);'), [['ala ma', '[am ala] [ala ma]'], ['x', '[x] [x]'], ['', '[] []']], "Tekst o długości n potrzebuje n + 1 bajtów.", [ 'Ostatni znak ma indeks n - 1.', "Na końcu dopisz '\\0'." ]),
  D('prog-pamiec-13', 3, 'Usuń element i zmniejsz', 'Napisz funkcję usuwającą z dynamicznej tablicy element o podanym indeksie i zmniejszającą ją realloc. Adres i rozmiar zmienia przez parametry. Zwraca 0 dla złego indeksu. Gdy tablica robi się pusta, zwalnia ją i ustawia NULL.', 140, IOL + r`int usun(int **t, int *n, int k) {
    if (k < 0 || k >= *n)
        return 0;
    for (int i = k; i < *n - 1; i++)
        (*t)[i] = (*t)[i + 1];
    (*n)--;
    if (*n == 0) {
        free(*t);
        *t = NULL;
        return 1;
    }
    int *m = (int *)realloc(*t, *n * sizeof(int));
    if (m != NULL)
        *t = m;
    return 1;
}`, M('int k, n, ok;\n    if (scanf("%d %d", &k, &n) != 2 || n < 1) return 1;\n    int *w = (int *)malloc(n * sizeof(int));\n    if (w == NULL) return 1;\n    for (int i = 0; i < n; i++) w[i] = 10 * i;\n    ok = usun(&w, &n, k);\n    k = n;\n    printf("%d: ", ok);\n    ' + WYPISZ), [['1 4', '1: 0 20 30 (3)'], ['0 1', '1: NULL 0'], ['5 2', '0: 0 10 (2)'], ['2 3', '1: 0 10 (2)']], 'Najpierw zsuń elementy, potem zmniejsz pamięć.', [ 'Nawiasy w (*t)[i] są konieczne, bo [] działa przed *.', 'Wynik realloc zapisz do osobnej zmiennej. Gdy zwróci NULL, stary blok dalej jest ważny.' ]),
  D('prog-pamiec-14', 3, 'Tablica dwuwymiarowa', 'Napisz funkcję tworzącą dynamiczną tablicę w wierszy po k liczb int, wypełnioną tabliczką mnożenia: element [i][j] to (i+1)·(j+1). Napisz też funkcję zwalniającą całość. Gdy zabraknie pamięci, zwolnij to, co już przydzielono, i zwróć NULL.', 160, IOL + r`void zwolnij(int **t, int w) {
    if (t == NULL)
        return;
    for (int i = 0; i < w; i++)
        free(t[i]);
    free(t);
}

int **tabliczka(int w, int k) {
    int **t = (int **)malloc(w * sizeof(int *));
    if (t == NULL)
        return NULL;
    for (int i = 0; i < w; i++) {
        t[i] = (int *)malloc(k * sizeof(int));
        if (t[i] == NULL) {
            zwolnij(t, i);
            return NULL;
        }
        for (int j = 0; j < k; j++)
            t[i][j] = (i + 1) * (j + 1);
    }
    return t;
}`, M('int w, k;\n    if (scanf("%d %d", &w, &k) != 2 || w < 1 || k < 1) return 1;\n    int **t = tabliczka(w, k);\n    if (t == NULL) return 1;\n    for (int i = 0; i < w; i++) {\n        for (int j = 0; j < k; j++) printf("%d ", t[i][j]);\n        printf("|");\n    }\n    printf("\\n");\n    zwolnij(t, w);'), [['2 3', '1 2 3 |2 4 6 |'], ['1 1', '1 |'], ['3 2', '1 2 |2 4 |3 6 |']], 'Najpierw tablica wskaźników, potem osobny blok na każdy wiersz.', [ 'Pierwszy malloc liczy rozmiar int *, a drugi int.', 'Zwalniaj w odwrotnej kolejności: najpierw wiersze, potem tablicę wskaźników.' ]),
  D('prog-pamiec-15', 3, 'Czytaj, aż padnie zero', 'Napisz funkcję, która wczytuje z klawiatury liczby int aż do zera lub końca danych i zwraca je w tablicy dynamicznej dokładnego rozmiaru (bez zera). Rozmiar oddaje przez parametr. Gdy nie ma żadnej liczby albo brakuje pamięci, zwraca NULL i rozmiar 0.', 130, IOL + r`int *wczytaj(int *n) {
    int *t = NULL, x;
    *n = 0;
    while (scanf("%d", &x) == 1 && x != 0) {
        int *m = (int *)realloc(t, (*n + 1) * sizeof(int));
        if (m == NULL) {
            free(t);
            *n = 0;
            return NULL;
        }
        t = m;
        t[(*n)++] = x;
    }
    return t;
}`, M('int k, *w = wczytaj(&k);\n    ' + WYPISZ), [['3 1 4 0 9', '3 1 4 (3)'], ['5', '5 (1)'], ['0', 'NULL 0'], ['', 'NULL 0']], 'realloc(NULL, rozmiar) działa jak malloc.', [ 'Tablica rośnie o jeden element przy każdej liczbie.', 'Gdy realloc zawiedzie, zwolnij stary blok, inaczej pamięć wycieknie.' ]) ]);

dodaj('prog-napisy', [
  T('prog-napisy-14', 'prog-napisy', 2, 'Wielkie litery wyrazów', 'Napisz funkcję zamieniającą pierwszą literę każdego wyrazu na wielką, a pozostałe na małe. Wyrazy rozdzielają spacje. Zmiana w miejscu.', 80, '#include <ctype.h>\n#include <stdio.h>\n#include <string.h>\n\n' + r`void tytulowe(char *s) {
    for (int i = 0; s[i] != '\0'; i++) {
        unsigned char c = (unsigned char)s[i];
        if (i == 0 || s[i - 1] == ' ')
            s[i] = (char)toupper(c);
        else
            s[i] = (char)tolower(c);
    }
}`, LINIA + M('char s[100];\n    linia(s, 100);\n    tytulowe(s);\n    printf("[%s]\\n", s);'), [['ala MA kOTA', '[Ala Ma Kota]'], ['  x yZ', '[  X Yz]'], ['', '[]'], ['1ab', '[1ab]']], 'Wyraz zaczyna się na początku tekstu albo po spacji.', [ 'Warunek i == 0 stoi pierwszy, więc s[-1] nigdy nie jest czytane.', 'toupper i tolower są w ctype.h.' ]),
  T('prog-napisy-15', 'prog-napisy', 3, 'Najdłuższy wyraz', 'Napisz funkcję kopiującą do tablicy w najdłuższy wyraz tekstu s, a przy remisie pierwszy z nich. Zwraca jego długość albo 0, gdy wyrazów nie ma (wtedy w jest pustym tekstem). Wyrazy rozdziela jedna lub więcej spacji.', 120, IOS + r`int najdluzszy(const char *s, char *w) {
    int max = 0;
    w[0] = '\0';
    while (*s != '\0') {
        int dl = 0;
        while (s[dl] != '\0' && s[dl] != ' ')
            dl++;
        if (dl > max) {
            max = dl;
            memcpy(w, s, dl);
            w[dl] = '\0';
        }
        s += dl;
        while (*s == ' ')
            s++;
    }
    return max;
}`, LINIA + M('char s[100], w[100];\n    linia(s, 100);\n    int d = najdluzszy(s, w);\n    printf("%d [%s]\\n", d, w);'), [['ala ma kota i psa', '4 [kota]'], ['  dom  las ', '3 [dom]'], ['', '0 []'], ['   ', '0 []']], 'Mierz wyraz od bieżącego miejsca, a potem go przeskocz razem ze spacjami.', [ 'Spacja na początku daje wyraz długości 0, który nie zmienia maksimum.', "memcpy nie dopisuje znaku końca, więc trzeba dodać w[dl] = '\\0'." ]) ]);
})();
