# Znanje

**Školska platforma za vežbanje uz AI tutora koji zna samo gradivo tvog nastavnika.**

Nastavnik postavi lekciju i zakaže kontrolni. Učenik dobije plan vežbanja po danima, rešava zadatke i, kad zapne, traži nagoveštaj od AI tutora. Tutor daje nagoveštaje umesto gotovih rešenja i navodi iz kog dela lekcije je uzeo objašnjenje. Nastavnik na vreme, pre kontrolnog, vidi gde razred zapinje.

🔗 **Demo (bez prijave):** https://petroviner-web.github.io/znanje/

Projekat tima T19 na hakatonu EdTech.Hack 2026.

![Učenik: plan do kontrolnog](1-ucenik-pocetna.png)

## Šta aplikacija radi

**Učenik**
- Odbrojavanje do kontrolnog i plan vežbanja po danima, koji se prilagođava kako učenik rešava zadatke
- Python zadaci sa automatskim testovima i pitanja sa ponuđenim odgovorima
- AI tutor sa nagoveštajima u 3 nivoa: podsetnik iz lekcije, navodeće pitanje, delimičan primer na sličnom problemu
- Napredak po temama

**Nastavnik**
- Postavljanje lekcija (tekst ili PDF)
- Pravljenje zadataka sa testovima i pitanja sa ponuđenim odgovorima
- Kalendar kontrolnih
- Pregled razreda: spremnost za kontrolni, rani signal za temu na kojoj razred zapinje, napredak po učeniku
- AI predlaže pitanja iz lekcije, a nastavnik odlučuje šta ide učenicima

| Zadatak i AI tutor | Pregled razreda |
|---|---|
| ![Zadatak i tutor](2-zadatak-tutor.png) | ![Pregled razreda](4-nastavnik-pregled.png) |

## Kako je napravljeno

- **Frontend:** jedan HTML fajl sa običnim JavaScriptom, prilagođen telefonu
- **Python u pregledaču:** [Pyodide](https://pyodide.org) u Web Workeru, izolovano i sa ograničenjem od 3 sekunde (beskonačna petlja ne zamrzava stranicu)
- **AI tutor:** pojednostavljen RAG. Lekcija se deli na numerisane delove, tutoru se šalju samo delovi koji najbolje odgovaraju zadatku, a odgovor se proverava da ne sadrži celo rešenje.
- **AI server:** `worker.js` (Cloudflare Worker) čuva API ključ, proverava odakle dolazi zahtev i ograničava broj zahteva

## Demo režim

- Podaci (lekcija „Petlje u Pythonu“, 9 zadataka, 6 oglednih učenika) su ogledni i nalaze se u samom fajlu.
- Izmene se čuvaju samo u pregledaču korisnika. Dugme u podnožju vraća početno stanje.
- Bez povezanog AI servera tutor daje nagoveštaje koje je unapred pripremio nastavnik, i to piše na ekranu.

## Pokretanje

Otvorite `index.html` u pregledaču, ili otvorite demo link iznad.

Za pravog AI tutora: postavite `worker.js` na Cloudflare Workers (uputstvo je na vrhu fajla), pa adresu workera upišite u `AI_URL` u `index.html`.

## Dalji razvoj

- Pilot sa 1–2 nastavnika informatike
- Prava baza i prijava sa ulogama (Next.js, FastAPI, PostgreSQL + pgvector)
- Server koji sam sastavlja pravila za tutora, radi veće bezbednosti
- Novi predmeti (matematika, fizika) i jezici nacionalnih manjina

## Tim T19

- [Ime]: Data & AI
- [Ime]: Cybersecurity
- [Ime]: Frontend i UX
