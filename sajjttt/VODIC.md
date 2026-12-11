# Cutbyte: vodič za vođenje sajta (verzija 6.4)

Sve je na jednom mestu: šta je u folderu, šta menjaš, kako se testira, kako objaviš, kako primaš novac i šta radiš posle launcha.

Sav tekst na sajtu je na engleskom (klijenti i polaznici su iz inostranstva). Ovaj vodič je na srpskom samo za tebe.

---

## 1. Šta je sajt (verzija 6)

Glavna stranica je sada potpuno 3D, u stilu Active Theory sajtova. Ide odozgo nadole:

1. **Websites: 3D stub sa 23 sajta.** U sredini je crni monolit, a oko njega se u spirali vrte svih 23 sajta koje si dobio (kao zakrivljeni ekrani). Vučeš mišem ili prstom da ih vrtiš. Kad pređeš preko ekrana, on se pojača, počne da se pušta kratak video pregled (skrol kroz sajt) i ispod njega iskoči dugme **Preview**. Klik na dugme (ili na sam ekran) otvara taj sajt u punoj veličini. Ispod su tehnologije i dugme „Start a project“.
2. **AI bots for websites: bot koji zakazuje.** Odmah posle „How I work“ je zelena sekcija sa naslovom „A front desk for your website.“ (bot koji preuzima rutinske poslove na recepciji) i živim demom bota za bukiranje: chat sa klijentom, kalendar vlasnika i simulacija propuštenog poziva. Sve o tome je u poglavlju 15.
3. **Video editing: 3D filmska traka.** Dok skroluješ, traka kadrova prolazi kroz svetleći „playhead“. Levo od njega su sirovi kadrovi (sivi, zrnasti, sa REC oznakom), desno su isti kadrovi montirani i obojeni, sa titlovima. Tekst se menja kroz tri koraka: Raw footage, The cut, Delivered. Ispod su „Recent edits“ (tvoji kratki i dugi videi) i recenzije.
4. **How to earn your first $: zlatnik na stepenicama.** Ovo je zamena za staru prodavnicu (soundovi i B-roll paketi su skroz uklonjeni) i za stari coaching. Dok skroluješ, zlatnik skače uz pet platformi, a kartica sa strane menja korak: Learn a skill that sells, Build proof, Find your first client, Win the job and deliver it, Get paid and repeat. Na poslednjoj platformi zlatnik se podigne u stub svetla i prasne u pljusak novčića. Ispod je forma „Apply for coaching“.
5. **FAQ** i footer. Gore desno je dugme sa devet tačaka (launcher) koje vodi do sekcija.

Nema „About me“ sekcije. Nema kocke, kruga ni čestica kao u starim verzijama.

**Kako se ponaša na slabijim uređajima:** sajt sam meri brzinu i smanjuje kvalitet (4 nivoa: najviši crta scenu u većoj rezoluciji da ivice budu glatke, zatim običan, pa bez glow efekta, pa najmanja rezolucija). Ako uređaj nema WebGL2 (ili 3D pukne), prikazuje se obična verzija: mreža od 23 sličice sajtova sa linkovima, tekst i forme, a svih pet koraka „first $“ programa piše jedan ispod drugog. Sve radi i tada. Ako je u sistemu uključeno „smanji pokret“ (reduce motion), 3D ostaje, samo je mirniji (bez ljuljanja, bez praćenja miša i bez dodatnih iskrica), jer to podešavanje ne znači „isključi sve“.

**Napomena (09.12.2026):** sajt je sada samo portfolio. Strana `legal.html` i svi pravni i platni delovi su uklonjeni. Ljudi te kontaktiraju na email ili telefon iz podnožja. Poglavlja o pravnim podacima i naplati ispod su ostala kao stari tekst i ne odnose se više na ovaj sajt.

**Dijagnostika:** dodaj `#debug` na kraj adrese (npr. `tvojsajt.netlify.app/#debug`) i dole levo se pojavi mali panel: koji kvalitet je izabran, da li je WebGL2 aktivan, koliko FPS ima svaka scena i greške iz konzole. Ako ti nešto zapinje ili treperi, slikaj taj panel i pošalji mi (skroluj do dela koji pravi problem pa slikaj). U redu svake scene piše i `raw scene ok` kad grafička kartica crta scenu bez neispravnih brojeva, a `RAW SCENE BAD` kad ih pravi (sajt ih sam sakrije, ali meni je to važan podatak). Adresa sa `?q=0` zaključa najviši kvalitet, `?q=3` najniži, a `?nogl=1` pokaže običnu verziju.

---

## 2. Šta je u folderu

```
index.html           glavna stranica
thanks.html          stranica posle slanja forme
legal.html           Business details, Privacy, Cookies, Terms, Refunds, Accessibility, Credits (popunjava se iz js/config.js, blok `legal`; vidi poglavlje 17)
LICENSES.txt         obavezne licence trećih strana (three.js, fontovi). Ne briši.
bot.html             demo AI bota preko celog ekrana, za slanje klijentima (vidi poglavlje 15)
favicon.svg          ikonica u tabu browsera
_headers             bezbednosna zaglavlja za Netlify (CSP i ostalo, vidi poglavlje 8; ne briši)
css/main.css         ceo izgled
css/bot.css          izgled demo bota (učitava se unutar bota, odvojeno od ostatka sajta)
js/config.js         OVDE MENJAŠ SADRŽAJ (email, pravni podaci, videi, recenzije, tekst „first $“ programa)
js/legal.js          popunjava legal.html podacima iz config.js (ne diraš)
fonts/               svi fontovi su na samom sajtu (nema Google Fonts); u fonts/licenses su licence
js/bot.js            demo bota za bukiranje (običan tekst, bez građenja; vidi poglavlje 15)
js/app.js            gotov 3D kod (generiše se iz src/, ne uređuješ ga ručno)
src/                 izvorni kod 3D scena (samo ako menjaš 3D)
  projects.js          lista 23 sajta na stubu
  scene-pillar.js      stub sa 23 sajta
  scene-reel.js        filmska traka
  scene-first.js       zlatnik na stepenicama
  fx.js                zajednički deo (render, glow, kvalitet)
  main.js              ponašanje stranice
assets/work/         slika (jpg) i video pregled (mp4) za svaki od 23 sajta
demos/               23 kompletna sajta (po 3 do 4 stranice)
brand/               logo fajlovi (SVG)
package.json         za ponovno građenje js/app.js (vidi poglavlje 5)
```

Za 90% izmena otvaraš samo `js/config.js`. `js/app.js` se NE menja ručno.

---

## 3. Brend kit

- **Ime:** Cutbyte (radni naziv, menja se u `js/config.js`, polje `brand`)
- **Slogan:** Code it. Cut it. Ship it.
- **Logo:** zagrade `</>` (kod) sa play trouglom (video) u zaobljenom kvadratu. Wordmark: Bricolage Grotesque.
- **Fajlovi:** `brand/logo-on-dark.svg`, `brand/logo-on-light.svg`, `brand/logo-mark.svg`, `brand/avatar.svg` (profilna za Instagram, TikTok, YouTube).
- **Napomena:** tekst u logou koristi font Bricolage Grotesque. Pre slanja SVG-a nekome konvertuj tekst u „outlines“ (Figma ili Inkscape).
- **Boje po sekcijama** (menjaju se dok skroluješ, na vrhu `css/main.css`):
  - Websites: cijan `#6fe7ff`
  - Video editing: roze `#ff5fd0`
  - First $: zlatna `#ffcf5a`
  - FAQ: ljubičasta `#a58bff`
  - Pozadina svuda: skoro crna `#05060a`

Pre nego što ime proglasiš konačnim: proveri domen, handle na Instagramu, TikToku, YouTube-u i Google pretragu.

---

## 4. Šta moraš da promeniš pre launcha

Otvori `js/config.js` u editoru (VS Code je najlakši). To je običan tekst, posle izmene ne treba nikakvo građenje.

1. `email`: tvoj pravi email
2. `owner.role` (i opciono `owner.name`)
3. `bookingUrl`: Calendly link za coaching pozive (ili ostavi prazno, dugme se tada ne prikazuje)
4. `videoProjects`: za svaki video upiši `youtubeId` (deo posle `v=` u linku) ILI `src` (fajl u folderu `videos/`) i opciono `poster`. „Short-form“ kartice se prikazuju uspravno, „Long-form“ široko. Dok je prazno piše „Sample coming soon“.
5. `reviews`: ostavi prazno dok nemaš prave. Kad dodaš, sekcija „What clients say“ se pojavi sama.
6. `tools`: softver koji stvarno koristiš (npr. Premiere Pro). Dok je prazno, traka se ne prikazuje.
7. `firstDollar`: tekst programa (poglavlje 7).
8. Blok `legal` u istom fajlu: pravno ime, adresa, matični broj, PIB… (tačan spisak je u poglavlju 17). `legal.html` se popunjava sam iz tih polja; sve što ostane prazno pokazuje crveno `[not set]` i baner na vrhu strane.

**O recenzijama:** dodaj samo prave. Izmišljene recenzije predstavljene kao stvarne su obmanjujuće oglašavanje i krše pravila u EU i većini zemalja, a platforme mogu da ti zbog toga uklone nalog. Brz put do pravih: 2 do 3 projekta besplatno ili jeftino u zamenu za iskren komentar i dozvolu da ga objaviš.

**O demo sajtovima:** na stubu je 23 „concept“ projekta za izmišljene firme. Svaka stranica demoa ima oznaku **Concept project** i link nazad na portfolio, pa niko nije doveden u zabludu. Kad radiš pravog klijenta, zameni jedan od njih (poglavlje 6).

---

## 5. Testiranje na računaru (BITNO)

3D scene učitavaju slike i video pregled sajtova kao teksture. Browser to **ne dozvoljava kad otvoriš `index.html` dvoklikom** (adresa počinje sa `file://`). Tada sajt ne ruši, nego prikaže običnu mrežu od 23 sličica. Da vidiš pravi 3D, treba ti mali lokalni server ili objava na Netlify-ju:

- **Najlakše:** objavi na Netlify-ju (poglavlje 8) i otvori taj link, i na računaru i na telefonu.
- **Lokalno (Python):** u folderu sajta otvori terminal i upiši `python -m http.server 8000`, pa u browseru otvori `http://localhost:8000`.
- **Lokalno (Node):** `npx serve` u folderu sajta.

Svaki put kad nešto promeniš, osveži stranicu (Ctrl+F5).

Korisni parametri u adresi (samo za testiranje): `?q=0` zaključa najbolji kvalitet, `?q=3` najslabiji, `?nogl=1` prikaže verziju bez 3D (kao na uređaju bez WebGL-a), `?msaa=1` vrati staro višestruko uglačavanje ivica (samo da uporediš na računaru koji pravi problem).

### Kad menjaš 3D kod (src/)
Treba ti Node.js. U folderu sajta:
```
npm install
npm run build
```
Ovo ponovo pravi `js/app.js` iz `src/`. `npm run dev` ga pravi iznova pri svakom čuvanju. Ako ne menjaš `src/`, ovo ne radiš nikad.

---

## 6. Menjanje 23 sajta na stubu

Lista je u `src/projects.js`: svaki red ima `slug` (ime foldera u `demos/`), ime, tip, boju (svetli ivicu kad pređeš mišem) i oznaku da li demo ima pravi 3D unutra. Za svaki sajt postoje dva fajla u `assets/work/`:

- `<slug>.jpg`: slika, 1024 × 640 px
- `<slug>.mp4`: video pregled koji se pušta na hover, 640 × 400 px, oko 6 sekundi (H.264, bez zvuka, mali fajl)

**Da zameniš jedan demo pravim klijentskim sajtom:**
1. Napravi novu sliku i kratak snimak ekrana tog sajta (isti nazivi i dimenzije) i stavi ih u `assets/work/` umesto starih.
2. U `src/projects.js` promeni `slug`, ime i tip (a ako sajt živi na tvom domenu, u istom fajlu promeni `demo` na punu adresu, npr. `https://klijent.com`).
3. `npm run build`.

**Da dodaš 24. sajt:** dodaj red u listu u `src/projects.js`, slike u `assets/work/`, folder u `demos/`, pa `npm run build`. Stub se sam raspoređuje za novi broj ekrana.

Poredak u listi je poredak u spirali (od dna ka vrhu).

---

## 7. „How to earn your first $“ (tvoj coaching program)

Ovo je zamena za staru prodavnicu paketa i staro coaching. Ideja: ti učiš ljude kako da dođu do prve zarade (kao video editor ili web developer), jedan na jedan.

Sav tekst je u `js/config.js`, objekat `firstDollar`:

- `steps`: pet koraka. Svaki ima naslov `t`, opis `d` i tri stavke `items`. Prikazuju se u kartici pored scene i u listi korak po korak. **Broj koraka mora ostati 5** jer scena ima pet platformi (ako želiš više ili manje, javi pa promenimo scenu).
- `includes`: šta je uključeno (lista ispod forme).
- `honest`: iskrena napomena. Ostavi je. Ne obećavaj zaradu: polaznici su zadovoljniji, a ti si pravno čist.
- `tracks` i `levels`: izbori u formi za prijavu (šta želi da nauči, na kom je nivou).

Prijave stižu preko forme `coaching` (Netlify Forms, poglavlje 10). Na tvoj email dobijaš ime, email, izbor, nivo i „What does your first $ look like?“.

**Cena:** ne piše na sajtu. Dogovoriš je u odgovoru na prijavu (preporuka: pre prve cene probaj 2 do 3 polaznika po nižoj ceni u zamenu za iskren komentar koji smeš da objaviš). Ako je `bookingUrl` upisan, pojavi se dugme „Book a call“.

**Šta ćeš stvarno predavati** je tvoja stvar. Skelet od pet koraka je ovaj: veština koja se prodaje, tri rada koja izgledaju kao plaćen posao, kako naći prvog klijenta, kako ga dobiti i isporučiti, kako se naplatiti i ponoviti. Rad iz ovog sajta (23 concept projekta) možeš da pokažeš polaznicima kao primer „proof“ koraka.

---

## 8. Objava na Netlify (korak po korak)

**Najlakši način (bez GitHuba):**
1. Napravi nalog na netlify.com.
2. „Add new site“ → „Deploy manually“.
3. Prevuci ceo folder sajta u okvir. **Ne uključuj folder `node_modules`** ako si ga napravio (nije potreban za objavu).
4. Dobijaš adresu tipa `nesto-random.netlify.app`.

**Bolji način (kad se naviknеš):** GitHub repozitorijum, pa u Netlify-ju „Import from Git“. Svaka izmena koju pošalješ se automatski objavi. (U `.gitignore` stavi `node_modules`.)

**Sopstveni domen:** kupi domen (Namecheap, Cloudflare, Porkbun, oko 10 do 15 € godišnje za .com), pa u Netlify-ju Domain management → Add a domain. HTTPS je besplatan i uključi se sam.

Posle objave dodaj sajt na Google Search Console da ga Google što pre indeksira.

### Zaštita sajta od napada

Sajt je statički: nema baze, servera, lozinki ni admin panela, pa je površina za napad mala. Ovo je urađeno:

- **Fajl `_headers`** (u glavnom folderu; Netlify ga sam pročita pri objavi i ne prikazuje javno). Šalje browseru bezbednosna pravila. Najvažniji je **Content-Security-Policy (CSP)**: browser izvršava samo skripte sa tvog sajta, pa tuđa ubačena skripta, `eval` i inline kod ne mogu da rade; forma može da se pošalje samo na tvoj sajt; niko ne može da stavi tvoj sajt u svoj okvir (clickjacking); fontovi su na samom sajtu (ništa se ne učitava sa Googlea), a od tuđih servisa je dozvoljen samo privatni YouTube plejer (youtube-nocookie.com), i to tek kad posetilac klikne na video. Uz to: `nosniff`, `Referrer-Policy`, `Permissions-Policy` (kamera, mikrofon, lokacija isključeni) i HSTS (samo HTTPS).
- **Tekst iz `config.js` se pre prikaza „escapuje“**, `youtubeId` se proverava (samo slova, cifre, `-` i `_`), polja u formi imaju ograničenu dužinu, a lažne forme u demo sajtovima se ne šalju nikud.
- **Forma:** Netlify Forms sa skrivenim „honeypot“ poljem (botovi ga popune, ljudi ga ne vide) i Netlify-jevim spam filterom. Ako ipak stigne mnogo spama: Netlify → Forms → Settings → Spam filtering → uključi reCAPTCHA. Tada u `_headers` dodaj `https://www.google.com` i `https://www.gstatic.com` u `script-src` i `frame-src`, inače se kapča ne prikaže.
- **Nema tajnih ključeva u kodu sajta.** Sve što je u JS fajlovima vidi svako ko otvori sajt. Zato **API ključ za AI bota** (ili bilo koji drugi ključ) nikad ne ide u `config.js` ni u `src/`, nego u Netlify Function (serverski kod) kao „environment variable“.

Ovo moraš ti, jer kod ne može da ga uradi:

- **Dvostepena provera (2FA) na Netlify-ju, GitHub-u, kod registrara domena i na email nalogu.** Realan način da neko preuzme sajt nije kroz kod, nego kroz tvoj nalog ili domen. Jedinstvene lozinke (password manager), kod registrara uključi „registrar lock“ i automatsko produženje domena.
- **Ako dodaš nešto sa tuđeg domena** (analitika, kalendar u okviru, chat widget), dodaj taj domen u `_headers` u odgovarajuću stavku (`script-src`, `connect-src`, `frame-src`, `img-src`), inače ga browser blokira. Znak da je to razlog: F12 → Console, crvena poruka „Refused to load…“.
- **Videi i slike iz `config.js`** moraju da budu u folderu sajta ili na YouTube-u. Link ka nekom trećem servisu je blokiran dok ga ne dodaš u `_headers`.
- **Ne menjaj tri mala inline `<script>` bloka** u `<head>` stranica (samo dodaju klasu `js` na `<html>`). Njihove heševe poznaje `_headers`; ako ih izmeniš, browser ih blokira i stranica može da izgleda pokvareno.

**Provera posle objave:** otvori securityheaders.com, upiši adresu sajta; očekuje se ocena A ili bolja. Zaglavlja rade samo kad je sajt na Netlify-ju, ne kad otvaraš fajlove sa diska.

---

## 9. Primanje uplata

**Važno:** Stripe ne podržava prodavce iz Srbije, pa ne planiraj oko njega.

Prodaješ usluge (sajt, montaža, coaching), pa ti ne treba prodavnica na sajtu:
- Dogovor ide preko forme, pa email.
- Naplata: faktura preko PayPal-a, Wise-a ili bankovni transfer. Wise (ili Payoneer) daje evro račun na koji klijenti iz inostranstva mogu da plate.
- Preporuka: depozit unapred (npr. 50%).
- Ako jednog dana budeš prodavao digitalne proizvode (kurs, šablone), koristi Lemon Squeezy, Paddle ili Gumroad koji sami šalju fajl i vode računa o VAT-u. Sada to nije na sajtu.

**Porez i registracija:** za registraciju delatnosti u Srbiji, prijavu prihoda iz inostranstva i porez pitaj knjigovođu. Jednokratna konsultacija štedi probleme.

---

## 10. Baza podataka: da li ti treba

**Šta je:** baza trajno čuva podatke (korisnike, narudžbine, poruke). Sajt sam po sebi ne pamti ništa.

**Da li ti treba na početku?** Ne.
- Poruke iz formi čuva i šalje na email **Netlify Forms**: posle prvog deploy-a Netlify → Forms → Form notifications → Email notification → upiši svoj email. Videćeš dve forme: `project` i `coaching`.
- Rezervacije poziva: Calendly.
- Uplate: faktura ili tvoja platforma za naplatu.

Postoji skriveno polje `bot-field` protiv spama. Ne briši ga.

**Kad ti treba prava baza:** kad dodaš login, member area (polaznici ulaze u svoj deo sa materijalima), sopstveni admin ili recenzije koje klijenti ostavljaju na sajtu. Tada koristi **Supabase** (Postgres + login + besplatan plan). Reci mi kad dođeš do toga.

---

## 11. Kako vodiš sajt iz dana u dan

- **Novi video:** dodaj red u `videoProjects`, sačuvaj, objavi. Ne stavljaj video fajlove velike od par MB na sajt: upload na YouTube i koristi ID.
- **Nova recenzija:** dodaj u `reviews`, samo prave.
- **Promena teksta programa:** `firstDollar` u `config.js`.
- **Analitika:** Plausible ili Google Analytics skripta pre `</head>` u `index.html`. Za posetioce iz EU treba i obaveštenje o kolačićima, a u `legal.html` navedi alat. **Pošto sajt ima CSP, domen te skripte moraš da dodaš i u `_headers` (`script-src` i `connect-src`), inače je browser blokira** (vidi „Zaštita sajta od napada“ u poglavlju 8).
- **Email lista:** MailerLite (besplatan plan) sa nekim besplatnim poklonom (npr. checklista „5 koraka do prve zarade“) je najjeftiniji put do polaznika.

---

## 12. 23 demo sajta

Svaki ima 3 do 4 stranice (folder `demos/<ime>/`) i po jednu „potpisnu“ funkciju koja stvarno radi:

| Demo (folder) | Šta radi |
|---|---|
| Quorum (`quorum`), Cinder Table (`cinder`), Brightbook (`brightbook`) | agencija, restoran, softver za fakture |
| Halden Coffee (`halden`) | korpa sa besplatnom dostavom, izbor mlevenja sa cenom, radar ukusa, tajmer za kuvanje |
| Lumen Dental (`lumen`) | zakazivanje u koracima, slajder pre/posle, FAQ |
| Northwind (`northwind`) | kalkulator putovanja uživo, ruta koja se crta dok skroluješ |
| Pulse Festival (`pulse`) | sekvencer ritma sa zvukom (tek posle klika), izbor karata |
| Verdant (`verdant`) | kviz „koja biljka je za tebe“, korpa |
| Atlas & Reed (`atlas`) | upitnik koji preporučuje oblast prava |
| Orbit (`orbit`) | tabela tržišta koja se osvežava uživo, grafikon, portfolio |
| Studio Mono (`mono`) | lista projekata sa crtežima koji prate kursor, SVG planovi |
| Bloom & Co. (`bloom`) | pravljenje bidermajera sa živim prikazom i cenom |
| Drift Surf (`drift`) | izbor daske po težini i nivou, prognoza talasa, korpa |
| Kite Learning (`kite`) | igra „Balloon Math“ |
| Groove Lab (`groove`) | gramofon sa pločom i melodijom (zvuk tek posle klika) |
| Pixel Forge (`pixel`) | arkadna igra, CRT efekat |
| Saffron Spa (`saffron`) | vođeno disanje, zakazivanje u koracima |
| Tempo (`tempo`) | telefon koji menja ekrane dok skroluješ, plan treninga, cene |

Pet sa pravim 3D unutra (oznaka „3D“ na ekranu na stubu):
- Aurora Observatory (`aurora`): sunčev sistem, klik na planetu i kamera doleti do nje, mapa sedišta pod kupolom.
- Nova Motors (`nova`): auto na 3D putu koji „vozi“ dok skroluješ, konfigurator boje, felni i enterijera.
- Glassbank (`glassbank`): staklene kartice u 3D, izbor materijala, ime koje se štampa na kartici.
- Ironworks (`ironworks`): 3D šipka na koju stavljaš tegove, kalkulator 1RM.
- Foundry Homes (`foundry`): kuća od 3D stranica koju vučeš, dan/noć, plan prizemlja.

Svi demoi imaju `noindex` (Google ih ne indeksira), znak „Concept project“ i forme koje ništa ne šalju. Fontovi su na samom sajtu (folder `fonts`), pa se ništa ne učitava sa Googlea. Svaka stranica demoa ima skip link („Skip to content“), dugme za pauzu animacija (dole desno) i oznaku „Concept project“.

---

## 13. Checklist pre nego što javno podeliš sajt

- [ ] Ime proveriš (domen, handle, Google)
- [ ] `config.js` popunjen (email, videi, bookingUrl, tvoj tekst programa)
- [ ] Blok `legal` u `js/config.js` popunjen, `legal.html` otvoren u browseru: nigde nema crvenog `[not set]` i nema banera na vrhu (poglavlje 17)
- [ ] `legal.html` pregledao advokat ili računovođa (poglavlje 17)
- [ ] Obe forme testirane sa telefona i računara, email stiže
- [ ] Sajt otvoren na pravom serveru (Netlify) na računaru i na telefonu: stub se vrti, hover/tap pokazuje pregled, Preview otvara sajt
- [ ] Skrol kroz video i „first $“ sekciju radi glatko (ako zapinje, sajt sam spusti kvalitet, ali proveri na slabijem telefonu)
- [ ] Demo bota radi na pravom serveru (sekcija „AI bots“ i `bot.html`): chat odgovara, „Simulate a missed call“ radi, u konzoli nema „Refused to…“. Tekst o ceni („One quoted setup“, „Predictable cost“) odgovara onome što stvarno naplaćuješ (poglavlje 15)
- [ ] Domen povezan, HTTPS radi
- [ ] Fajl `_headers` je u objavljenom folderu; securityheaders.com daje ocenu A ili bolju, a u konzoli (F12) nema crvenih „Refused to…“ poruka
- [ ] 2FA uključen na Netlify-ju, GitHub-u, kod registrara domena i na email nalogu
- [ ] Profilne slike na mrežama (`brand/avatar.svg`)
- [ ] U objavljenom folderu su `LICENSES.txt`, `fonts/licenses` i `legal.html` (licence i pravne strane se ne brišu)
- [ ] Niko od trećih lica ne vidi tvoje podatke iz forme: Netlify → Forms → obaveštenja idu na tvoj poslovni email, a staru poštu iz Forms brišeš po roku iz `legal.html` (poglavlje 17)

---

## 14. Šta nije urađeno

- Pravi video uzorci (kartice kažu „Sample coming soon“ dok ne upišeš `youtubeId` ili `src`). Preporuka: samo svoji radovi; ako koristiš AI video, napiši to u naslovu.
- Pravi AI bot za klijenta. Na sajtu je samo skriptovan demo (poglavlje 15); pravi bot se pravi po narudžbini.
- Recenzije (nema ih dok ne dobiješ prave).
- Pravni podaci (poglavlje 17): dok ih ne upišeš u `js/config.js`, `legal.html` ima crvena `[not set]` mesta, a email je i dalje `hello@yourdomain.com`.

---

## 15. AI botovi za sajt (nova usluga)

Na početnoj je sekcija **AI bots for websites** (odmah posle „How I work“, zelena boja), a postoji i posebna stranica `bot.html` sa istim demom preko celog ekrana.

**Poruka usluge.** Bot je „recepcija za sajt“. Naslov: *A front desk for your website.* Podnaslov: *Less routine work. One quoted setup. Fewer missed enquiries.* Ispod su tri kartice: manje rutine, predvidiv trošak, manje propuštenih upita. Namerno nema obećanja tipa „plati jednom“, „štedi novac“ ili „nikad ne propusti klijenta“: takve tvrdnje moraš moći da dokažeš, a troškovi po upotrebi postoje. Tekst menjaš direktno u `index.html` (traži `id="bots"`). Pitanja o botu su u Q&A na dnu (isti fajl).

**Cena.** Na sajtu nema cena. Pitanje „Is the bot really a one-time payment?“ kaže da se setup ponudi jednom, pismeno, i da se eventualne naknade spoljnih usluga (SMS, poruke, AI model po upotrebi) navedu u ponudi. Ako ti je poslovni model drugačiji (na primer mesečna pretplata), odmah promeni uvod, drugu karticu („Predictable cost“) i to pitanje, da tekst na sajtu odgovara onome što stvarno naplaćuješ.

**Demo.** Živ razgovor sa botom za tri izmišljene firme (berbernica, stomatologija, auto servis), kalendar vlasnika, obaveštenja i dugme „Simulate a missed call“. Radi na engleskom i srpskom. Demo je skriptovan (nema pravog AI modela) i svi podaci su izmišljeni, što piše ispod njega.
- Direktni linkovi za klijente: `tvojsajt/bot.html#sr-barber`, `#sr-dental`, `#sr-auto`, a isto sa `#en-...` za engleski.
- Izmišljene firme, usluge, cene i radno vreme: `js/bot.js`, tabele `NICHES` i `BIZ` pri vrhu. Svi tekstovi (EN i SR): ostatak istog fajla. Izgled: `css/bot.css`. Menja se kao običan tekst, bez građenja.
- Bot se učitava tek kad skroluješ blizu njega, pa ne usporava 3D stranicu. Živi u izolovanom „shadow DOM“ okviru, zato se njegov izgled i izgled sajta ne mešaju.
- Dugme „Get a bot for my website“ otvara formu „Start a project“ sa već izabranom uslugom „An AI bot for my website“.

**Pravi bot (kad klijent plati).** Demo pokazuje šta klijent dobija; pravi bot se razlikuje po ovome:
- Kanali: chat prozor na sajtu klijenta. Opciono poruka onome ko zove a nema odgovora, i Viber, WhatsApp ili Instagram. To zavisi od pravila platformi i telefonskog operatera (često ide preko provajdera, uz odobrenje i naknade), pa to proveri pre nego što obećaš.
- AI model sa alatima: provera slobodnih termina, zakazivanje, otkazivanje, prosleđivanje čoveku. Kalendar klijenta (na primer Google Calendar) je izvor istine. Vlasnik dobija obaveštenja, klijent podsetnike.
- Ključ za AI model ide samo na server (na primer Netlify Function), nikad u kod sajta. Ako bot priča sa serverom, domen tog servera mora da se doda u `connect-src` u fajlu `_headers`, inače ga zaštita sajta blokira.
- Glasovni bot koji sam prima prave pozive na srpskom je moguć, ali kvalitet varira. Počni sa tekstom (chat i poruka posle propuštenog poziva).
- Pre prve ponude izračunaj troškove (AI model po upotrebi, SMS ili poruke) i odluči da li ulaze u cenu.

---

## 16. Ispravka v6.3: zlatnik („first $“) na računaru

**Šta se dešavalo.** Na nekim računarima (grafička kartica koja radi u najvišem kvalitetu) ceo 3D deo „How to earn your first $“ se pretvarao u ravnu sivu maglu sa zrnom, dok su tekst i koraci radili. Na telefonu je radilo jer telefon koristi niži nivo kvaliteta. Uzrok: kartica na jednom mestu u sceni izračuna neispravan broj (NaN ili beskonačno), glow efekat (bloom) taj jedan piksel razmaže preko celog ekrana i završni prolaz sve pretvori u sivo. Tu istu pojavu sam reprodukovao ovde tako što sam namerno pokvario jednu boju u sceni: stari kod daje istu sivu maglu.

**Šta je promenjeno.**
- Ispred glow efekta je štit koji svaki neispravan ili besmisleno veliki piksel pretvori u crnu tačku, pa se jedan loš piksel više ne može razmazati. Završni prolaz ima isti štit za svaki slučaj.
- Skinuto je višestruko uglačavanje ivica (MSAA) na float bufferu, jedini deo koji je radio samo na računaru i nikad na telefonu. Ivice su sada glatke jer se najviši nivo crta u većoj rezoluciji (najmanje 1.5 puta po svakoj osi na običnom ekranu, uz ograničenje zbog memorije).
- U `#debug` panelu svaka scena sad javlja i `raw scene ok` ili `RAW SCENE BAD`.

**Ako i dalje ne radi.** Otvori sajt sa `#debug` na kraju adrese, skroluj do zlatnika, slikaj ceo ekran (panel dole levo mora da se vidi) i pošalji mi. Iz toga čitam naziv grafičke kartice i da li ona pravi neispravne brojeve. Probaj i `?q=1` (srednji kvalitet) na adresi da vidiš da li je tada ispravno.


---

## 17. Pravne stvari, privatnost i pristupačnost (verzija 6.4)

**Važno, iskreno:** ja nisam advokat. Sve što je ovde urađeno smanjuje rizik da te neko tuži ili prijavi, ali ga ne uklanja. Tekstovi u `legal.html` su pažljivo sastavljen opšti šablon za jednog vlasnika (preduzetnik ili d.o.o.) koji online prodaje usluge. Pre nego što uzmeš prvu uplatu, neka ih pročita advokat ili računovođa u tvojoj zemlji (nekoliko sati posla, ne više). Šta tačno treba da pogleda je na kraju poglavlja.

### 17.1 Šta je urađeno

- **`legal.html`** je jedna strana sa sekcijama: Business details (imprint), Privacy notice (GDPR, UK GDPR i srpski ZZPL), Cookies, Terms, Refunds and cancellations, Accessibility, Credits. Podaci o tebi se upisuju na jedno mesto (`js/config.js`, blok `legal`), a strana se popuni sama. Sve što ostane prazno pokazuje crveno `[not set]` i baner na vrhu, da ne možeš da zaboraviš.
- **Sajt ne postavlja kolačiće i nema analitiku.** Fontovi su na samom sajtu, mape i chat widgeti ne postoje, a YouTube plejer se učita tek kad posetilac klikne na video (i tada ide preko `youtube-nocookie.com`, uz napomenu pored videa). Zato **nema cookie banera**: baner je potreban samo kad sajt traži saglasnost za nešto neobavezno, a ovde nema šta da se traži. Jedini zapis u browseru na glavnoj strani je privremeni `sessionStorage` ključ `cb-ctx`, koji se upiše samo ako grafička kartica prekine 3D scenu, pa se stranica sama učita još jednom. Ne sadrži lične podatke i briše se kad posetilac zatvori karticu. Neki demo sajtovi pamte u browseru stvari poput demo korpe ili rezultata igre, takođe bez ličnih podataka (piše u sekciji Cookies).
- **Forme (Start a project i Apply for coaching):** traže samo ime, email, izbor usluge i poruku (to je „samo potrebni podaci“). Obavezna je štikla saglasnosti (nije unapred štiklirana) sa linkom na Privacy. Kod coachinga je obavezna i štikla „imam 18 ili više godina“. Skriveno „honeypot“ polje hvata botove.
- **Recenzije:** nema nijedne (`reviews: []` u `config.js`). Ne dodaj izmišljene ni prepravljene. Prava recenzija sme samo uz pismenu dozvolu osobe (obična poruka na mailu je dovoljna) i sa njenim tačnim rečima.
- **Tvrdnje:** izbačene su ili ublažene sve koje ne možeš da dokažeš („plati jednom“, „nikad ne propustiš klijenta“, garancije, „štedi novac“). Coaching nigde ne obećava zaradu. Ne vraćaj takve rečenice čak ni „za marketing“: u EU, UK i Srbiji obmanjujuće oglašavanje je prekršaj, i to je najčešći razlog za prijave.
- **Demo sajtovi i demo bot:** svaka stranica nosi oznaku „Concept project“, forme ništa ne šalju (piše pored forme), nema izmišljenih recenzija, nagrada, stvarnih brendova ni stvarnih kontakata. Bot demo kaže da je skriptovan i da ništa ne čuva (kad bude pravi bot, posetilac mora jasno da zna da priča sa AI-jem, to traži EU AI Act).
- **Licence trećih strana:** `LICENSES.txt` (three.js pod MIT licencom i 36 porodica fontova pod SIL OFL) i `fonts/licenses`. Ne brišu se, to je uslov licence. Isto važi za napomenu na početku `js/app.js`.
- **Pristupačnost:** cilj je WCAG 2.2 nivo AA (cilj, ne sertifikat). Proveravano: kontrast boja merenjem stvarnih piksela (glavna strana i svih 88 stranica demoa), tekst na pozadini, alt tekstovi, nazivi dugmadi i polja, labele u formama, rad samo tastaturom (Tab, vidljiv fokus, „Skip to content“), veličina dodirnih površina, prelamanje na 320 px, poštovanje „reduce motion“ i dugme **Pause animations** (dole desno na glavnoj strani i na svakom demou). Poznata ograničenja (pišu i u `legal.html`): kontrast teksta preko pokretne 3D scene se menja dok se scena kreće, snimci nemaju titlove dok ih ne dodaš, a demo sajtovi su testirani manje detaljno od glavne strane.
- **Zaštita:** `_headers` (poglavlje 8). Uključuje i `form-action 'self'` (forme se šalju samo na tvoj sajt), `base-uri 'self'` i `frame-ancestors 'none'`.

### 17.2 Šta MORAŠ da popuniš u `js/config.js`

Bez ovoga sajt ne sme da se objavi kao poslovni. Otvori `js/config.js`, pronađi `legal:` i upiši:

| Polje | Šta upisuješ |
|---|---|
| `email` (iznad bloka) | pravi poslovni email na tvom domenu (ne Gmail); ovde stižu forme, zahtevi za brisanje podataka i pitanja o pristupačnosti |
| `legal.name` | tvoje puno pravno ime (preduzetnik) ili naziv firme, tačno kao u registru |
| `legal.form` | pravni oblik, npr. „Sole proprietor (preduzetnik)“ ili „d.o.o.“ |
| `legal.address` | adresa registrovanog sedišta (ulica, broj, poštanski broj, grad) |
| `legal.country` | država, npr. „Serbia“ |
| `legal.regNo` | matični broj (MB) |
| `legal.taxId` | PIB |
| `legal.vatId` | PDV broj, samo ako si u sistemu PDV-a (ako nisi, ostavi prazno, red se sakrije) |
| `legal.phone` | broj telefona, nije obavezan (prazno = sakriveno) |
| `legal.responsible` | osoba odgovorna za sadržaj sajta (obično ti) |
| `legal.governingLaw` | npr. „the laws of the Republic of Serbia“ |
| `legal.courts` | npr. „the competent court in Belgrade, Serbia“ |
| `legal.emailProvider` | ko vodi tvoj poslovni mejl (Google Workspace, Proton, Zoho…) |
| `legal.payment` | kako naplaćuješ (Stripe, PayPal, bankovni prenos…) |
| `legal.deposit` | koliki avans se plaća pre početka rada (sada „50%“) |
| `legal.retentionMonths` | koliko meseci čuvaš upite koji nisu postali posao (sada „12“) |
| `legal.updated` | datum poslednje izmene pravnog teksta |
| `bookingUrl` | link za zakazivanje poziva (Calendly i sl.), ako ga imaš; **pre nego što ga staviš, pročitaj 17.5** |

Posle upisa otvori `legal.html` u browseru: nigde ne sme da piše `[not set]` i baner na vrhu mora da nestane. Dok je `email` još `hello@yourdomain.com`, sajt ga tretira kao neupisan i prikazuje crveno `[not set]`.

### 17.3 Odluke koje ti donosiš (i meni ili advokatu kažeš)

1. **Kome prodaješ:** samo firmama (B2B) ili i privatnim licima (potrošačima)? Potrošačima u EU, Velikoj Britaniji i Srbiji pripada pravo odustanka od ugovora na daljinu u roku od 14 dana, uz izuzetke za usluge koje počnu uz njihovu izričitu saglasnost. Pravila u `legal.html` (Terms i Refunds) to pokrivaju, ali advokat treba da potvrdi da odgovaraju tvom načinu naplate.
2. **Pravila otkazivanja i povraćaja:** koliko je avans (50% je u tekstu), šta je nepovratno, šta se vraća ako ti ne isporučiš, koliko krugova izmena je uključeno. Ako ti je model drugačiji, kaži mi i uskladiću tekst.
3. **Coaching „How to earn your first $“:** cena, format (uživo, snimci, grupa), minimalni uzrast 18+, i da ne obećava rezultat. Ne dodaj izjave tipa „zaradićeš X“, a ako koristiš primere zarade, moraju biti tvoji stvarni i označeni kao primer.
4. **AI bot usluga:** kako naplaćuješ (jednokratni setup, mesečna pretplata, trošak po upotrebi) i koji AI provajder se koristi. Za pravog bota klijenta treba ugovor o obradi podataka (DPA) sa klijentom i obaveštenje posetiocima da pričaju sa AI-jem.
5. **Planiraš li analitiku, newsletter, chat widget, mapu, zakazivanje u okviru strane ili pixel za reklame?** Svako od toga menja pravila (vidi 17.5).

### 17.4 Sadržaj koji dodaješ (i pravo da ga koristiš)

- **Portfolio videi:** samo radovi na koje imaš pravo. Za klijentske projekte pismena dozvola klijenta da se prikaže. Ako se u videu vide ljudi, treba njihova saglasnost (ili da ne mogu da se prepoznaju). **Muzika u videima:** samo sa licencom koja dozvoljava javno objavljivanje (royalty-free sa računom o licenci, ili tvoja). Pesma koju si našao na internetu je najčešći razlog da YouTube blokira video ili stigne zahtev za naknadu.
- **YouTube ID-evi** upisuješ u `config.js` samo za videe koje si ti objavio ili za koje imaš dozvolu.
- **Fotografije i ilustracije:** samo svoje ili sa licencom (Unsplash/Pexels licenca je u redu, ali zadrži dokaz). Slike „sa Googlea“ ne.
- **Ime „Cutbyte“:** pre nego što trošiš na logo, vizit karte i reklame, proveri u registru žigova (EUIPO, srpski ZIS, USPTO) i da li je domen/handle slobodan, da ne naletiš na tuđ žig.
- **Izjave o rezultatima, „nagrađivano“, „klijenti kao što su…“:** samo ako je tačno i možeš da dokažeš. Logo klijenta samo uz dozvolu.

### 17.5 Šta MENJA pravila (ne dodaj bez izmena)

Ako dodaš bilo šta od ovoga, sajt više nije „bez kolačića i trećih strana“ i moraš da uradiš tri stvari: (1) dodaš pravi cookie baner sa jednako vidljivim dugmetom „Reject“ koji **ništa ne učitava dok posetilac ne pristane**, (2) ispraviš sekcije Privacy i Cookies u `legal.html` (alat, svrha, rok čuvanja, ko obrađuje podatke), (3) dodaš domen u `_headers`. Najbolje mi javi pa to uradim zajedno:
- analitika (Google Analytics, Meta pixel, Hotjar, TikTok pixel; Plausible i Umami bez kolačića su blaži, ali se i oni navode u tekstu),
- newsletter (Mailchimp i sl.; traži poseban pristanak, nikad uz formu za projekat),
- chat widget, Calendly/Cal.com u okviru strane, Google Maps, reCAPTCHA, Instagram/X feed, YouTube bez „click to load“ zaštite,
- Google Fonts sa Googlea (fontovi su namerno na tvom sajtu; u Nemačkoj je sud već dosudio odštetu posetiocu zato što je sajt učitavao Google Fonts sa Googlea),
- prijava korisnika ili plaćanje na samom sajtu (tada su potrebni i drugi tekstovi i PCI pravila; za početak koristi hostovanu stranicu plaćanja, npr. Stripe Checkout).

### 17.6 Šta mora da pogleda advokat / računovođa

- **Advokat (1 do 3 sata):** `legal.html` u celini, pre svega Terms (ograničenje odgovornosti, nadležnost, rokovi), Refunds (pravo odustanka za potrošače), i da li moraš da imaš predstavnika u EU/UK ako prodaješ tamo, a firma je u Srbiji. Takođe ugovor/predložak ponude koji šalješ klijentima (ovaj sajt ne zamenjuje ugovor).
- **Računovođa:** šta mora da piše na sajtu i fakturama za tvoj pravni oblik, PDV prag, naplata iz inostranstva (Stripe/PayPal), da li se coaching oporezuje drugačije.
- **Netlify:** u nalogu prihvati njihov Data Processing Addendum (DPA) i postavi rok čuvanja poruka iz Forms. Pošto sajt prima podatke Evropljana, a Netlify je američka firma, u Privacy tekstu piše na kom osnovu se podaci prenose; advokat potvrđuje formulaciju.
- **Tvoj email provajder:** isto DPA (Google Workspace i Proton imaju gotove, samo se prihvate u podešavanjima).

### 17.7 Kad sajt radi

- **Zahtev za pristup, ispravku ili brisanje podataka:** stiže na email iz `config.js`. Odgovori u roku od 30 dana (obavezno po GDPR i ZZPL). Obriši poruku iz Netlify Forms, iz mejla i iz bilo koje tabele u kojoj si je čuvao.
- **Curenje podataka** (izgubljen telefon sa mailom klijenata, hakovan nalog): prijavi nadležnom organu u roku od 72 sata (u Srbiji je to Poverenik za informacije od javnog značaja i zaštitu podataka o ličnosti, u EU organ države u kojoj živi osoba, odnosno tvoj). Zato 2FA (poglavlje 8).
- **Pritužbe na pristupačnost:** stižu na isti email, odgovor u roku od 5 radnih dana (tako piše u izjavi o pristupačnosti, drži se toga).
- **Kad menjaš tekst na sajtu:** ne dodaj tvrdnje bez dokaza, ne menjaj cenu/avans/rok otkazivanja bez izmene `legal.html` i novog datuma u `legal.updated`.
- **Stari upiti:** briši ih posle roka iz `legal.retentionMonths` (sada 12 meseci), osim ako su postali ugovor (tada ih čuvaš koliko traži zakon o računovodstvu).
- **Evropski zakon o pristupačnosti (EAA):** mikro firme (manje od 10 zaposlenih i promet do 2 miliona evra) su izuzete za usluge, što će verovatno važiti i za tebe, ali to potvrđuje advokat. Tužbe po američkom zakonu ADA zbog nepristupačnih sajtova postoje, zato je pristupačnost urađena i bez obzira na EAA.

### 17.8 Šta ovaj pregled NE pokriva

Ne mogu da proverim zakone svake države u kojoj imaš klijente; tekst je pisan za EU, UK i Srbiju sa „opštim“ pravilima. Za SAD (države imaju svoja pravila privatnosti, npr. Kalifornija) i druge zemlje pitaj advokata ako tamo imaš veći deo posla. Takođe: ne postoji sajt „bez rizika“. Ovo je urađeno tako da je rizik mali i da imaš dokaz da si se trudio (to se računa kod prijava i kazni).
