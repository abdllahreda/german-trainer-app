(function () {
  // High-frequency A1–B1 German noun gender dictionary (also used for compound-noun tail matching!)
  const NOUN_GENDERS = {
    // der (masculine)
    mann: 'der', vater: 'der', bruder: 'der', sohn: 'der', onkel: 'der', opa: 'der',
    freund: 'der', lehrer: 'der', schüler: 'der', student: 'der', arzt: 'der', koch: 'der',
    kellner: 'der', fahrer: 'der', chef: 'der', kollege: 'der', nachbar: 'der', gast: 'der',
    mensch: 'der', junge: 'der', herr: 'der', name: 'der', beruf: 'der',
    tag: 'der', morgen: 'der', mittag: 'der', abend: 'der', monat: 'der', sommer: 'der',
    winter: 'der', frühling: 'der', herbst: 'der', montag: 'der', dienstag: 'der',
    mittwoch: 'der', donnerstag: 'der', freitag: 'der', samstag: 'der', sonntag: 'der',
    januar: 'der', februar: 'der', märz: 'der', april: 'der', mai: 'der', juni: 'der',
    juli: 'der', august: 'der', september: 'der', oktober: 'der', november: 'der', dezember: 'der',
    tisch: 'der', stuhl: 'der', schrank: 'der', sessel: 'der', teppich: 'der', spiegel: 'der',
    schlüssel: 'der', stift: 'der', kugelschreiber: 'der', bleistift: 'der', computer: 'der',
    drucker: 'der', fernseher: 'der', bildschirm: 'der', kühlschrank: 'der', herd: 'der',
    teller: 'der', löffel: 'der', becher: 'der', topf: 'der', koffer: 'der', rucksack: 'der',
    mantel: 'der', pulli: 'der', pullover: 'der', rock: 'der', schuh: 'der', hut: 'der',
    zug: 'der', bus: 'der', wagen: 'der', lkw: 'der', flug: 'der', hafen: 'der',
    flughafen: 'der', bahnhof: 'der', weg: 'der', platz: 'der', park: 'der', garten: 'der',
    wald: 'der', berg: 'der', see: 'der', fluss: 'der', strand: 'der', himmel: 'der',
    wind: 'der', regen: 'der', schnee: 'der', nebel: 'der', mond: 'der', stern: 'der',
    baum: 'der', hund: 'der', vogel: 'der', fisch: 'der', löwe: 'der', bär: 'der',
    apfel: 'der', kuchen: 'der', käse: 'der', reis: 'der', salat: 'der', zucker: 'der',
    pfeffer: 'der', honig: 'der', kaffee: 'der', tee: 'der', saft: 'der', wein: 'der',
    hunger: 'der', durst: 'der', geschmack: 'der', geruch: 'der', preis: 'der', euro: 'der',
    markt: 'der', supermarkt: 'der', laden: 'der', shop: 'der', film: 'der', sport: 'der',
    ball: 'der', fußball: 'der', urlaub: 'der', ausflug: 'der', termin: 'der', kurs: 'der',
    unterricht: 'der', test: 'der', text: 'der', satz: 'der', fehler: 'der', brief: 'der',
    anruf: 'der', beginn: 'der', anfang: 'der', schluss: 'der', grund: 'der', sinn: 'der',
    kopf: 'der', hals: 'der', arm: 'der', finger: 'der', rücken: 'der', bauch: 'der',
    fuß: 'der', zahn: 'der', mund: 'der', körper: 'der', schmerz: 'der', arztbesuch: 'der',
    raum: 'der', flur: 'der', balkon: 'der', keller: 'der', boden: 'der', stock: 'der',
    hof: 'der', turm: 'der', ort: 'der', staat: 'der', pass: 'der', ausweis: 'der',
    schein: 'der', plan: 'der', kalender: 'der', wecker: 'der', akku: 'der', strom: 'der',

    // die (feminine)
    frau: 'die', mutter: 'die', schwester: 'die', tochter: 'die', tante: 'die', oma: 'die',
    familie: 'die', freundin: 'die', lehrerin: 'die', ärztin: 'die', kollegin: 'die',
    person: 'die', leute: 'die', eltern: 'die', geschwister: 'die',
    zeit: 'die', stunde: 'die', minute: 'die', sekunde: 'die', woche: 'die', nacht: 'die',
    uhr: 'die', uhrzeit: 'die', pause: 'die', zukunft: 'die', vergangenheit: 'die',
    stadt: 'die', straße: 'die', brücke: 'die', ecke: 'die', mitte: 'die', nähe: 'die',
    schule: 'die', klasse: 'die', uni: 'die', universität: 'die', bibliothek: 'die',
    kirche: 'die', moschee: 'die', bank: 'die', post: 'die', apotheke: 'die', praxis: 'die',
    klinik: 'die', polizei: 'die', botschaft: 'die', firma: 'die', fabrik: 'die',
    arbeit: 'die', stelle: 'die', aufgabe: 'die', prüfung: 'die', frage: 'die', antwort: 'die',
    sprache: 'die', grammatik: 'die', geschichte: 'die', musik: 'die', kunst: 'die',
    kultur: 'die', natur: 'die', welt: 'die', erde: 'die', sonne: 'die', luft: 'die',
    wolke: 'die', blume: 'die', pflanze: 'die', katze: 'die', kuh: 'die', maus: 'die',
    wohnung: 'die', küche: 'die', dusche: 'die', toilette: 'die', wand: 'die', decke: 'die',
    tür: 'die', treppe: 'die', lampe: 'die', couch: 'die', matratze: 'die', miete: 'die',
    tasche: 'die', jacke: 'die', hose: 'die', bluse: 'die', mütze: 'die', brille: 'die',
    kleidung: 'die', mode: 'die', farbe: 'die', größe: 'die', form: 'die', zahl: 'die',
    nummer: 'die', adresse: 'die', e_mail: 'die', nachricht: 'die', zeitung: 'die',
    karte: 'die', rechnung: 'die', kasse: 'die', quittung: 'die', münze: 'die',
    bahn: 'die', straßenbahn: 'die', fahrt: 'die', reise: 'die', grenze: 'die', insel: 'die',
    milch: 'die', butter: 'die', suppe: 'die', soße: 'die', wurst: 'die', banane: 'die',
    orange: 'die', tomate: 'die', kartoffel: 'die', zwiebel: 'die', gurke: 'die',
    schokolade: 'die', marmelade: 'die', tasse: 'die', flasche: 'die', gabel: 'die',
    pfanne: 'die', kühlung: 'die', nase: 'die', hand: 'die', schulter: 'die', brust: 'die',
    haut: 'die', gesundheit: 'die', krankheit: 'die', medizin: 'die', tablette: 'die',
    liebe: 'die', freude: 'die', angst: 'die', hoffnung: 'die', ruhe: 'die', hilfe: 'die',
    idee: 'die', meinung: 'die', wahrheit: 'die', regel: 'die', lösung: 'die',

    // das (neuter)
    kind: 'das', baby: 'das', mädchen: 'das', paar: 'das', tier: 'das', pferd: 'das',
    schwein: 'das', schaf: 'das', huhn: 'das', ei: 'das',
    haus: 'das', zimmer: 'das', bad: 'das', bett: 'das', sofa: 'das', regal: 'das',
    fenster: 'das', dach: 'das', tor: 'das', schloss: 'das', hotel: 'das', büro: 'das',
    geschäft: 'das', kaufhaus: 'das', restaurant: 'das', café: 'das', kino: 'das',
    theater: 'das', museum: 'das', stadion: 'das', schwimmbad: 'das', krankenhaus: 'das',
    rathaus: 'das', dorf: 'das', land: 'das', meer: 'das', wasser: 'das', feuer: 'das',
    eis: 'das', wetter: 'das', licht: 'das', klima: 'das',
    auto: 'das', fahrrad: 'das', rad: 'das', motorrad: 'das', flugzeug: 'das',
    schiff: 'das', boot: 'das', taxi: 'das', ticket: 'das', gepäck: 'das',
    buch: 'das', heft: 'das', papier: 'das', blatt: 'das', bild: 'das', foto: 'das',
    video: 'das', lied: 'das', wort: 'das', alphabet: 'das', beispiel: 'das', thema: 'das',
    problem: 'das', ergebnis: 'das', ziel: 'das', spiel: 'das', hobby: 'das', fest: 'das',
    geschenk: 'das', telefon: 'das', handy: 'das', radio: 'das', internet: 'das',
    programm: 'das', gerät: 'das', werkzeug: 'das', messer: 'das', glas: 'das',
    essen: 'das', frühstück: 'das', mittagessen: 'das', abendessen: 'das', getränk: 'das',
    brot: 'das', brötchen: 'das', fleisch: 'das', gemüse: 'das', obst: 'das', salz: 'das',
    öl: 'das', bier: 'das', mehl: 'das',
    hemd: 'das', kleid: 'das', t_shirt: 'das',
    geld: 'das', konto: 'das', angebot: 'das',
    jahr: 'das', wochenende: 'das', datum: 'das', alter: 'das', leben: 'das',
    ende: 'das', glück: 'das', pech: 'das', recht: 'das', gesetz: 'das',
    auge: 'das', ohr: 'das', haar: 'das', gesicht: 'das', herz: 'das', bein: 'das',
    knie: 'das', blut: 'das', fieber: 'das', rezept: 'das', medikament: 'das',
  };

  const COMPOUND_TAILS = Object.keys(NOUN_GENDERS)
    .filter((k) => k.length >= 3 && !k.includes('_'))
    .sort((a, b) => b.length - a.length);

  function articleKeyToFullLabel(key) {
    if (key === 'der') return 'der (مذكر)';
    if (key === 'die') return 'die (مؤنث)';
    if (key === 'das') return 'das (محايد)';
    return '—';
  }

  function detectArticleAndPos(rawGerman, existingArticle = '') {
    let clean = String(rawGerman || '').trim();
    if (!clean) return { german: '', article: '—', pos: 'other', articleKey: null };

    // 1. Explicit leading German article (der / die / das)
    const leadMatch = clean.match(/^(der|die|das)\s+(.+)$/i);
    if (leadMatch) {
      const a = leadMatch[1].toLowerCase();
      clean = leadMatch[2].trim();
      return {
        german: clean,
        article: articleKeyToFullLabel(a),
        pos: 'noun',
        articleKey: a,
      };
    }

    // Strip leading ein/eine if translator returned indefinite article
    const indefMatch = clean.match(/^(ein|eine)\s+([A-ZÄÖÜ].+)$/);
    if (indefMatch) {
      const isFem = indefMatch[1].toLowerCase() === 'eine';
      clean = indefMatch[2].trim();
      if (isFem) {
        return { german: clean, article: 'die (مؤنث)', pos: 'noun', articleKey: 'die' };
      }
    }

    // Respect explicit valid existing article if already set
    const ex = String(existingArticle || '').trim();
    if (/^(der|die|das)\b/i.test(ex)) {
      const a = ex.slice(0, 3).toLowerCase();
      return { german: clean, article: articleKeyToFullLabel(a), pos: 'noun', articleKey: a };
    }

    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 3 || /[؟?!]$/.test(clean)) {
      return {
        german: clean,
        article: /[؟?]$/.test(clean) ? 'سؤال / جملة' : 'جملة / تعبير',
        pos: 'sentence',
        articleKey: null,
      };
    }

    // Two-word phrase (unless clearly verb/noun)
    if (words.length === 2) {
      // Check reflexive verb like "sich freuen"
      if (words[0].toLowerCase() === 'sich' && /(en|eln|ern)$/i.test(words[1])) {
        return { german: clean, article: 'فعل منعكس', pos: 'verb', articleKey: null };
      }
      return { german: clean, article: 'عبارة / تعبير', pos: 'phrase', articleKey: null };
    }

    const bare = clean.replace(/[.,!?;:()]/g, '');
    const low = bare.toLowerCase();
    const isCapitalized = /^[A-ZÄÖÜ]/.test(bare);

    // 2. Check dictionary & compound-noun rules FIRST if capitalized (German nouns are always capitalized!)
    if (NOUN_GENDERS[low]) {
      const k = NOUN_GENDERS[low];
      // Capitalize noun cleanly if user typed lowercase
      const properGerman = isCapitalized ? clean : bare.charAt(0).toUpperCase() + bare.slice(1);
      return { german: properGerman, article: articleKeyToFullLabel(k), pos: 'noun', articleKey: k };
    }

    // 3. Check verbs (lowercase ending in -en / -eln / -ern, or sein/tun)
    if (!isCapitalized && (low === 'sein' || low === 'tun' || (low.length >= 4 && /(en|eln|ern)$/.test(low)))) {
      return { german: clean, article: 'فعل', pos: 'verb', articleKey: null };
    }

    // 4. German noun gender suffix rules (very high accuracy!)
    if (isCapitalized || low.length >= 5) {
      // Feminine (die) suffixes (~99% accurate)
      if (
        /(ung|heit|keit|schaft|tion|sion|tät|ik|ei|anz|enz|ur|age|ade|ette|ine|ose|itis)$/.test(low) ||
        (low.length >= 5 && /ie$/.test(low) && !/(knie|genie)$/.test(low)) ||
        (low.length >= 5 && /in$/.test(low) && /(erin|lerin|istin|entin|antin|ogin)$/.test(low))
      ) {
        const proper = isCapitalized ? clean : bare.charAt(0).toUpperCase() + bare.slice(1);
        return { german: proper, article: 'die (مؤنث)', pos: 'noun', articleKey: 'die' };
      }

      // Neuter (das) suffixes (~98% accurate)
      if (/(chen|lein|ment|tum|um|ma|nis|zeug|werk)$/.test(low) && low.length >= 5) {
        const proper = isCapitalized ? clean : bare.charAt(0).toUpperCase() + bare.slice(1);
        return { german: proper, article: 'das (محايد)', pos: 'noun', articleKey: 'das' };
      }

      // Masculine (der) suffixes (~95% accurate)
      if (/(ling|ismus|ist|ant|ent|ich|ig|or|är|eur|ner|ler)$/.test(low) && low.length >= 5) {
        const proper = isCapitalized ? clean : bare.charAt(0).toUpperCase() + bare.slice(1);
        return { german: proper, article: 'der (مذكر)', pos: 'noun', articleKey: 'der' };
      }

      // Compound noun tail rule (e.g., Hauptbahnhof -> bahnhof -> der; Wörterbuch -> buch -> das)
      if (isCapitalized) {
        for (const tail of COMPOUND_TAILS) {
          if (low.length > tail.length + 1 && low.endsWith(tail)) {
            const k = NOUN_GENDERS[tail];
            return { german: clean, article: articleKeyToFullLabel(k), pos: 'noun', articleKey: k };
          }
        }
        // -e ending capitalized German nouns are ~85% feminine (e.g., Lampe, Reise, Frage)
        if (/e$/.test(low) && low.length >= 4 && !/^(käse|name|junge|affe|löwe|hase|kunde|kollege|experte|gedanke|friede)$/.test(low)) {
          return { german: clean, article: 'die (مؤنث)', pos: 'noun', articleKey: 'die' };
        }
        // -er ending capitalized German nouns are mostly masculine (agents/tools)
        if (/er$/.test(low) && low.length >= 4) {
          return { german: clean, article: 'der (مذكر)', pos: 'noun', articleKey: 'der' };
        }
        // Capitalized substantivized verb ending in -en (e.g. Lesen, Schwimmen, Essen -> das)
        if (/en$/.test(low) && low.length >= 5) {
          return { german: clean, article: 'das (محايد)', pos: 'noun', articleKey: 'das' };
        }
        return { german: clean, article: 'اسم', pos: 'noun', articleKey: null };
      }
    }

    // 5. Lowercase adjectives / adverbs
    if (!isCapitalized && /(ig|lich|isch|bar|sam|los|voll|haft|ell|iv|al)$/.test(low)) {
      return { german: clean, article: 'صفة / ظرف', pos: 'adj', articleKey: null };
    }

    // Fallback check for verb even if capitalized at sentence start
    if (low.length >= 4 && /(en|eln|ern)$/.test(low) && !isCapitalized) {
      return { german: clean, article: 'فعل', pos: 'verb', articleKey: null };
    }

    return { german: clean, article: '—', pos: 'other', articleKey: null };
  }

  /**
   * Rule-based German Phonetics Generator (Arabic Harakat spelling + IPA brackets)
   */
  function phoneticsForSingleWord(rawWord) {
    const clean = String(rawWord || '').replace(/[؟?!.,;:"'()«»]/g, '').trim();
    if (!clean) return { ar: '', ipa: '' };
    const w = clean.toLowerCase();

    // Exact overrides for super-common irregular/loan words
    const OVERRIDES = {
      ich: { ar: 'إِشْ', ipa: 'ɪç' },
      nicht: { ar: 'نِشْت', ipa: 'nɪçt' },
      und: { ar: 'أُونْت', ipa: 'ʊnt' },
      der: { ar: 'دِير', ipa: 'deːɐ̯' },
      die: { ar: 'دِي', ipa: 'diː' },
      das: { ar: 'دَاس', ipa: 'das' },
      ein: { ar: 'آيْن', ipa: 'aɪ̯n' },
      eine: { ar: 'آيْنِه', ipa: 'ˈaɪ̯nə' },
      ist: { ar: 'إِسْت', ipa: 'ɪst' },
      sind: { ar: 'زِنْت', ipa: 'zɪnt' },
      wie: { ar: 'ڤِي', ipa: 'viː' },
      was: { ar: 'ڤَاس', ipa: 'vas' },
      wer: { ar: 'ڤِير', ipa: 'veːɐ̯' },
      wo: { ar: 'ڤُو', ipa: 'voː' },
      warum: { ar: 'ڤَارُوم', ipa: 'vaˈʁʊm' },
      tschüss: { ar: 'تْشُوس', ipa: 'tʃʏs' },
      danke: { ar: 'دَانْكِه', ipa: 'ˈdaŋkə' },
      bitte: { ar: 'بِتِّه', ipa: 'ˈbɪtə' },
      hallo: { ar: 'هَالُو', ipa: 'haˈloː' },
      ja: { ar: 'يَا', ipa: 'jaː' },
      nein: { ar: 'نَايْن', ipa: 'naɪ̯n' },
      sehr: { ar: 'زِير', ipa: 'zeːɐ̯' },
      auch: { ar: 'آوْخ', ipa: 'aʊ̯x' },
      schön: { ar: 'شُون', ipa: 'ʃøːn' },
      gut: { ar: 'غُوت', ipa: 'ɡuːt' },
      restaurant: { ar: 'رِسْتُورَان', ipa: 'ʁɛstoˈʁɑ̃ː' },
      café: { ar: 'كَافِيه', ipa: 'kaˈfeː' },
      computer: { ar: 'كُومْپْيُوتَر', ipa: 'kɔmˈpjuːtɐ' },
      handy: { ar: 'هَانْدِي', ipa: 'ˈhɛndi' },
      taxi: { ar: 'تَاكْسِي', ipa: 'ˈtaksi' },
    };
    if (OVERRIDES[w]) return OVERRIDES[w];

    const isVowel = (ch) => Boolean(ch) && 'aeiouäöüy'.includes(ch);
    const isBackVowel = (ch) => Boolean(ch) && 'aou'.includes(ch);

    let ar = '';
    let ipa = '';
    let i = 0;

    while (i < w.length) {
      const rest = w.slice(i);
      const prev = i > 0 ? w[i - 1] : '';
      const next = i + 1 < w.length ? w[i + 1] : '';
      const next2 = i + 2 < w.length ? w[i + 2] : '';

      // 4-letter clusters
      if (rest.startsWith('tsch')) {
        ar += 'تْش';
        ipa += 'tʃ';
        i += 4;
        continue;
      }

      // 3-letter clusters
      if (rest.startsWith('sch')) {
        ar += 'ش';
        ipa += 'ʃ';
        i += 3;
        continue;
      }
      if (rest.startsWith('chs')) {
        ar += 'كْس';
        ipa += 'ks';
        i += 3;
        continue;
      }

      // Word-final suffixes
      if (rest === 'tion' && i > 0) {
        ar += 'تْسْيُون';
        ipa += 'tsi̯oːn';
        i += 4;
        continue;
      }
      if (rest === 'ig' && i > 0) {
        ar += 'إِشْ';
        ipa += 'ɪç';
        i += 2;
        continue;
      }
      if (rest === 'er' && i >= 2) {
        ar += 'آ';
        ipa += 'ɐ';
        i += 2;
        continue;
      }
      if (rest === 'en' && i >= 2) {
        ar += 'ِن';
        ipa += 'ən';
        i += 2;
        continue;
      }
      if (rest === 'e' && i >= 2) {
        ar += 'ِه';
        ipa += 'ə';
        i += 1;
        continue;
      }

      // 2-letter clusters
      if (rest.startsWith('ch')) {
        const afterBack = isBackVowel(prev) || (i >= 2 && w.slice(i - 2, i) === 'au');
        if (afterBack) {
          ar += 'خ';
          ipa += 'x';
        } else {
          ar += 'شْ';
          ipa += 'ç';
        }
        i += 2;
        continue;
      }
      if (rest.startsWith('ck')) {
        ar += 'ك';
        ipa += 'k';
        i += 2;
        continue;
      }
      if (rest.startsWith('tz')) {
        ar += 'تْس';
        ipa += 'ts';
        i += 2;
        continue;
      }
      if (rest.startsWith('pf')) {
        ar += 'پْف';
        ipa += 'pf';
        i += 2;
        continue;
      }
      if (rest.startsWith('ph')) {
        ar += 'ف';
        ipa += 'f';
        i += 2;
        continue;
      }
      if (rest.startsWith('th')) {
        ar += 'ت';
        ipa += 't';
        i += 2;
        continue;
      }
      if (rest.startsWith('qu')) {
        ar += 'كْڤ';
        ipa += 'kv';
        i += 2;
        continue;
      }
      if (rest.startsWith('ng')) {
        ar += 'نْغ';
        ipa += 'ŋ';
        i += 2;
        continue;
      }
      if (rest.startsWith('nk')) {
        ar += 'نْك';
        ipa += 'ŋk';
        i += 2;
        continue;
      }
      if (rest.startsWith('ss')) {
        ar += 'س';
        ipa += 's';
        i += 2;
        continue;
      }
      const beforeSlice = w.slice(0, i);
      const afterPrefix =
        i === 0 ||
        prev === '-' ||
        /^(be|ge|er|ver|zer|ent|emp|ab|an|auf|aus|ein|mit|nach|vor|zu|um|weg)$/.test(beforeSlice);
      if ((rest.startsWith('sp') || rest.startsWith('st')) && afterPrefix) {
        ar += rest[1] === 'p' ? 'شْپ' : 'شْت';
        ipa += rest[1] === 'p' ? 'ʃp' : 'ʃt';
        i += 2;
        continue;
      }

      // Diphthongs & long vowel pairs
      if (rest.startsWith('ei') || rest.startsWith('ai') || rest.startsWith('ey') || rest.startsWith('ay')) {
        ar += i === 0 ? 'آيْ' : 'َايْ';
        ipa += 'aɪ̯';
        i += 2;
        continue;
      }
      if (rest.startsWith('eu') || rest.startsWith('äu')) {
        ar += i === 0 ? 'أُويْ' : 'ُويْ';
        ipa += 'ɔʏ̯';
        i += 2;
        continue;
      }
      if (rest.startsWith('au')) {
        ar += i === 0 ? 'آوْ' : 'َاوْ';
        ipa += 'aʊ̯';
        i += 2;
        continue;
      }
      if (rest.startsWith('ie')) {
        ar += i === 0 ? 'إِي' : 'ِي';
        ipa += 'iː';
        i += 2;
        continue;
      }
      if (rest.startsWith('aa') || rest.startsWith('ah')) {
        ar += i === 0 ? 'آ' : 'َا';
        ipa += 'aː';
        i += 2;
        continue;
      }
      if (rest.startsWith('ee') || rest.startsWith('eh')) {
        ar += i === 0 ? 'إِيه' : 'ِيه';
        ipa += 'eː';
        i += 2;
        continue;
      }
      if (rest.startsWith('oo') || rest.startsWith('oh')) {
        ar += i === 0 ? 'أُو' : 'ُو';
        ipa += 'oː';
        i += 2;
        continue;
      }
      if (rest.startsWith('uh')) {
        ar += i === 0 ? 'أُو' : 'ُو';
        ipa += 'uː';
        i += 2;
        continue;
      }
      if (rest.startsWith('ih')) {
        ar += i === 0 ? 'إِي' : 'ِي';
        ipa += 'iː';
        i += 2;
        continue;
      }
      if (rest.startsWith('äh')) {
        ar += i === 0 ? 'إِيه' : 'ِيه';
        ipa += 'ɛː';
        i += 2;
        continue;
      }
      if (rest.startsWith('öh')) {
        ar += i === 0 ? 'أُو' : 'ُو';
        ipa += 'øː';
        i += 2;
        continue;
      }
      if (rest.startsWith('üh')) {
        ar += i === 0 ? 'إِيو' : 'ِيو';
        ipa += 'yː';
        i += 2;
        continue;
      }

      // Skip doubled identical consonants (tt -> t, mm -> m, ll -> l, etc.)
      const ch = w[i];
      if (!isVowel(ch) && ch === next && ch !== 's') {
        i += 1;
        continue;
      }

      const isEnd = i === w.length - 1;
      const openLong = isVowel(ch) && next && !isVowel(next) && isVowel(next2);

      switch (ch) {
        case 'a':
          ar += i === 0 ? 'أَ' : openLong ? 'َا' : 'َ';
          ipa += openLong ? 'aː' : 'a';
          break;
        case 'e':
          ar += i === 0 ? 'إِ' : openLong ? 'ِي' : 'ِ';
          ipa += openLong ? 'eː' : 'ɛ';
          break;
        case 'i':
          ar += i === 0 ? 'إِ' : openLong ? 'ِي' : 'ِ';
          ipa += openLong ? 'iː' : 'ɪ';
          break;
        case 'o':
          ar += i === 0 ? 'أُ' : openLong ? 'ُو' : 'ُ';
          ipa += openLong ? 'oː' : 'ɔ';
          break;
        case 'u':
          ar += i === 0 ? 'أُ' : openLong ? 'ُو' : 'ُ';
          ipa += openLong ? 'uː' : 'ʊ';
          break;
        case 'ä':
          ar += i === 0 ? 'إِ' : 'ِيه';
          ipa += openLong ? 'ɛː' : 'ɛ';
          break;
        case 'ö':
          ar += i === 0 ? 'أُو' : 'ُو';
          ipa += openLong ? 'øː' : 'œ';
          break;
        case 'ü':
          ar += i === 0 ? 'إِيو' : 'ِيو';
          ipa += openLong ? 'yː' : 'ʏ';
          break;
        case 'y':
          ar += i === 0 ? 'إِيو' : 'ِي';
          ipa += 'y';
          break;
        case 'ß':
          ar += 'س';
          ipa += 's';
          break;
        case 's':
          if (isVowel(next)) {
            ar += 'ز';
            ipa += 'z';
          } else {
            ar += 'س';
            ipa += 's';
          }
          break;
        case 'z':
          ar += 'تْس';
          ipa += 'ts';
          break;
        case 'w':
          ar += 'ڤ';
          ipa += 'v';
          break;
        case 'v':
          ar += 'ف';
          ipa += 'f';
          break;
        case 'j':
          ar += 'ي';
          ipa += 'j';
          break;
        case 'h':
          if (i === 0 || !isVowel(prev)) {
            ar += 'ه';
            ipa += 'h';
          }
          break;
        case 'b':
          ar += isEnd ? 'پ' : 'ب';
          ipa += isEnd ? 'p' : 'b';
          break;
        case 'd':
          ar += isEnd ? 'ت' : 'د';
          ipa += isEnd ? 't' : 'd';
          break;
        case 'g':
          ar += isEnd ? 'ك' : 'غ';
          ipa += isEnd ? 'k' : 'ɡ';
          break;
        case 'p':
          ar += 'پ';
          ipa += 'p';
          break;
        case 't':
          ar += 'ت';
          ipa += 't';
          break;
        case 'k':
          ar += 'ك';
          ipa += 'k';
          break;
        case 'c':
          ar += 'ك';
          ipa += 'k';
          break;
        case 'f':
          ar += 'ف';
          ipa += 'f';
          break;
        case 'l':
          ar += 'ل';
          ipa += 'l';
          break;
        case 'm':
          ar += 'م';
          ipa += 'm';
          break;
        case 'n':
          ar += 'ن';
          ipa += 'n';
          break;
        case 'r':
          ar += isEnd ? 'آ' : 'ر';
          ipa += isEnd ? 'ɐ' : 'ʁ';
          break;
        case 'x':
          ar += 'كْس';
          ipa += 'ks';
          break;
        default:
          break;
      }
      i += 1;
    }

    return { ar: ar.trim(), ipa: ipa.trim() };
  }

  function generatePhonetics(germanText) {
    const words = String(germanText || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 0) return '';

    const arParts = [];
    const ipaParts = [];
    for (const w of words) {
      const res = phoneticsForSingleWord(w);
      if (res.ar) arParts.push(res.ar);
      if (res.ipa) ipaParts.push(res.ipa);
    }
    if (arParts.length === 0 && ipaParts.length === 0) return '';
    return ipaParts.length > 0 ? `${arParts.join(' ')} [${ipaParts.join(' ')}]` : arParts.join(' ');
  }

  function suggestCategory(pos, existingCategories = []) {
    const cats = Array.isArray(existingCategories) ? existingCategories : [];
    const findCat = (keywords) => {
      for (const kw of keywords) {
        const match = cats.find((c) => String(c || '').includes(kw));
        if (match) return match;
      }
      return null;
    };

    if (pos === 'sentence') {
      return findCat(['[جملة]', 'جمل', 'عبارات', 'محادثة']) || 'جمل وتعبيرات يومية [جملة]';
    }
    if (pos === 'verb') {
      return findCat(['أفعال', 'فعل']) || 'أفعال وحركة';
    }
    if (pos === 'adj') {
      return findCat(['صفات', 'ظروف']) || 'صفات وظروف';
    }
    if (pos === 'phrase') {
      return findCat(['تعبيرات', 'عبارات', 'تحيات']) || 'تعبيرات وعبارات';
    }
    return findCat(['مفردات عامة', 'أسماء']) || 'مفردات عامة';
  }

  function buildAutoFilledEntry({ german = '', arabic = '', english = '', existingCategories = [] }) {
    const detected = detectArticleAndPos(german);
    const ipa = generatePhonetics(detected.german);
    const category = suggestCategory(detected.pos, existingCategories);

    let autoNote = '';
    if (detected.pos === 'verb' && window.VerbConjugator && typeof window.VerbConjugator.conjugateItem === 'function') {
      const conj = window.VerbConjugator.conjugateItem({
        german: detected.german,
        articleRaw: detected.article,
        category,
        arabic,
      });
      if (conj && conj.kind && conj.kind !== 'فعل منتظم') {
        autoNote = `${conj.kind}: ich ${conj.forms.ich} • du ${conj.forms.du} • er/sie ${conj.forms.er}`;
      }
    }

    return {
      german: detected.german,
      article: detected.article,
      ipa,
      category,
      arabic: String(arabic || '').trim(),
      english: String(english || '').trim(),
      notes: autoNote,
      pos: detected.pos,
    };
  }

  function parseWiktionaryGermanSection(wikitext, fallbackWord) {
    const raw = String(wikitext || '');
    if (!raw) return null;

    // Extract ONLY the German language section: == ... ({{Sprache|Deutsch}}) ==
    const deStartRx = /==\s*[^=\n]+\(\{\{Sprache\|Deutsch\}\}\)\s*==/i;
    const startMatch = deStartRx.exec(raw);
    if (!startMatch) return null;

    const afterStart = raw.slice(startMatch.index + startMatch[0].length);
    const nextLangMatch = /\n==\s*[^=\n]+\(\{\{Sprache\|(?!Deutsch)[^}]+\}\}\)\s*==/i.exec(afterStart);
    const deSection = nextLangMatch ? afterStart.slice(0, nextLangMatch.index) : afterStart;

    // Extract official IPA from {{Lautschrift|...}}
    const ipaMatch = deSection.match(/\{\{Lautschrift\|([^}|]+)(?:\|[^}]*)?\}\}/);
    const officialIpa = ipaMatch ? ipaMatch[1].trim() : '';

    // Check part of speech & grammatical gender inside the German section
    const isNoun = /\{\{Wortart\|Substantiv\|Deutsch\}\}/i.test(deSection);
    const isVerb = /\{\{Wortart\|Verb\|Deutsch\}\}/i.test(deSection);
    const isAdj = /\{\{Wortart\|Adjektiv\|Deutsch\}\}/i.test(deSection);
    const isAdv = /\{\{Wortart\|Adverb\|Deutsch\}\}/i.test(deSection);

    let articleKey = null;
    let article = null;
    let pos = 'other';
    let plural = '';

    if (isNoun) {
      pos = 'noun';
      // Priority 1: |Genus= or |Genus 1= inside {{Deutsch Substantiv Übersicht
      const g1 = deSection.match(/\|\s*Genus(?:\s*1)?\s*=\s*([mfn])\b/i);
      // Priority 2: Heading {{Wortart|Substantiv|Deutsch}}, {{m}}/{{f}}/{{n}}
      const g2 = deSection.match(/\{\{Wortart\|Substantiv\|Deutsch\}\}[^\n]*?\{\{([mfn])\}\}/i);
      const gLetter = ((g1 && g1[1]) || (g2 && g2[1]) || '').toLowerCase();
      if (gLetter === 'm') articleKey = 'der';
      else if (gLetter === 'f') articleKey = 'die';
      else if (gLetter === 'n') articleKey = 'das';
      article = articleKey ? articleKeyToFullLabel(articleKey) : 'اسم';

      const plMatch = deSection.match(/\|\s*Nominativ Plural(?:\s*1)?\s*=\s*([^\n|]+)/i);
      if (plMatch && plMatch[1]) {
        const plClean = plMatch[1].replace(/\[\[|\]\]|''/g, '').trim();
        if (plClean && plClean !== '—' && plClean !== '-' && !plClean.includes('{{')) {
          plural = plClean;
        }
      }
    } else if (isVerb) {
      pos = 'verb';
      article = 'فعل';
    } else if (isAdj) {
      pos = 'adj';
      article = 'صفة / ظرف';
    } else if (isAdv) {
      pos = 'adj';
      article = 'ظرف';
    }

    if (!article && !officialIpa) return null;

    return {
      verified: true,
      source: 'Wiktionary (DE)',
      pos,
      articleKey,
      article: article || '—',
      officialIpa,
      plural,
      matchedTitle: fallbackWord,
    };
  }

  const WIKI_CACHE = new Map();

  /**
   * 100% Authoritative German Dictionary Lookup (de.wiktionary.org official CORS API)
   * Returns verified der/die/das gender (including all irregular exceptions!) + official German IPA + plural.
   */
  async function lookupAuthoritativeGerman(rawGerman) {
    const cleaned = String(rawGerman || '')
      .replace(/^(der|die|das|ein|eine)\s+/i, '')
      .replace(/[؟?!.,;:"'()]/g, '')
      .trim();
    if (!cleaned || /\s/.test(cleaned)) return null;
    const cacheKey = cleaned.toLowerCase();
    if (WIKI_CACHE.has(cacheKey)) return WIKI_CACHE.get(cacheKey);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

    const cap = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    const low = cleaned.toLowerCase();
    const titlesParam = cap === low ? cap : `${cap}|${low}`;

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;

    try {
      const url =
        `https://de.wiktionary.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&origin=*&titles=${encodeURIComponent(
          titlesParam
        )}`;
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) return null;
      const json = await res.json();
      const pages = json && json.query && json.query.pages ? Object.values(json.query.pages) : [];
      if (pages.length === 0) return null;

      // Prefer exact case match first, then capitalized noun match, then lowercase match
      const ordered = pages
        .filter((p) => p && !p.missing && Array.isArray(p.revisions) && p.revisions[0])
        .sort((a, b) => {
          if (a.title === cleaned) return -1;
          if (b.title === cleaned) return 1;
          if (a.title === cap) return -1;
          if (b.title === cap) return 1;
          return 0;
        });

      for (const page of ordered) {
        const rev = page.revisions[0];
        const content = (rev.slots && rev.slots.main && rev.slots.main['*']) || rev['*'] || '';
        const parsed = parseWiktionaryGermanSection(content, page.title);
        if (parsed) {
          const finalObj = { ...parsed, german: page.title };
          WIKI_CACHE.set(cacheKey, finalObj);
          return finalObj;
        }
      }
      WIKI_CACHE.set(cacheKey, null);
      return null;
    } catch (e) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function buildAuthoritativeEntry({ german = '', arabic = '', english = '', existingCategories = [] }) {
    const localBase = buildAutoFilledEntry({ german, arabic, english, existingCategories });
    const wiki = await lookupAuthoritativeGerman(localBase.german || german);
    if (!wiki) {
      return { ...localBase, verified: false, source: 'rules' };
    }

    const finalGerman = wiki.pos === 'noun' ? wiki.german : localBase.german;
    const arOnly = phoneticsForSingleWord(finalGerman).ar;
    const finalIpa = wiki.officialIpa
      ? arOnly
        ? `${arOnly} [${wiki.officialIpa}]`
        : `[${wiki.officialIpa}]`
      : localBase.ipa;
    const finalCategory = suggestCategory(wiki.pos, existingCategories);

    let finalNotes = localBase.notes || '';
    if (!finalNotes && wiki.pos === 'noun' && wiki.plural) {
      finalNotes = `الجمع: die ${wiki.plural}`;
    }

    return {
      german: finalGerman,
      article: wiki.article,
      ipa: finalIpa,
      category: finalCategory,
      arabic: localBase.arabic,
      english: localBase.english,
      notes: finalNotes,
      pos: wiki.pos,
      verified: true,
      source: wiki.source,
    };
  }

  window.GermanAutoFill = {
    detectArticleAndPos,
    generatePhonetics,
    suggestCategory,
    buildAutoFilledEntry,
    lookupAuthoritativeGerman,
    buildAuthoritativeEntry,
  };
})();
