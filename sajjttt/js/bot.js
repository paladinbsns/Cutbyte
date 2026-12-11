/* ============================================================
   Cutbyte AI booking assistant: the interactive demo (plain JavaScript, no build step).
   - Mounted into <div data-bot></div> inside a shadow root (styles: css/bot.css).
   - It is a SCRIPTED demo with made-up businesses, so it behaves the same every time.
   - Sample businesses, services, prices and opening hours: the NICHES and BIZ tables below.
   - All wording (English and Serbian): the UI table further down.
   ============================================================ */
(function () {
'use strict';
const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
const CSS_URL = SCRIPT_SRC ? new URL('../css/bot.css', SCRIPT_SRC).href : 'css/bot.css';
const OPTS = { hash: false, lang: 'en', niche: 'barber' };
const MARKUP = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-send" viewBox="0 0 24 24"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
    <symbol id="i-reset" viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></symbol>
    <symbol id="i-move" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-user" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-cal" viewBox="0 0 24 24"><path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-bell" viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-msg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  </defs>
</svg>
<div class="app" id="app" data-view="chat">
  <header class="top">
    <div class="brand">
      <svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#0a1230"/><path d="M14 13 7.5 20 14 27M26 13l6.5 7L26 27" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M17.5 14.5v11l6.5-5.5z" fill="#5ad7ff"/></svg>
      <div><h1 id="t-app">Booking Assistant</h1><p id="t-by">Demo by Cutbyte</p></div>
    </div>
    <div class="controls">
      <div class="seg" id="niche-seg" role="group" aria-label="Business type">
        <button type="button" data-niche="barber" aria-pressed="true">Barbershop</button>
        <button type="button" data-niche="dental" aria-pressed="false">Dental clinic</button>
        <button type="button" data-niche="auto" aria-pressed="false">Auto service</button>
      </div>
      <div class="seg" id="lang-seg" role="group" aria-label="Language">
        <button type="button" data-lang="en" aria-pressed="true">EN</button>
        <button type="button" data-lang="sr" aria-pressed="false">SR</button>
      </div>
    </div>
  </header>

  <main class="grid">
    <section class="pane pane-chat" aria-labelledby="h-chat">
      <div class="pane-head">
        <h2 id="h-chat">What the client sees</h2>
        <div class="actions">
          <button type="button" class="btn" id="btn-play"><svg aria-hidden="true"><use href="#i-play"/></svg><span>Play an example</span></button>
          <button type="button" class="btn" id="btn-call"><svg aria-hidden="true"><use href="#i-phone"/></svg><span>Simulate a missed call</span></button>
        </div>
      </div>
      <div class="panel">
        <div class="phone-head">
          <div class="avatar" id="avatar" aria-hidden="true">SC</div>
          <div class="who"><strong id="biz-name">Sharp Cuts Barbershop</strong><small id="biz-sub">Booking assistant</small></div>
          <span class="channel" id="channel">Website chat</span>
        </div>
        <div class="callstrip" id="callstrip" hidden></div>
        <div class="msgs" id="msgs" role="log" aria-live="polite" tabindex="0"></div>
        <div class="chips" id="chips"></div>
        <form class="composer" id="composer" autocomplete="off">
          <label class="sr-only" for="msg-in" id="lbl-in">Message</label>
          <input id="msg-in" name="msg" type="text" maxlength="160" placeholder="Type a message…" enterkeyhint="send">
          <button type="submit" class="send" id="btn-send" aria-label="Send"><svg aria-hidden="true"><use href="#i-send"/></svg></button>
        </form>
      </div>
    </section>

    <section class="pane pane-owner" aria-labelledby="h-owner">
      <div class="pane-head">
        <h2 id="h-owner">What the owner sees</h2>
        <div class="actions">
          <button type="button" class="btn" id="btn-reset"><svg aria-hidden="true"><use href="#i-reset"/></svg><span>Start over</span></button>
        </div>
      </div>
      <div class="panel" id="owner-panel">
        <div class="tabs" role="tablist" id="tablist">
          <button type="button" class="tab" role="tab" id="tab-b-agenda" data-tab="agenda" aria-selected="true" aria-controls="tab-agenda">Agenda</button>
          <button type="button" class="tab" role="tab" id="tab-b-feed" data-tab="feed" aria-selected="false" aria-controls="tab-feed">Activity</button>
          <button type="button" class="tab" role="tab" id="tab-b-stats" data-tab="stats" aria-selected="false" aria-controls="tab-stats">Results</button>
        </div>
        <div class="tabpane" id="tab-agenda" role="tabpanel" aria-labelledby="tab-b-agenda">
          <div class="days" id="days" role="group" aria-label="Day"></div>
          <div class="rows" id="agenda"></div>
        </div>
        <div class="tabpane" id="tab-feed" role="tabpanel" aria-labelledby="tab-b-feed" hidden>
          <ul class="feed" id="feed"></ul>
        </div>
        <div class="tabpane" id="tab-stats" role="tabpanel" aria-labelledby="tab-b-stats" hidden>
          <div class="stats" id="stats"></div>
          <p class="hint" id="stats-hint"></p>
        </div>
      </div>
    </section>
  </main>

  <p class="note" id="note"><span class="n-l"></span><span class="n-s"></span></p>

  <nav class="tabbar" id="tabbar" aria-label="View">
    <button type="button" data-view="chat" aria-pressed="true"><span>Client chat</span></button>
    <button type="button" data-view="owner" aria-pressed="false"><span>Owner view</span><b class="dot" id="owner-dot" hidden>0</b></button>
  </nav>
</div>
`;

/* ---------- sample businesses (all names, prices and addresses are made up) ---------- */
const NICHES = {
  barber: { base: { en: 285, sr: 33500 }, hours: { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 15] }, svc: [
    { id: 'cut', dur: 30, v: { en: 15, sr: 1800 }, n: { en: 'Haircut', sr: 'Šišanje' }, kw: ['haircut', 'hair cut', 'cut$', 'fade', 'buzz', 'sisan', 'sisat', 'frizur', 'makaz', 'masin'] },
    { id: 'beard', dur: 30, v: { en: 10, sr: 1200 }, n: { en: 'Beard trim', sr: 'Sređivanje brade' }, kw: ['beard', 'shave', 'shaping', 'brad', 'brij'] },
    { id: 'combo', dur: 60, v: { en: 22, sr: 2600 }, n: { en: 'Haircut + beard', sr: 'Šišanje + brada' }, kw: ['combo', 'kombo', 'both$', 'oba$'] },
    { id: 'kids', dur: 30, v: { en: 12, sr: 1400 }, n: { en: 'Kids haircut', sr: 'Dečije šišanje' }, kw: ['kid', 'child', 'boy$', 'son$', 'deca$', 'dete$', 'decij', 'decak', 'sinu', 'sina$', 'sin$', 'klinac'] }
  ] },
  dental: { base: { en: 910, sr: 106000 }, hours: { 0: null, 1: [8, 16], 2: [8, 16], 3: [8, 16], 4: [8, 16], 5: [8, 16], 6: null }, svc: [
    { id: 'check', dur: 60, v: { en: 45, sr: 5000 }, n: { en: 'Check-up and cleaning', sr: 'Pregled i čišćenje' }, kw: ['check up', 'checkup', 'cleaning', 'clean$', 'routine', 'scaling', 'pregled', 'ciscen', 'kamenac', 'kontrol', 'higijen'] },
    { id: 'pain', dur: 30, v: { en: 25, sr: 3000 }, n: { en: 'Tooth pain (urgent)', sr: 'Zubobolja (hitno)' }, kw: ['pain', 'hurt', 'ache', 'aching', 'urgent', 'emergency', 'swollen', 'swelling', 'bol$', 'boli$', 'bolan', 'bolu$', 'hitno', 'zubobolj', 'otok', 'slomi'] },
    { id: 'fill', dur: 60, v: { en: 50, sr: 6000 }, n: { en: 'Filling', sr: 'Plomba' }, kw: ['filling', 'cavity', 'cavities', 'decay', 'plomb', 'karijes', 'rupa$'] },
    { id: 'white', dur: 90, v: { en: 150, sr: 17000 }, n: { en: 'Whitening', sr: 'Izbeljivanje' }, kw: ['whiten', 'bleach', 'beljen', 'izbelj'] }
  ] },
  auto: { base: { en: 1480, sr: 173000 }, hours: { 0: null, 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [8, 13] }, svc: [
    { id: 'oil', dur: 60, v: { en: 60, sr: 7000 }, n: { en: 'Oil change', sr: 'Zamena ulja' }, kw: ['oil', 'lube', 'ulj'] },
    { id: 'tires', dur: 30, v: { en: 25, sr: 3000 }, n: { en: 'Tire swap', sr: 'Zamena guma' }, kw: ['tire', 'tyre', 'wheel', 'seasonal', 'winter', 'gum', 'tocak', 'tocka', 'felne', 'felna', 'zimsk', 'letnj'] },
    { id: 'brakes', dur: 60, v: { en: 30, sr: 3500 }, n: { en: 'Brake check', sr: 'Provera kočnica' }, kw: ['brake', 'kocn', 'plocic', 'disk'] },
    { id: 'full', dur: 120, v: { en: 180, sr: 21000 }, n: { en: 'Full service', sr: 'Veliki servis' }, kw: ['full service', 'major service', 'annual', 'big service', 'complete service', 'veliki servis', 'redovn', 'kompletan servis', 'godisnj', 'full$'] }
  ] }
};
const BIZ = {
  barber: { en: { name: 'Sharp Cuts Barbershop', label: 'Barbershop', owner: 'Tony', addr: '12 Demo Street, first floor', ini: 'SC' }, sr: { name: 'Berbernica Oštar Rez', label: 'Berbernica', owner: 'Tony', addr: 'Demo ulica 12, prvi sprat', ini: 'OR' } },
  dental: { en: { name: 'Bright Smile Dental', label: 'Dental clinic', owner: 'Dr. Miller', addr: '4 Demo Square', ini: 'BS' }, sr: { name: 'Stomatološka ordinacija Osmeh', label: 'Stomatologija', owner: 'dr Miller', addr: 'Demo trg 4', ini: 'SO' } },
  auto: { en: { name: 'Quick Wheels Auto Service', label: 'Auto service', owner: 'Dave', addr: '27 Demo Road', ini: 'QW' }, sr: { name: 'Auto servis Brzi Točak', label: 'Auto servis', owner: 'Dave', addr: 'Demo put 27', ini: 'BT' } }
};
const NUM = { en: '+1 (555) ••• 0207', sr: '+381 64 ••• 207' };
const CLIENTS = ['Mike P.', 'Emma S.', 'Jake M.', 'Jessica K.', 'Tyler D.', 'Emily R.', 'Ryan V.', 'Ashley J.', 'Ethan B.', 'Sarah T.', 'Chris N.', 'Megan Z.'];
const MONTHS = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], sr: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'] };
const WD = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], sr: ['ned', 'pon', 'uto', 'sre', 'čet', 'pet', 'sub'] };
const WDF = { en: ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'], sr: ['nedelju', 'ponedeljak', 'utorak', 'sredu', 'četvrtak', 'petak', 'subotu'] };
const AUTOPLAY = {
  barber: { en: 'Hi, can I get a haircut tomorrow afternoon?', sr: 'Zdravo, mogu li sutra popodne na šišanje?' },
  dental: { en: 'Hello, I have a toothache. Can I come tomorrow afternoon?', sr: 'Dobar dan, boli me zub. Mogu li sutra popodne?' },
  auto: { en: 'Hi, I need an oil change tomorrow afternoon', sr: 'Zdravo, treba mi zamena ulja sutra popodne' }
};

/* ---------- texts ---------- */
const UI = {
  en: {
    app: 'Booking Assistant', by: 'Demo by Cutbyte', nicheL: 'Business type', langL: 'Language',
    clientH: 'What the client sees', ownerH: 'What the owner sees',
    play: 'Play an example', stop: 'Stop example', call: 'Simulate a missed call', reset: 'Start over',
    ph: 'Type a message…', send: 'Send', msgL: 'Message',
    sub: 'Booking assistant · replies in seconds', chWeb: 'Website chat', chSms: 'Text message',
    tAgenda: 'Agenda', tFeed: 'Activity', tStats: 'Results', vChat: 'Client chat', vOwner: 'Owner view',
    free: 'Free', closed: 'Closed', today: 'Today', tomorrow: 'Tomorrow', cnt: (n) => n + (n === 1 ? ' booking' : ' bookings'),
    bAssist: 'Booked by assistant', bMissed: 'Won back from a missed call', bHand: 'Entered by hand', none: 'Nothing booked for this day yet.',
    st: { conv: 'Conversations answered', book: 'Bookings made by the assistant', won: 'Missed calls won back', time: 'Phone time saved', value: 'Booked value', hand: 'Handed to the owner', sample: 'Sample week plus this session. The numbers change as you chat.' },
    ringT: 'Incoming call', ringS: (n) => n + ' · the owner is with a client', missT: 'Missed call', missS: (n) => n + ' · text-back sent',
    chip: { book: 'Book an appointment', prices: 'Prices', hours: 'Opening hours', manage: 'Cancel or move a booking', human: 'Talk to a person', yes: 'Yes, confirm', change: 'No, another time', yesCancel: 'Yes, cancel it', keep: 'Keep it', moveIt: 'Move it', cancelIt: 'Cancel it' },
    fd: {
      missed: (a) => `Missed call from ${a.num}. The assistant texted back right away.`,
      booking: (a) => `New booking: ${a.name}, ${a.svc}, ${a.when}.`,
      won: (a) => `New booking: ${a.name}, ${a.svc}, ${a.when}. A missed call turned into a client.`,
      moved: (a) => `Booking moved: ${a.name}, ${a.svc}, now ${a.when}.`,
      cancelled: (a) => `Booking cancelled: ${a.name}, ${a.svc}, ${a.when}. The time is free again.`,
      handoff: () => 'A client asked to talk to a person.',
      reminder: (a) => `Reminder scheduled for ${a.name}, ${a.when}.`,
      info: (a) => `Answered a question about ${a.topic}.`
    },
    needs: 'Needs your reply', topics: { hours: 'opening hours', price: 'prices', addr: 'the address' },
    pushL: 'Owner’s phone',
    push: { booking: (a) => `New booking · ${a.name}, ${a.svc}, ${a.when}`, moved: (a) => `Booking moved · ${a.name}, ${a.when}`, cancelled: (a) => `Booking cancelled · ${a.name}, ${a.when}`, missed: (a) => `Missed call · ${a.num} · text-back sent`, handoff: () => 'A client wants to talk to you' },
    note: 'Demo with made-up businesses and sample data. The replies here are scripted. The live assistant uses an AI model connected to the real calendar and to the channels the business already uses.',
    noteS: 'Demo with made-up businesses and scripted replies. The live assistant uses an AI model.',
    bot: {
      greet: (b) => `Hi! This is ${b}. I'm the booking assistant: I can book, move or cancel an appointment and answer questions about prices and opening hours.`,
      textback: (b) => `Hi! Sorry we missed your call, we're with a client right now. This is the booking assistant of ${b}. Shall I find you a time?`,
      askSvc: 'What would you like to book?', askDay: 'Which day suits you?',
      askTime: (d) => `These times are free for ${d}. Pick one or type your own.`,
      taken: (t, d) => `${t} is taken for ${d}. The closest free times:`,
      noSlots: (d) => `There is nothing free for ${d}. Shall we try another day?`,
      closedDay: (w) => `We're closed on ${w}. Which other day suits you?`,
      askName: 'Got it. What name should I put the booking under?',
      confirm: (x) => `${x.svc}\n${x.when}\nName: ${x.name}\nShall I confirm?`,
      booked: (x) => `Done, you're booked.\n${x.svc}\n${x.when}\nI'll send a reminder before your visit. If plans change, just write to me here.`,
      movedOk: (x) => `Done, your booking is moved.\n${x.svc}\n${x.when}`,
      noBooking: "I can't find an upcoming booking on this number. Would you like to book one?",
      manageQ: (x) => `You have a booking: ${x}. Would you like to cancel it or move it?`,
      cancelQ: (x) => `Cancel ${x}?`,
      cancelled: 'Your booking is cancelled and the time is free again. Anything else I can do?',
      keep: 'No problem, your booking stays as it is.',
      abort: "No problem, I've stopped here. Anything else I can do?",
      which: 'Which booking do you mean?',
      handoff: (o) => `Of course. I've passed your message to ${o}, who will write back here as soon as they're free. I can still help with bookings meanwhile.`,
      hours: (h) => `We're open:\n${h}`, prices: (l) => `Our services:\n${l}`, addr: (a) => `You'll find us at ${a}.`,
      thanks: "You're welcome! See you soon.",
      unknown: "I'm not sure I got that. I can book, move or cancel an appointment and answer questions about prices and opening hours.",
      unknown2: "Sorry, I still can't help with that one. Shall I pass it to a person?",
      changeMind: 'No problem, nothing is booked. Pick another time:'
    }
  },
  sr: {
    app: 'Asistent za zakazivanje', by: 'Demo · Cutbyte', nicheL: 'Vrsta firme', langL: 'Jezik',
    clientH: 'Šta vidi klijent', ownerH: 'Šta vidi vlasnik',
    play: 'Pusti primer', stop: 'Zaustavi primer', call: 'Simuliraj propušten poziv', reset: 'Počni ispočetka',
    ph: 'Napišite poruku…', send: 'Pošalji', msgL: 'Poruka',
    sub: 'Asistent za zakazivanje · odgovara za par sekundi', chWeb: 'Chat sa sajta', chSms: 'SMS poruka',
    tAgenda: 'Raspored', tFeed: 'Aktivnost', tStats: 'Rezultati', vChat: 'Chat klijenta', vOwner: 'Pogled vlasnika',
    free: 'Slobodno', closed: 'Zatvoreno', today: 'Danas', tomorrow: 'Sutra', cnt: (n) => n + (n === 1 ? ' termin' : ' termina'),
    bAssist: 'Zakazao asistent', bMissed: 'Vraćen posle propuštenog poziva', bHand: 'Upisano ručno', none: 'Za ovaj dan još nema termina.',
    st: { conv: 'Odgovorenih razgovora', book: 'Termina zakazao asistent', won: 'Vraćenih propuštenih poziva', time: 'Ušteđeno vreme na telefonu', value: 'Vrednost zakazanih termina', hand: 'Prosleđeno vlasniku', sample: 'Primer nedelje plus ova sesija. Brojevi se menjaju dok razgovarate.' },
    ringT: 'Dolazni poziv', ringS: (n) => n + ' · vlasnik je sa klijentom', missT: 'Propušten poziv', missS: (n) => n + ' · poslata poruka',
    chip: { book: 'Zakaži termin', prices: 'Cene', hours: 'Radno vreme', manage: 'Otkaži ili pomeri termin', human: 'Razgovor sa osobom', yes: 'Da, potvrdi', change: 'Ne, drugo vreme', yesCancel: 'Da, otkaži', keep: 'Zadrži termin', moveIt: 'Pomeri', cancelIt: 'Otkaži' },
    fd: {
      missed: (a) => `Propušten poziv sa broja ${a.num}. Asistent je odmah poslao poruku.`,
      booking: (a) => `Novi termin: ${a.name}, ${a.svc}, ${a.when}.`,
      won: (a) => `Novi termin: ${a.name}, ${a.svc}, ${a.when}. Propušten poziv pretvoren u klijenta.`,
      moved: (a) => `Termin pomeren: ${a.name}, ${a.svc}, sada ${a.when}.`,
      cancelled: (a) => `Termin otkazan: ${a.name}, ${a.svc}, ${a.when}. Vreme je ponovo slobodno.`,
      handoff: () => 'Klijent traži razgovor sa osobom.',
      reminder: (a) => `Podsetnik zakazan za ${a.name}, ${a.when}.`,
      info: (a) => `Odgovoreno na pitanje: ${a.topic}.`
    },
    needs: 'Čeka vaš odgovor', topics: { hours: 'radno vreme', price: 'cene', addr: 'adresa' },
    pushL: 'Telefon vlasnika',
    push: { booking: (a) => `Novi termin · ${a.name}, ${a.svc}, ${a.when}`, moved: (a) => `Termin pomeren · ${a.name}, ${a.when}`, cancelled: (a) => `Termin otkazan · ${a.name}, ${a.when}`, missed: (a) => `Propušten poziv · ${a.num} · poruka poslata`, handoff: () => 'Klijent želi da razgovara sa vama' },
    note: 'Demo sa izmišljenim firmama i primer podacima. Odgovori ovde su unapred pripremljeni. Pravi asistent koristi AI model povezan sa pravim kalendarom i kanalima koje firma već koristi.',
    noteS: 'Demo sa izmišljenim firmama i pripremljenim odgovorima. Pravi asistent koristi AI model.',
    bot: {
      greet: (b) => `Zdravo, ovde ${b}. Ja sam asistent za zakazivanje: mogu da zakažem, pomerim ili otkažem termin i da odgovorim na pitanja o cenama i radnom vremenu.`,
      textback: (b) => `Zdravo! Izvinite što nismo stigli da se javimo, trenutno smo sa klijentom. Ovde asistent za zakazivanje (${b}). Da vam nađem termin?`,
      askSvc: 'Šta želite da zakažete?', askDay: 'Koji dan vam odgovara?',
      askTime: (d) => `Evo slobodnih termina za ${d}. Izaberite jedan ili upišite svoj.`,
      taken: (t, d) => `${t} je zauzeto za ${d}. Najbliži slobodni termini:`,
      noSlots: (d) => `Za ${d} nema slobodnih termina. Da probamo drugi dan?`,
      closedDay: (w) => `U ${w} ne radimo. Koji drugi dan vam odgovara?`,
      askName: 'Važi. Na koje ime da upišem termin?',
      confirm: (x) => `${x.svc}\n${x.when}\nIme: ${x.name}\nDa potvrdim?`,
      booked: (x) => `Gotovo, termin je zakazan.\n${x.svc}\n${x.when}\nPoslaću vam podsetnik pre dolaska. Ako se planovi promene, samo mi pišite ovde.`,
      movedOk: (x) => `Gotovo, termin je pomeren.\n${x.svc}\n${x.when}`,
      noBooking: 'Ne vidim nadolazeći termin za ovaj broj. Da zakažemo novi?',
      manageQ: (x) => `Imate termin: ${x}. Da ga otkažem ili da ga pomerim?`,
      cancelQ: (x) => `Da otkažem termin: ${x}?`,
      cancelled: 'Termin je otkazan i vreme je ponovo slobodno. Mogu li još nešto da uradim?',
      keep: 'U redu, termin ostaje kakav je.',
      abort: 'U redu, prekidam ovde. Mogu li još nešto da uradim?',
      which: 'Koji termin mislite?',
      handoff: (o) => `Naravno. Prosledio sam poruku: ${o} će vam se javiti ovde čim se oslobodi. Do tada mogu da pomognem oko zakazivanja.`,
      hours: (h) => `Radno vreme:\n${h}`, prices: (l) => `Usluge i cene:\n${l}`, addr: (a) => `Nalazimo se na adresi: ${a}.`,
      thanks: 'Nema na čemu! Vidimo se.',
      unknown: 'Nisam siguran da sam razumeo. Mogu da zakažem, pomerim ili otkažem termin i da odgovorim na pitanja o cenama i radnom vremenu.',
      unknown2: 'Izvinite, ni dalje ne mogu da pomognem oko toga. Da prosledim poruku osobi?',
      changeMind: 'U redu, ništa nije zakazano. Izaberite drugo vreme:'
    }
  }
};

/* ---------- state and helpers ---------- */
let ROOT = document;   // becomes the shadow root in mount()
const $ = (s, r) => (r || ROOT).querySelector(s);
const $$ = (s, r) => Array.from((r || ROOT).querySelectorAll(s));
const S = { lang: 'en', niche: 'barber', bookings: [], feed: [], stats: { conv: 0, hand: 0 }, chat: null, tab: 'agenda', view: 'chat', day: null, unseen: { agenda: 0, feed: 0 }, queue: [], busy: false, play: null, seq: 0, chips: [] };
const N = () => NICHES[S.niche];
const B = () => BIZ[S.niche][S.lang];
const U = () => UI[S.lang];
const svcOf = (id) => N().svc.find((s) => s.id === id);
const svcName = (id) => svcOf(id).n[S.lang];
const pad = (n) => (n < 10 ? '0' : '') + n;
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromIso = (s) => { const p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
const dOff = (s) => Math.round((fromIso(s) - today0()) / 864e5);
const k24 = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const fmtT = (m) => { if (S.lang === 'sr') return k24(m); const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + pad(m % 60) + ' ' + (h < 12 ? 'AM' : 'PM'); };
const fmtR = (a, z) => { if (S.lang === 'sr') return fmtT(a) + '–' + fmtT(z); const x = fmtT(a), y = fmtT(z); return x.slice(-2) === y.slice(-2) ? x.slice(0, -3) + '–' + y : x + '–' + y; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const durS = (m) => (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min');
const money = (v) => (S.lang === 'sr' ? v.toLocaleString('de-DE') + ' RSD' : '$' + v.toLocaleString('en-US'));
const shortD = (s) => { const d = fromIso(s); return S.lang === 'sr' ? WD.sr[d.getDay()] + ' ' + d.getDate() + '. ' + MONTHS.sr[d.getMonth()] : WD.en[d.getDay()] + ', ' + MONTHS.en[d.getMonth()] + ' ' + d.getDate(); };
const relD = (s) => { const o = dOff(s); return o === 0 ? U().today : o === 1 ? U().tomorrow : ''; };
const dl = (s) => { const o = dOff(s); return o === 0 ? (S.lang === 'sr' ? 'danas' : 'today') : o === 1 ? (S.lang === 'sr' ? 'sutra' : 'tomorrow') : shortD(s); };
const when = (s, m) => { const r = relD(s); return (r ? r + ' · ' : '') + shortD(s) + ' · ' + fmtT(m); };
const titleCase = (s) => s.replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const initials = (s) => s.split(/\s+/).filter((w) => /^\p{Lu}/u.test(w)).slice(0, 2).map((w) => w[0]).join('') || s.slice(0, 2).toUpperCase();

function hoursLines() {
  const order = [1, 2, 3, 4, 5, 6, 0], H = N().hours, out = [];
  const same = (a, b) => (!a && !b) || (a && b && a[0] === b[0] && a[1] === b[1]);
  let i = 0;
  while (i < 7) {
    const h = H[order[i]]; let j = i;
    while (j + 1 < 7 && same(H[order[j + 1]], h)) j++;
    const a = WD[S.lang][order[i]], b = WD[S.lang][order[j]];
    out.push((i === j ? a : a + '–' + b) + ': ' + (h ? fmtR(h[0] * 60, h[1] * 60) : U().closed.toLowerCase()));
    i = j + 1;
  }
  return out.join('\n');
}
const priceLines = () => N().svc.map((s) => s.n[S.lang] + ' · ' + durS(s.dur) + ' · ' + money(s.v[S.lang])).join('\n');

/* ---------- calendar ---------- */
const hoursOf = (s) => N().hours[fromIso(s).getDay()];
const active = () => S.bookings.filter((b) => b.status === 'booked');
const byDay = (s, ignore) => active().filter((b) => b.date === s && b.id !== ignore).sort((a, b) => a.start - b.start);
const endOf = (b) => b.start + svcOf(b.svc).dur;
function freeStarts(s, svcId, ignore) {
  const h = hoursOf(s); if (!h) return [];
  const dur = svcOf(svcId).dur, lo = h[0] * 60, hi = h[1] * 60, floor = dOff(s) === 0 ? nowMin() + 30 : -1, bk = byDay(s, ignore), out = [];
  for (let t = lo; t + dur <= hi; t += 30) {
    if (t < floor) continue;
    if (bk.some((b) => b.start < t + dur && endOf(b) > t)) continue;
    out.push(t);
  }
  return out;
}
function openDays(n, svcId, ignore) {
  const id = svcId || N().svc.slice().sort((a, b) => a.dur - b.dur)[0].id, out = [];
  for (let o = 0; o < 21 && out.length < n; o++) {
    const s = iso(addDays(today0(), o));
    if (hoursOf(s) && freeStarts(s, id, ignore).length) out.push(s);
  }
  return out;
}
function seedBookings() {
  S.bookings = []; let seed = 7 + S.niche.length * 13;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let o = 0; o < 6; o++) {
    const s = iso(addDays(today0(), o)), h = hoursOf(s); if (!h) continue;
    let t = h[0] * 60;
    while (t < h[1] * 60) {
      if (rnd() < 0.5) {
        const sv = N().svc[Math.floor(rnd() * N().svc.length)], nm = CLIENTS[Math.floor(rnd() * CLIENTS.length)];
        if (t + sv.dur <= h[1] * 60) { S.bookings.push({ id: 's' + (S.seq++), date: s, start: t, svc: sv.id, name: nm, src: 'hand', status: 'booked' }); t += sv.dur; continue; }
      }
      t += 30;
    }
  }
}
function seedFeed() {
  const t1 = iso(addDays(today0(), 1)), first = N().svc[0].id;
  S.feed = [
    { k: 'missed', m: 8 * 60 + 41, a: {} },
    { k: 'booking', m: 8 * 60 + 12, a: { name: 'Emma S.', svc: first, date: t1, min: 14 * 60 } },
    { k: 'info', m: 7 * 60 + 55, a: { topic: 'price' } }
  ];
}

/* ---------- reading what the client typed ---------- */
const KW = {
  human: ['human', 'real person', 'a person', 'someone', 'agent$', 'operator', 'owner', 'manager', 'speak to', 'speak with', 'talk to', 'call me', 'covek', 'osob', 'operater', 'vlasnik', 'menadzer', 'razgovar', 'nazovite', 'pozovite', 'zovite'],
  cancel: ['cancel', 'call off', 'otkaz', 'ponist', 'necu moci', 'ne mogu da dodjem', 'ne mogu doci', 'cant make it', 'cannot make it'],
  resched: ['reschedule', 'move my', 'move it', 'move the', 'change my', 'pomer', 'prebac', 'promeni termin', 'promena termina'],
  hours: ['hours', 'open$', 'opening', 'closing', 'close$', 'closed$', 'working time', 'radno vreme', 'radite', 'otvoren', 'otvarate', 'zatvoren', 'zatvarate', 'do kad', 'kad radite', 'kada radite'],
  price: ['price', 'cost', 'how much', 'pricing', 'rate$', 'rates$', 'services', 'what do you', 'cena', 'cene', 'cenu', 'cenovnik', 'koliko kosta', 'kosta', 'koliko je', 'usluge', 'sta radite', 'sta nudite'],
  addr: ['address', 'where are you', 'where is', 'location', 'parking', 'directions', 'find you', 'adres', 'gde ste', 'gde se nalaz', 'lokacij', 'kako do vas', 'gde je'],
  thanks: ['thank', 'thx', 'cheers', 'hvala', 'fala$', 'zahvaljujem'],
  greet: ['hi$', 'hello', 'hey$', 'good morning', 'good afternoon', 'good evening', 'zdravo', 'cao$', 'dobar dan', 'dobro jutro', 'dobro vece', 'pozdrav', 'ej$', 'hej$'],
  book: ['book', 'appointment', 'reserve', 'reservation', 'schedule', 'slot', 'availab', 'free time', 'come in', 'need a', 'id like', 'i would like', 'want a', 'looking for', 'zakaz', 'termin', 'rezerv', 'slobod', 'imate li', 'mogu li', 'zelim', 'hteo bih', 'htela bih', 'trebao bih', 'treba mi', 'bukir']
};
const reCache = {};
function has(t, stems) {
  return stems.some((st) => {
    let re = reCache[st];
    if (!re) { const end = st.endsWith('$'), core = (end ? st.slice(0, -1) : st).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); re = reCache[st] = new RegExp('(^|\\s)' + core + (end ? '(?=\\s|$|[.:])' : '')); }
    return re.test(t);
  });
}
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj').replace(/[’']/g, '').replace(/[^a-z0-9:.+\s]/g, ' ').replace(/\s+/g, ' ').trim();
const bareHour = (h) => (h >= 1 && h <= 7 ? (h + 12) * 60 : h >= 8 && h <= 23 ? h * 60 : null);
function parseTime(t, bare) {
  let m;
  if ((m = t.match(/(?:^|\s)(\d{1,2})[:.](\d{2})(?:\s?(am|pm))?(?=\s|$)/))) {
    let h = +m[1]; const mi = +m[2];
    if (m[3] === 'pm' && h < 12) h += 12; if (m[3] === 'am' && h === 12) h = 0;
    if (h < 24 && mi < 60) return h * 60 + mi;
  }
  if ((m = t.match(/(?:^|\s)(\d{1,2})\s?(am|pm)(?=\s|$)/))) {
    let h = +m[1];
    if (h >= 1 && h <= 12) { if (m[2] === 'pm' && h < 12) h += 12; if (m[2] === 'am' && h === 12) h = 0; return h * 60; }
  }
  if ((m = t.match(/(?:^|\s)(?:at|u|oko|za|kod|from|around|by)\s(\d{1,2})(?:\s?(?:h|casova|sati|sat|oclock))?(?=\s|$)/))) return bareHour(+m[1]);
  if ((m = t.match(/(?:^|\s)(\d{1,2})\s?(?:h|casova|sati|sat|oclock)(?=\s|$)/))) return bareHour(+m[1]);
  if (bare && (m = t.match(/^(\d{1,2})$/))) return bareHour(+m[1]);
  return null;
}
function parse(raw, awaitTime) {
  const t = norm(raw), f = { raw };
  const short = t.split(' ').length <= 4;
  if (short && /^(yes|yeah|yep|yup|ok|okay|sure|confirm|correct|da|moze|vazi|potvrdi|tacno|naravno|u redu)(\s|$|[!.])/.test(t)) f.yn = 'yes';
  else if (short && /^(no|nope|nah|dont|ne|nemoj|odustani|nista)(\s|$|[!.])/.test(t)) f.yn = 'no';
  for (const k of ['human', 'cancel', 'resched', 'hours', 'price', 'addr']) if (has(t, KW[k])) { f.intent = k; break; }
  f.wantsBook = has(t, KW.book);
  if (!f.intent) f.intent = has(t, KW.thanks) ? 'thanks' : f.wantsBook ? 'book' : has(t, KW.greet) ? 'greet' : null;
  const ms = N().svc.filter((s) => has(t, s.kw)).map((s) => s.id);
  if (ms.length) f.svc = ms.includes('kids') ? 'kids' : (ms.includes('cut') && ms.includes('beard') && N().svc.some((s) => s.id === 'combo')) ? 'combo' : ms[0];
  const T0 = today0(); let off = null;
  if (has(t, ['prekosutra', 'day after tomorrow'])) off = 2;
  else if (has(t, ['today', 'tonight', 'danas', 'veceras'])) off = 0;
  else if (has(t, ['tomorrow', 'tmrw', 'tmr$', 'sutra'])) off = 1;
  else {
    const names = [['sunday', 'nedelj'], ['monday', 'ponedelj'], ['tuesday', 'utor'], ['wednesday', 'sred'], ['thursday', 'cetvrt'], ['friday', 'petak', 'petk'], ['saturday', 'subot']];
    for (let i = 0; i < 7; i++) if (has(t, names[i])) { off = (i - T0.getDay() + 7) % 7; if (off === 0 && has(t, ['next', 'sledec', 'naredn'])) off = 7; break; }
  }
  if (off !== null) f.day = iso(addDays(T0, off));
  const tm = parseTime(t, awaitTime); if (tm !== null) f.time = tm;
  if (has(t, ['morning', 'ujutru', 'jutro', 'prepodne', 'pre podne'])) f.period = 'am';
  else if (has(t, ['afternoon', 'popodne', 'poslepodne', 'posle podne'])) f.period = 'pm';
  else if (has(t, ['evening', 'tonight', 'vece', 'vecer'])) f.period = 'eve';
  return f;
}
function parseName(raw, awaiting) {
  const explicit = raw.match(/(?:my name is|names|ime mi je|moje ime je|zovem se|ja se zovem)\s+([\p{L}'’-]+(?:\s+[\p{L}'’-]+)?)/iu);
  const loose = awaiting && raw.match(/(?:i am|i'm|im|it's|its|this is|ja sam)\s+([\p{L}'’-]+(?:\s+[\p{L}'’-]+)?)/iu);
  const m = explicit || loose;
  if (m) return titleCase(m[1].trim());
  const r = raw.trim();
  if (awaiting && /^[\p{L}][\p{L}'’.\- ]{1,30}$/u.test(r) && r.split(/\s+/).length <= 3) return titleCase(r);
  return null;
}

/* ---------- the assistant: what it says and does ---------- */
const FAST = !!window.__FAST;
const later = (fn, ms) => { const id = setTimeout(() => { S.timers = S.timers.filter((x) => x !== id); fn(); }, FAST ? Math.min(ms, 20) : ms); S.timers.push(id); return id; };
S.timers = [];
function newChat() { S.chat = { flow: null, await: null, slots: {}, unknown: 0, origin: 'chat', channel: 'web', counted: false, pickMode: null }; }

/* outgoing queue: typing dots, then the message; chips appear after the last one */
function bot(text, chips) {
  S.queue.push({ text, chips: chips || [] });
  pump();
}
function pump() {
  if (S.busy || !S.queue.length) return;
  S.busy = true;
  const item = S.queue.shift();
  showTyping();
  later(() => {
    hideTyping();
    if (item.text) addMsg('bot', item.text);
    S.busy = false;
    if (S.queue.length) { setChips([]); pump(); } else { setChips(item.chips); afterBot(); }
  }, item.text ? Math.min(1000, 420 + item.text.length * 7) : 200);
}
const mainChips = () => [
  { label: U().chip.book, f: { intent: 'book' } }, { label: U().chip.prices, f: { intent: 'price' } },
  { label: U().chip.hours, f: { intent: 'hours' } }, { label: U().chip.manage, f: { intent: 'manage' } }, { label: U().chip.human, f: { intent: 'human' } }
];
const svcChips = () => N().svc.map((s) => ({ label: s.n[S.lang] + ' · ' + money(s.v[S.lang]), f: { svc: s.id } }));
const dayLabel = (d) => relD(d) || shortD(d);
const dayChips = (svcId) => openDays(4, svcId, S.chat.slots.id).map((d) => ({ label: dayLabel(d), f: { day: d } }));
const timeChips = (a) => a.map((m) => ({ label: fmtT(m), f: { time: m } }));
const spread = (l, n) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.round((i * (l.length - 1)) / (n - 1))]));
const filterPeriod = (l, p) => { const r = !p ? l : l.filter((t) => (p === 'am' ? t < 720 : p === 'pm' ? t >= 720 && t < 1020 : t >= 1020)); return r.length ? r : l; };
const nearest = (l, t, n) => l.slice().sort((a, b) => Math.abs(a - t) - Math.abs(b - t)).slice(0, n).sort((a, b) => a - b);
const descr = (b) => svcName(b.svc) + ', ' + when(b.date, b.start);
const myBookings = () => active().filter((b) => b.mine && (dOff(b.date) > 0 || (dOff(b.date) === 0 && b.start >= nowMin()))).sort((a, b) => (a.date + k24(a.start) < b.date + k24(b.start) ? -1 : 1));
const idleReset = () => { const c = S.chat; c.flow = null; c.await = null; c.slots = {}; c.pickMode = null; };

/* a message from the client (typed text, or a tapped suggestion that already carries its meaning) */
function userSay(label, frame) {
  addMsg('me', label); setChips([]);
  const c = S.chat;
  if (!c.counted) { c.counted = true; S.stats.conv++; renderStats(); }
  respond(frame || parse(label, c.await === 'time'));
}
function respond(f) {
  const c = S.chat, T = U().bot;
  const nm = f.raw ? parseName(f.raw, c.await === 'name' && !(f.svc || f.day || f.time || (f.intent && f.intent !== 'greet'))) : null;
  if (nm) f.name = nm;
  if (f.intent || f.svc || f.day || f.time || f.yn || f.name || f.pick) c.unknown = 0;
  if (f.intent === 'human') return handoff();
  if (c.await === 'confirm') { if (f.yn === 'yes') return commit(); if (f.yn === 'no') return changeMind(); }
  if (c.await === 'confirmCancel') { if (f.yn === 'yes') return doCancel(); if (f.yn === 'no') { idleReset(); return bot(T.keep, mainChips()); } }
  if (f.pick) return picked(f.pick);
  if (f.intent === 'manage') return manage();
  if (f.intent === 'cancelIt') return pickThen('cancel');
  if (f.intent === 'moveIt') return pickThen('resched');
  if (f.intent === 'cancel') return c.flow ? abort() : pickThen('cancel');
  if (f.intent === 'resched' && !c.flow) return pickThen('resched');
  if (f.intent === 'hours' || f.intent === 'price' || f.intent === 'addr') {
    answerFaq(f.intent, !c.flow);
    if (c.flow) { merge(f); return stepBook(); }
    if (f.day || f.time || f.wantsBook) { c.flow = 'book'; merge(f); return stepBook(); }
    return;
  }
  if (c.flow) { merge(f); return stepBook(); }
  if (f.svc || f.day || f.time || f.period || f.wantsBook || f.intent === 'book') { c.flow = 'book'; merge(f); return stepBook(); }
  if (f.intent === 'thanks') return bot(T.thanks, mainChips());
  if (f.intent === 'greet') return bot(T.greet(B().name), mainChips());
  return unknown();
}
function merge(f) {
  const s = S.chat.slots;
  if (f.svc && S.chat.flow === 'book') s.svc = f.svc;
  if (f.day) s.day = f.day;
  if (f.time != null) s.time = f.time;
  if (f.period) s.period = f.period;
  if (f.name) s.name = f.name;
}
function stepBook() {
  const c = S.chat, s = c.slots, T = U().bot;
  if (!s.svc) { c.await = 'svc'; return bot(T.askSvc, svcChips()); }
  if (!s.day) { c.await = 'day'; return bot(T.askDay, dayChips(s.svc)); }
  if (!hoursOf(s.day)) {
    const w = WDF[S.lang][fromIso(s.day).getDay()]; s.day = null; s.time = null; c.await = 'day';
    return bot(T.closedDay(w), dayChips(s.svc));
  }
  const free = freeStarts(s.day, s.svc, s.id);
  if (!free.length) { const d = s.day; s.day = null; s.time = null; c.await = 'day'; return bot(T.noSlots(dl(d)), dayChips(s.svc)); }
  if (s.time == null) { c.await = 'time'; return bot(T.askTime(dl(s.day)), timeChips(spread(filterPeriod(free, s.period), 4))); }
  if (!free.includes(s.time)) { const was = s.time; s.time = null; c.await = 'time'; return bot(T.taken(fmtT(was), dl(s.day)), timeChips(nearest(free, was, 3))); }
  if (c.flow === 'book' && !s.name) { c.await = 'name'; return bot(T.askName); }
  c.await = 'confirm';
  return bot(T.confirm({ svc: svcName(s.svc), when: when(s.day, s.time), name: s.name }), [{ label: U().chip.yes, f: { yn: 'yes' }, primary: true }, { label: U().chip.change, f: { yn: 'no' } }]);
}
function changeMind() {
  const s = S.chat.slots, free = freeStarts(s.day, s.svc, s.id);
  s.time = null; S.chat.await = 'time';
  if (!free.length) return stepBook();
  bot(U().bot.changeMind, timeChips(spread(free, 4)));
}
function commit() {
  const c = S.chat, s = c.slots, T = U().bot;
  if (!freeStarts(s.day, s.svc, s.id).includes(s.time)) return stepBook();
  let b;
  if (c.flow === 'resched') {
    b = S.bookings.find((x) => x.id === s.id); b.date = s.day; b.start = s.time; b.fresh = true;
    addFeed('moved', { name: b.name, svc: b.svc, date: b.date, min: b.start }); notify('moved', { name: b.name, date: b.date, min: b.start });
    bot(T.movedOk({ svc: svcName(b.svc), when: when(b.date, b.start) }), mainChips());
  } else {
    const src = c.origin === 'missed' ? 'missed' : 'assistant', a = { name: s.name, svc: s.svc, date: s.day, min: s.time };
    b = { id: 'b' + (S.seq++), date: s.day, start: s.time, svc: s.svc, name: s.name, src, status: 'booked', mine: true, fresh: true };
    S.bookings.push(b);
    addFeed('reminder', a); addFeed(src === 'missed' ? 'won' : 'booking', a); notify('booking', a);
    bot(T.booked({ svc: svcName(b.svc), when: when(b.date, b.start) }), mainChips());
  }
  idleReset(); c.origin = 'chat'; S.day = b.date; bump('agenda'); renderAgenda(); renderStats();
}
function abort() { idleReset(); bot(U().bot.abort, mainChips()); }
function manage() {
  const mine = myBookings();
  if (!mine.length) return bot(U().bot.noBooking, [{ label: U().chip.book, f: { intent: 'book' } }]);
  bot(U().bot.manageQ(descr(mine[0])), [{ label: U().chip.cancelIt, f: { intent: 'cancelIt' } }, { label: U().chip.moveIt, f: { intent: 'moveIt' } }]);
}
function pickThen(mode) {
  const c = S.chat, mine = myBookings();
  if (!mine.length) { idleReset(); return bot(U().bot.noBooking, [{ label: U().chip.book, f: { intent: 'book' } }]); }
  if (mine.length === 1) return picked(mine[0].id, mode);
  c.await = 'pick'; c.pickMode = mode;
  bot(U().bot.which, mine.map((b) => ({ label: descr(b), f: { pick: b.id } })));
}
function picked(id, mode) {
  const c = S.chat, b = S.bookings.find((x) => x.id === id); mode = mode || c.pickMode;
  if (!b) return unknown();
  if (mode === 'resched') { c.flow = 'resched'; c.slots = { id: b.id, svc: b.svc, name: b.name }; c.pickMode = null; return stepBook(); }
  c.flow = null; c.slots = { id: b.id }; c.await = 'confirmCancel'; c.pickMode = null;
  bot(U().bot.cancelQ(descr(b)), [{ label: U().chip.yesCancel, f: { yn: 'yes' }, primary: true }, { label: U().chip.keep, f: { yn: 'no' } }]);
}
function doCancel() {
  const c = S.chat, b = S.bookings.find((x) => x.id === c.slots.id);
  if (b) { b.status = 'cancelled'; addFeed('cancelled', { name: b.name, svc: b.svc, date: b.date, min: b.start }); notify('cancelled', { name: b.name, date: b.date, min: b.start }); S.day = b.date; bump('agenda'); renderAgenda(); renderStats(); }
  idleReset(); bot(U().bot.cancelled, mainChips());
}
function handoff() {
  S.chat.unknown = 0; S.stats.hand++; idleReset();
  addFeed('handoff', {}); notify('handoff', {}); renderStats();
  bot(U().bot.handoff(B().owner), mainChips());
}
function answerFaq(kind, withChips) {
  const T = U().bot;
  addFeed('info', { topic: kind });
  const text = kind === 'hours' ? T.hours(hoursLines()) : kind === 'price' ? T.prices(priceLines()) : T.addr(B().addr);
  const chips = [{ label: U().chip.book, f: { intent: 'book' }, primary: true }]
    .concat(['price', 'hours'].filter((k) => k !== kind).map((k) => ({ label: U().chip[k === 'price' ? 'prices' : 'hours'], f: { intent: k } })), [{ label: U().chip.human, f: { intent: 'human' } }]);
  bot(text, withChips ? chips : []);
}
function unknown() {
  const c = S.chat; c.unknown++;
  if (c.unknown >= 2) { c.unknown = 0; return bot(U().bot.unknown2, [{ label: U().chip.human, f: { intent: 'human' }, primary: true }, { label: U().chip.book, f: { intent: 'book' } }]); }
  bot(U().bot.unknown, mainChips());
}
function addFeed(k, a) { S.feed.unshift({ k, a, m: nowMin(), fresh: true }); bump('feed'); renderFeed(); }
function simulateCall() {
  if (S.callBusy) return;
  S.callBusy = true; stopPlay(); showView('chat'); $('#btn-call').disabled = true;
  showCall('ring');
  later(() => { showCall('miss'); addFeed('missed', {}); notify('missed', {}); }, 2300);
  later(() => {
    const c = S.chat; c.origin = 'missed'; c.channel = 'sms'; renderChannel();
    bot(U().bot.textback(B().name), mainChips());
    S.callBusy = false; $('#btn-call').disabled = false;
  }, 3500);
}

/* ---------- screen ---------- */
const isMobile = () => window.matchMedia('(max-width:860px)').matches;
const ownerShown = () => !isMobile() || S.view === 'owner';
function addMsg(who, text) { const el = document.createElement('div'); el.className = 'msg ' + who; el.textContent = text; $('#msgs').appendChild(el); scrollMsgs(); }
function showTyping() { if ($('.typing')) return; const el = document.createElement('div'); el.className = 'typing'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><i></i><i></i>'; $('#msgs').appendChild(el); scrollMsgs(); }
function hideTyping() { const t = $('.typing'); if (t) t.remove(); }
function scrollMsgs() { const m = $('#msgs'); m.scrollTop = m.scrollHeight; }
function setChips(list) {
  S.chips = list; const box = $('#chips'); box.textContent = '';
  list.forEach((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (c.primary ? ' primary' : ''); b.textContent = c.label;
    b.addEventListener('click', () => { stopPlay(); userSay(c.label, Object.assign({}, c.f)); }); box.appendChild(b);
  });
  scrollMsgs();
}
function renderChannel() { $('#channel').textContent = S.chat.channel === 'sms' ? U().chSms : U().chWeb; }
function showCall(state) {
  const el = $('#callstrip'), u = U(); el.hidden = false; el.className = 'callstrip ' + (state === 'ring' ? 'ring' : 'miss'); el.setAttribute('role', 'status');
  el.innerHTML = '<span class="ic"><svg aria-hidden="true"><use href="#i-phone"/></svg></span><span><b></b><br><span></span></span>';
  $('b', el).textContent = state === 'ring' ? u.ringT : u.missT;
  $('span span', el).textContent = (state === 'ring' ? u.ringS : u.missS)(NUM[S.lang]);
}

/* tabs, unread dots, views */
function renderTabs() {
  const u = U(), L = { agenda: u.tAgenda, feed: u.tFeed, stats: u.tStats };
  $$('#tablist .tab').forEach((t) => {
    const k = t.dataset.tab, n = S.unseen[k] || 0;
    t.setAttribute('aria-selected', String(S.tab === k)); t.textContent = L[k];
    if (n && S.tab !== k) { const d = document.createElement('b'); d.className = 'dot'; d.textContent = n; t.appendChild(d); }
  });
  ['agenda', 'feed', 'stats'].forEach((k) => { $('#tab-' + k).hidden = S.tab !== k; });
  const total = S.unseen.agenda + S.unseen.feed, od = $('#owner-dot');
  od.hidden = !total; od.textContent = total;
}
function bump(kind) { if (!(ownerShown() && S.tab === kind)) S.unseen[kind]++; renderTabs(); }
/* bring the newest booking into view in the agenda (centred, clear of the push banner) */
function revealFresh() {
  const sc = $('#tab-agenda'), r = $('#agenda .row.new');
  if (!r || sc.hidden || !sc.clientHeight) return;
  const a = r.getBoundingClientRect(), c = sc.getBoundingClientRect();
  if (a.top < c.top + 72 || a.bottom > c.bottom - 10) sc.scrollTop += (a.top - c.top) - (c.height - a.height) / 2;
}
function setTab(k) { S.tab = k; S.unseen[k] = 0; renderTabs(); if (k === 'agenda') revealFresh(); }
function showView(v) {
  S.view = v; $('#app').dataset.view = v;
  $$('#tabbar button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
  if (v === 'owner') S.unseen[S.tab] = 0;
  renderTabs();
  if (v === 'owner' && S.tab === 'agenda') revealFresh();
}

/* owner side */
function defaultDay() {
  for (let o = 0; o < 7; o++) { const s = iso(addDays(today0(), o)), h = hoursOf(s); if (h && (o > 0 || nowMin() < h[1] * 60 - 30)) return s; }
  return iso(today0());
}
function renderDays() {
  const box = $('#days'); box.textContent = '';
  for (let o = 0; o < 5; o++) {
    const s = iso(addDays(today0(), o)), h = hoursOf(s), b = document.createElement('button');
    b.type = 'button'; b.className = 'day'; b.setAttribute('aria-pressed', String(S.day === s)); b.innerHTML = '<span></span><small></small>';
    b.children[0].textContent = relD(s) || shortD(s); b.children[1].textContent = h ? U().cnt(byDay(s).length) : U().closed;
    b.addEventListener('click', () => { S.day = s; renderAgenda(); }); box.appendChild(b);
  }
}
function rowEl(cls, t, sub) { const r = document.createElement('div'); r.className = 'row ' + cls; r.innerHTML = '<div class="t"></div><div class="m"></div>'; $('.t', r).textContent = t; if (sub) { const sm = document.createElement('small'); sm.textContent = sub; $('.t', r).appendChild(sm); } return r; }
function renderAgenda() {
  renderDays();
  const box = $('#agenda'), s = S.day, h = hoursOf(s); box.textContent = '';
  if (!h) { const e = document.createElement('p'); e.className = 'empty'; e.textContent = U().closed; box.appendChild(e); return; }
  const items = []; let t = h[0] * 60;
  byDay(s).forEach((b) => { if (b.start > t) items.push({ free: true, a: t, z: b.start }); items.push({ b }); t = Math.max(t, endOf(b)); });
  if (t < h[1] * 60) items.push({ free: true, a: t, z: h[1] * 60 });
  const now = dOff(s) === 0 ? nowMin() : -1;
  items.forEach((it) => {
    if (it.free) { const r = rowEl('free' + (it.z <= now ? ' past' : ''), fmtR(it.a, it.z), durS(it.z - it.a)); $('.m', r).textContent = U().free; box.appendChild(r); return; }
    const b = it.b, r = rowEl((b.fresh ? 'new ' : '') + (endOf(b) <= now ? 'past' : ''), fmtR(b.start, endOf(b))), m = $('.m', r);
    m.innerHTML = '<b></b> <span></span>'; $('b', m).textContent = b.name; $('span', m).textContent = '· ' + svcName(b.svc);
    if (b.src !== 'hand') { const bd = document.createElement('div'); bd.className = 'badge ' + (b.src === 'missed' ? 'won' : 'assist'); bd.textContent = b.src === 'missed' ? U().bMissed : U().bAssist; m.appendChild(bd); }
    box.appendChild(r);
  });
  revealFresh();
  S.bookings.forEach((b) => { b.fresh = false; });
}
const FI = { missed: ['phone', 'bad'], booking: ['cal', 'ok'], won: ['check', 'ok'], moved: ['move', 'acc'], cancelled: ['x', 'warn'], handoff: ['user', 'warn'], reminder: ['bell', 'acc'], info: ['msg', ''] };
const fa = (a) => ({ name: a.name, svc: a.svc ? svcName(a.svc) : '', when: a.date ? when(a.date, a.min) : '', num: NUM[S.lang], topic: a.topic ? U().topics[a.topic] : '' });
function renderFeed() {
  const ul = $('#feed'); ul.textContent = '';
  S.feed.forEach((it) => {
    const li = document.createElement('li'), ic = FI[it.k]; li.className = 'fi ' + ic[1] + (it.fresh ? ' fresh' : '');
    li.innerHTML = '<span class="ic"><svg aria-hidden="true"><use href="#i-' + ic[0] + '"/></svg></span><div class="tx"></div><time></time>';
    const tx = $('.tx', li); tx.textContent = U().fd[it.k](fa(it.a));
    if (it.k === 'handoff') { const p = document.createElement('span'); p.className = 'pill'; p.textContent = U().needs; tx.appendChild(p); }
    $('time', li).textContent = fmtT(it.m); ul.appendChild(li);
  });
  S.feed.forEach((it) => { it.fresh = false; });
}
function renderStats() {
  const st = U().st, mine = S.bookings.filter((b) => b.src !== 'hand' && b.status === 'booked');
  const book = 19 + mine.length, won = 5 + mine.filter((b) => b.src === 'missed').length;
  const value = N().base[S.lang] + mine.reduce((a, b) => a + svcOf(b.svc).v[S.lang], 0), min = S.stats.conv * 4;
  const tiles = [[book, st.book, 1], [won, st.won, 1], [S.stats.conv, st.conv], [Math.floor(min / 60) + ' h ' + (min % 60) + ' min', st.time], [money(value), st.value], [S.stats.hand, st.hand]];
  const box = $('#stats'); box.textContent = '';
  tiles.forEach((x) => { const d = document.createElement('div'); d.className = 'stat' + (x[2] ? ' hl' : ''); d.innerHTML = '<b></b><span></span>'; $('b', d).textContent = x[0]; $('span', d).textContent = x[1]; box.appendChild(d); });
  $('#stats-hint').textContent = st.sample;
}
function notify(kind, a) {
  const panel = $('#owner-panel'), old = $('.push', panel); if (old) old.remove(); clearTimeout(S.pushT);
  const el = document.createElement('div'); el.className = 'push'; el.setAttribute('role', 'status');
  el.innerHTML = '<svg aria-hidden="true"><use href="#i-bell"/></svg><div><small></small><span></span></div>';
  $('small', el).textContent = U().pushL; $('span', el).textContent = U().push[kind](fa(a));
  panel.appendChild(el); S.pushT = setTimeout(() => el.remove(), 5200);
}

/* example conversation that plays itself */
const playSteps = () => [{ say: AUTOPLAY[S.niche][S.lang] }, { chip: 'time', idx: 1 }, { say: 'Daniel' }, { chip: 'yes' }];
function setPlayBtn() { $('#btn-play span').textContent = S.play ? U().stop : U().play; $('#btn-play use').setAttribute('href', S.play ? '#i-x' : '#i-play'); }
function startPlay() { resetChat(); S.play = { step: 0 }; setPlayBtn(); }
function stopPlay() { if (S.play) { S.play = null; setPlayBtn(); } }
function afterBot() { if (S.play) later(playNext, 1000); }
function playNext() {
  const p = S.play; if (!p) return;
  const st = playSteps()[p.step];
  if (!st) return stopPlay();
  if (st.say) { p.step++; return userSay(st.say); }
  const by = (k) => S.chips.findIndex((c) => c.f && (k === 'yes' ? c.f.yn === 'yes' : c.f[k] != null));
  let i = -1;
  if (st.chip === 'time') {
    const ix = S.chips.map((c, j) => (c.f && c.f.time != null ? j : -1)).filter((j) => j >= 0);
    if (ix.length) { i = ix[Math.min(st.idx || 0, ix.length - 1)]; p.step++; } else { i = by('day'); if (i < 0) i = by('svc'); }
  } else { i = by('yes'); p.step++; }
  if (i < 0) return stopPlay();
  userSay(S.chips[i].label, Object.assign({}, S.chips[i].f));
}

/* texts, language, business */
function renderStatic() {
  const u = U(), b = B();
  ROOT.host.setAttribute('lang', S.lang === 'sr' ? 'sr-Latn' : 'en');
  $('#t-app').textContent = u.app; $('#t-by').textContent = u.by; $('#h-chat').textContent = u.clientH; $('#h-owner').textContent = u.ownerH;
  $('#niche-seg').setAttribute('aria-label', u.nicheL); $('#lang-seg').setAttribute('aria-label', u.langL);
  $$('#niche-seg button').forEach((x) => { x.textContent = BIZ[x.dataset.niche][S.lang].label; x.setAttribute('aria-pressed', String(x.dataset.niche === S.niche)); });
  $$('#lang-seg button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.lang === S.lang)));
  setPlayBtn(); $('#btn-call span').textContent = u.call; $('#btn-reset span').textContent = u.reset;
  $('#avatar').textContent = b.ini; $('#biz-name').textContent = b.name; $('#biz-sub').textContent = u.sub;
  $('#lbl-in').textContent = u.msgL; $('#msg-in').placeholder = u.ph; $('#btn-send').setAttribute('aria-label', u.send);
  const tb = $$('#tabbar button span'); tb[0].textContent = u.vChat; tb[1].textContent = u.vOwner;
  $('#note .n-l').textContent = u.note; $('#note .n-s').textContent = u.noteS; renderChannel(); renderTabs();
}
function clearTimers() { S.timers.forEach(clearTimeout); S.timers = []; S.queue = []; S.busy = false; S.callBusy = false; }
function resetChat() {
  clearTimers(); S.play = null; newChat();
  $('#msgs').textContent = ''; $('#callstrip').hidden = true; $('#btn-call').disabled = false; setChips([]); setPlayBtn(); renderChannel();
  bot(U().bot.greet(B().name), mainChips());
}
function renderOwner() { renderAgenda(); renderFeed(); renderStats(); renderTabs(); }
function resetAll() {
  S.seq = 0; seedBookings(); seedFeed(); S.stats = { conv: 42, hand: 3 }; S.unseen = { agenda: 0, feed: 0 }; S.day = defaultDay();
  newChat(); renderStatic(); renderOwner(); resetChat();
}
function setLang(l) { S.lang = l; renderStatic(); renderOwner(); resetChat(); }
function setNiche(n) { S.niche = n; resetAll(); }
function readHash() { const m = location.hash.slice(1).toLowerCase().match(/^(en|sr)?-?(barber|dental|auto)?$/) || []; return { lang: m[1], niche: m[2] }; }
function writeHash() { if (!OPTS.hash) return; try { const h = S.lang + '-' + S.niche; if (location.hash.slice(1) !== h) { S.hashSelf = true; location.hash = h; } } catch (e) { /* the page still works without it */ } }
function applyHash() {
  const h = readHash();
  if (h.niche && h.niche !== S.niche) { S.lang = h.lang || S.lang; setNiche(h.niche); }
  else if (h.lang && h.lang !== S.lang) setLang(h.lang);
}

/* wiring */
function wire() {
  $('#niche-seg').addEventListener('click', (e) => { const b = e.target.closest('button[data-niche]'); if (b && b.dataset.niche !== S.niche) { setNiche(b.dataset.niche); writeHash(); } });
  $('#lang-seg').addEventListener('click', (e) => { const b = e.target.closest('button[data-lang]'); if (b && b.dataset.lang !== S.lang) { setLang(b.dataset.lang); writeHash(); } });
  $('#tablist').addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) setTab(b.dataset.tab); });
  $('#tablist').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ks = ['agenda', 'feed', 'stats'], i = (ks.indexOf(S.tab) + (e.key === 'ArrowRight' ? 1 : 2)) % 3; setTab(ks[i]); $('#tab-b-' + ks[i]).focus();
  });
  $('#tabbar').addEventListener('click', (e) => { const b = e.target.closest('button[data-view]'); if (b) showView(b.dataset.view); });
  $('#composer').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#msg-in'), v = i.value.trim(); if (!v) return; i.value = ''; stopPlay(); userSay(v); });
  $('#btn-call').addEventListener('click', simulateCall);
  $('#btn-play').addEventListener('click', () => { if (S.play) stopPlay(); else startPlay(); });
  $('#btn-reset').addEventListener('click', () => { resetAll(); });
  if (OPTS.hash) window.addEventListener('hashchange', () => { if (S.hashSelf) { S.hashSelf = false; return; } applyHash(); });
}

/* mounting: everything lives in a shadow root, so the page's CSS and this demo's CSS never touch each other.
   <div data-bot></div> is mounted automatically (when it gets near the screen); add data-bot-hash to let the
   address bar choose language and business (bot.html#sr-dental), data-bot-lang / data-bot-niche for the start. */
function mount(host, opts) {
  if (host.shadowRoot) return Promise.resolve(S);
  Object.assign(OPTS, opts || {});
  const shadow = host.attachShadow({ mode: 'open' }), link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = CSS_URL; shadow.appendChild(link);
  return new Promise((resolve) => {
    let started = false;
    const go = () => {
      if (started) return; started = true;
      const tpl = document.createElement('template'); tpl.innerHTML = MARKUP; shadow.appendChild(tpl.content); ROOT = shadow; wire();
      const h = OPTS.hash ? readHash() : {};
      S.lang = h.lang || OPTS.lang; S.niche = h.niche || OPTS.niche;
      resetAll(); host.setAttribute('data-ready', '');
      if (window.__FAST) window.__demo = { parse, S, setNiche, setLang, iso, addDays, today0 };   // test hook, only when the test harness asks for it
      resolve(S);
    };
    link.addEventListener('load', go); link.addEventListener('error', go); setTimeout(go, 3000);
  });
}
function auto() {
  const host = document.querySelector('[data-bot]'); if (!host) return;
  const run = () => mount(host, { hash: host.hasAttribute('data-bot-hash'), lang: host.dataset.botLang || 'en', niche: host.dataset.botNiche || 'barber' });
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); run(); } }, { rootMargin: '700px 0px' }); io.observe(host); } else run();
}
window.CutbyteBot = { mount };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
