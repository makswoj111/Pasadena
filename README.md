# Restauracja Pasadena – strona www

Statyczna strona restauracji Pasadena (ul. Gen. Józefa Zajączka 9B, Warszawa – Żoliborz).
Czysty HTML, CSS i JavaScript, bez frameworka i bez kroku budowania.

## Struktura

| Plik / folder | Zawartość |
| --- | --- |
| `index.html` | cała strona: hero, O nas i przyjęcia, menu, Instagram, kontakt |
| `style.css` | style (mobile-first) |
| `script.js` | nawigacja, karty menu ze strzałkami, formularz zapytania, przycisk „na górę” |
| `img/` | zdjęcia; źródła opisane w `img/ZRODLA.md` |
| `serve.js` | prosty serwer do podglądu lokalnego (opcjonalny) |

## Podgląd lokalny

Wystarczy otworzyć `index.html` w przeglądarce. Mapa Google działa najpewniej przez serwer:

```
node serve.js
```

i wejść na http://localhost:4200

## Do uzupełnienia

Niepotwierdzone informacje są opisane w komentarzach `TODO` w `index.html`
(m.in. godzina zamknięcia, pojemność sal, ceny pakietów, lunch, karta win, alergeny,
podłączenie formularza do serwera i zgoda RODO, adresy canonical / Open Graph po publikacji).
