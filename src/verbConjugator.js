(function () {
  const PRONOUNS = [
    { id: 'ich', de: 'ich', ar: 'أنا (متكلم مفرد)', speak: 'ich' },
    { id: 'du', de: 'du', ar: 'أنت (مخاطب مفرد)', speak: 'du' },
    { id: 'er', de: 'er / sie / es', ar: 'هو / هي / محايد (غائب مفرد)', speak: 'er' },
    { id: 'wir', de: 'wir', ar: 'نحن (متكلم جمع)', speak: 'wir' },
    { id: 'ihr', de: 'ihr', ar: 'أنتم (مخاطب جمع)', speak: 'ihr' },
    { id: 'sie', de: 'sie / Sie', ar: 'هم / حضرتك (غائب جمع واحترام)', speak: 'sie' },
  ];

  // Curated German A1/A2 Irregular, Modal, and Stem-Changing Verbs (Präsens)
  const IRREGULAR_VERBS = {
    sein: {
      forms: { ich: 'bin', du: 'bist', er: 'ist', wir: 'sind', ihr: 'seid', sie: 'sind' },
      ruleAr: 'فعل شاذ تماماً (فعل الكينونة sein) يُحفظ تصريفه كما هو مع جميع الضمائر.',
      kind: 'شاذ أساسي',
    },
    haben: {
      forms: { ich: 'habe', du: 'hast', er: 'hat', wir: 'haben', ihr: 'habt', sie: 'haben' },
      ruleAr: 'فعل شاذ أساسي: يُحذف حرف b مع du (hast) و er/sie/es (hat).',
      kind: 'شاذ أساسي',
    },
    werden: {
      forms: { ich: 'werde', du: 'wirst', er: 'wird', wir: 'werden', ihr: 'werdet', sie: 'werden' },
      ruleAr: 'فعل شاذ: يتحول الجذر مع du (wirst) و er/sie/es (wird).',
      kind: 'شاذ أساسي',
    },
    wissen: {
      forms: { ich: 'weiß', du: 'weißt', er: 'weiß', wir: 'wissen', ihr: 'wisst', sie: 'wissen' },
      ruleAr: 'فعل شاذ: يأخذ نفس الشكل (weiß) مع ich و er/sie/es، و (weißt) مع du.',
      kind: 'شاذ',
    },
    mögen: {
      forms: { ich: 'mag', du: 'magst', er: 'mag', wir: 'mögen', ihr: 'mögt', sie: 'mögen' },
      ruleAr: 'فعل مساعد (Modalverb): يتغير الجذر إلى mag في المفرد، وتتشابه ich و er/sie/es بدون نهاية.',
      kind: 'فعل مساعد',
    },
    möchten: {
      forms: { ich: 'möchte', du: 'möchtest', er: 'möchte', wir: 'möchten', ihr: 'möchtet', sie: 'möchten' },
      ruleAr: 'صيغة التهذيب (Konjunktiv II من mögen): تتشابه ich و er/sie/es (möchte).',
      kind: 'فعل مساعد',
    },
    können: {
      forms: { ich: 'kann', du: 'kannst', er: 'kann', wir: 'können', ihr: 'könnt', sie: 'können' },
      ruleAr: 'فعل مساعد (Modalverb): يتحول ö إلى a في المفرد وتتشابه ich و er/sie/es (kann).',
      kind: 'فعل مساعد',
    },
    müssen: {
      forms: { ich: 'muss', du: 'musst', er: 'muss', wir: 'müssen', ihr: 'müsst', sie: 'müssen' },
      ruleAr: 'فعل مساعد (Modalverb): يتحول ü إلى u في المفرد وتتشابه ich و er/sie/es (muss).',
      kind: 'فعل مساعد',
    },
    wollen: {
      forms: { ich: 'will', du: 'willst', er: 'will', wir: 'wollen', ihr: 'wollt', sie: 'wollen' },
      ruleAr: 'فعل مساعد (Modalverb): يتحول o إلى i في المفرد وتتشابه ich و er/sie/es (will).',
      kind: 'فعل مساعد',
    },
    dürfen: {
      forms: { ich: 'darf', du: 'darfst', er: 'darf', wir: 'dürfen', ihr: 'dürft', sie: 'dürfen' },
      ruleAr: 'فعل مساعد (Modalverb): يتحول ü إلى a في المفرد وتتشابه ich و er/sie/es (darf).',
      kind: 'فعل مساعد',
    },
    sollen: {
      forms: { ich: 'soll', du: 'sollst', er: 'soll', wir: 'sollen', ihr: 'sollt', sie: 'sollen' },
      ruleAr: 'فعل مساعد (Modalverb): تتشابه ich و er/sie/es بدون نهاية (soll).',
      kind: 'فعل مساعد',
    },
    tun: {
      forms: { ich: 'tue', du: 'tust', er: 'tut', wir: 'tun', ihr: 'tut', sie: 'tun' },
      ruleAr: 'فعل شاذ ينتهي بـ -n فقط في المصدر (wir/sie tun).',
      kind: 'شاذ',
    },
    // Stem-changing e -> i
    essen: {
      forms: { ich: 'esse', du: 'isst', er: 'isst', wir: 'essen', ihr: 'esst', sie: 'essen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du و er/sie/es، وتُدمج s مع ss (isst).',
      kind: 'تغيير جذر (e → i)',
    },
    vergessen: {
      forms: { ich: 'vergesse', du: 'vergisst', er: 'vergisst', wir: 'vergessen', ihr: 'vergesst', sie: 'vergessen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du و er/sie/es، وتُدمج s مع ss (vergisst).',
      kind: 'تغيير جذر (e → i)',
    },
    geben: {
      forms: { ich: 'gebe', du: 'gibst', er: 'gibt', wir: 'geben', ihr: 'gebt', sie: 'geben' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (gibst) و er/sie/es (gibt).',
      kind: 'تغيير جذر (e → i)',
    },
    sprechen: {
      forms: { ich: 'spreche', du: 'sprichst', er: 'spricht', wir: 'sprechen', ihr: 'sprecht', sie: 'sprechen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (sprichst) و er/sie/es (spricht).',
      kind: 'تغيير جذر (e → i)',
    },
    brechen: {
      forms: { ich: 'breche', du: 'brichst', er: 'bricht', wir: 'brechen', ihr: 'brecht', sie: 'brechen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (brichst) و er/sie/es (bricht).',
      kind: 'تغيير جذر (e → i)',
    },
    nehmen: {
      forms: { ich: 'nehme', du: 'nimmst', er: 'nimmt', wir: 'nehmen', ihr: 'nehmt', sie: 'nehmen' },
      ruleAr: 'فعل قوي (e → i): يتحول eh إلى imm مع du (nimmst) و er/sie/es (nimmt).',
      kind: 'تغيير جذر (e → i)',
    },
    helfen: {
      forms: { ich: 'helfe', du: 'hilfst', er: 'hilft', wir: 'helfen', ihr: 'helft', sie: 'helfen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (hilfst) و er/sie/es (hilft).',
      kind: 'تغيير جذر (e → i)',
    },
    treffen: {
      forms: { ich: 'treffe', du: 'triffst', er: 'trifft', wir: 'treffen', ihr: 'trefft', sie: 'treffen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (triffst) و er/sie/es (trifft).',
      kind: 'تغيير جذر (e → i)',
    },
    werfen: {
      forms: { ich: 'werfe', du: 'wirfst', er: 'wirft', wir: 'werfen', ihr: 'werft', sie: 'werfen' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (wirfst) و er/sie/es (wirft).',
      kind: 'تغيير جذر (e → i)',
    },
    sterben: {
      forms: { ich: 'sterbe', du: 'stirbst', er: 'stirbt', wir: 'sterben', ihr: 'sterbt', sie: 'sterben' },
      ruleAr: 'فعل قوي (e → i): يتحول e إلى i مع du (stirbst) و er/sie/es (stirbt).',
      kind: 'تغيير جذر (e → i)',
    },
    // Stem-changing e -> ie
    sehen: {
      forms: { ich: 'sehe', du: 'siehst', er: 'sieht', wir: 'sehen', ihr: 'seht', sie: 'sehen' },
      ruleAr: 'فعل قوي (e → ie): يتحول e إلى ie مع du (siehst) و er/sie/es (sieht).',
      kind: 'تغيير جذر (e → ie)',
    },
    lesen: {
      forms: { ich: 'lese', du: 'liest', er: 'liest', wir: 'lesen', ihr: 'lest', sie: 'lesen' },
      ruleAr: 'فعل قوي (e → ie): يتحول e إلى ie مع du و er/sie/es وتُدمج s (liest).',
      kind: 'تغيير جذر (e → ie)',
    },
    empfehlen: {
      forms: { ich: 'empfehle', du: 'empfiehlst', er: 'empfiehlt', wir: 'empfehlen', ihr: 'empfehlt', sie: 'empfehlen' },
      ruleAr: 'فعل قوي (e → ie): يتحول e إلى ie مع du (empfiehlst) و er/sie/es (empfiehlt).',
      kind: 'تغيير جذر (e → ie)',
    },
    geschehen: {
      forms: { ich: 'geschehe', du: 'geschiehst', er: 'geschieht', wir: 'geschehen', ihr: 'gescheht', sie: 'geschehen' },
      ruleAr: 'فعل قوي (e → ie): يتحول e إلى ie مع er/sie/es (geschieht).',
      kind: 'تغيير جذر (e → ie)',
    },
    // Stem-changing a -> ä & au -> äu
    fahren: {
      forms: { ich: 'fahre', du: 'fährst', er: 'fährt', wir: 'fahren', ihr: 'fahrt', sie: 'fahren' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (fährst) و er/sie/es (fährt).',
      kind: 'تغيير جذر (a → ä)',
    },
    schlafen: {
      forms: { ich: 'schlafe', du: 'schläfst', er: 'schläft', wir: 'schlafen', ihr: 'schlaft', sie: 'schlafen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (schläfst) و er/sie/es (schläft).',
      kind: 'تغيير جذر (a → ä)',
    },
    laufen: {
      forms: { ich: 'laufe', du: 'läufst', er: 'läuft', wir: 'laufen', ihr: 'lauft', sie: 'laufen' },
      ruleAr: 'فعل قوي (au → äu): يتحول au إلى äu مع du (läufst) و er/sie/es (läuft).',
      kind: 'تغيير جذر (au → äu)',
    },
    tragen: {
      forms: { ich: 'trage', du: 'trägst', er: 'trägt', wir: 'tragen', ihr: 'tragt', sie: 'tragen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (trägst) و er/sie/es (trägt).',
      kind: 'تغيير جذر (a → ä)',
    },
    waschen: {
      forms: { ich: 'wasche', du: 'wäschst', er: 'wäscht', wir: 'waschen', ihr: 'wascht', sie: 'waschen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (wäschst) و er/sie/es (wäscht).',
      kind: 'تغيير جذر (a → ä)',
    },
    fallen: {
      forms: { ich: 'falle', du: 'fällst', er: 'fällt', wir: 'fallen', ihr: 'fallt', sie: 'fallen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (fällst) و er/sie/es (fällt).',
      kind: 'تغيير جذر (a → ä)',
    },
    halten: {
      forms: { ich: 'halte', du: 'hältst', er: 'hält', wir: 'halten', ihr: 'haltet', sie: 'halten' },
      ruleAr: 'فعل قوي (a → ä): يتحول a إلى ä مع du (hältst) و er/sie/es (hält بدون -et).',
      kind: 'تغيير جذر (a → ä)',
    },
    lassen: {
      forms: { ich: 'lasse', du: 'lässt', er: 'lässt', wir: 'lassen', ihr: 'lasst', sie: 'lassen' },
      ruleAr: 'فعل قوي (a → ä): يتحول a إلى ä مع du و er/sie/es وتُدمج s مع ss (lässt).',
      kind: 'تغيير جذر (a → ä)',
    },
    laden: {
      forms: { ich: 'lade', du: 'lädst', er: 'lädt', wir: 'laden', ihr: 'ladet', sie: 'laden' },
      ruleAr: 'فعل قوي (a → ä): يتحول a إلى ä مع du (lädst) و er/sie/es (lädt).',
      kind: 'تغيير جذر (a → ä)',
    },
    fangen: {
      forms: { ich: 'fange', du: 'fängst', er: 'fängt', wir: 'fangen', ihr: 'fangt', sie: 'fangen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (fängst) و er/sie/es (fängt).',
      kind: 'تغيير جذر (a → ä)',
    },
    schlagen: {
      forms: { ich: 'schlage', du: 'schlägst', er: 'schlägt', wir: 'schlagen', ihr: 'schlagt', sie: 'schlagen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (schlägst) و er/sie/es (schlägt).',
      kind: 'تغيير جذر (a → ä)',
    },
    wachsen: {
      forms: { ich: 'wachse', du: 'wächst', er: 'wächst', wir: 'wachsen', ihr: 'wachst', sie: 'wachsen' },
      ruleAr: 'فعل قوي (a → ä): يتحول a إلى ä مع du و er/sie/es وتُدمج s (wächst).',
      kind: 'تغيير جذر (a → ä)',
    },
    raten: {
      forms: { ich: 'rate', du: 'rätst', er: 'rät', wir: 'raten', ihr: 'ratet', sie: 'raten' },
      ruleAr: 'فعل قوي (a → ä): يتحول a إلى ä مع du (rätst) و er/sie/es (rät).',
      kind: 'تغيير جذر (a → ä)',
    },
    backen: {
      forms: { ich: 'backe', du: 'bäckst', er: 'bäckt', wir: 'backen', ihr: 'backt', sie: 'backen' },
      ruleAr: 'فعل قوي (a → ä): يأخذ a إمالة ä مع du (bäckst) و er/sie/es (bäckt).',
      kind: 'تغيير جذر (a → ä)',
    },
  };

  // Explicit separable verbs map (infinitive -> [prefix, baseVerb])
  const KNOWN_SEPARABLE = {
    einkaufen: ['ein', 'kaufen'],
    aufpassen: ['auf', 'passen'],
    ansehen: ['an', 'sehen'],
    anprobieren: ['an', 'probieren'],
    kennenlernen: ['kennen', 'lernen'],
    aufstehen: ['auf', 'stehen'],
    anfangen: ['an', 'fangen'],
    einladen: ['ein', 'laden'],
    fernsehen: ['fern', 'sehen'],
    abfahren: ['ab', 'fahren'],
    ankommen: ['an', 'kommen'],
    anrufen: ['an', 'rufen'],
    aufmachen: ['auf', 'machen'],
    zumachen: ['zu', 'machen'],
    mitkommen: ['mit', 'kommen'],
    mitnehmen: ['mit', 'nehmen'],
    mitbringen: ['mit', 'bringen'],
    aussehen: ['aus', 'sehen'],
    vorstellen: ['vor', 'stellen'],
    einsteigen: ['ein', 'steigen'],
    aussteigen: ['aus', 'steigen'],
    umsteigen: ['um', 'steigen'],
    zurückkommen: ['zurück', 'kommen'],
    zurückgeben: ['zurück', 'geben'],
    aufräumen: ['auf', 'räumen'],
    ausgehen: ['aus', 'gehen'],
    abholen: ['ab', 'holen'],
    zuhören: ['zu', 'hören'],
    weitergehen: ['weiter', 'gehen'],
    spazierengehen: ['spazieren', 'gehen'],
    einkommen: ['ein', 'kommen'],
    weggehen: ['weg', 'gehen'],
  };

  const SEPARABLE_PREFIXES = [
    'zurück',
    'kennen',
    'weiter',
    'heraus',
    'herein',
    'vorbei',
    'zusammen',
    'fern',
    'auf',
    'aus',
    'bei',
    'ein',
    'los',
    'mit',
    'nach',
    'vor',
    'weg',
    'ab',
    'an',
    'um',
    'zu',
  ];

  const INSEPARABLE_PREFIXES = ['be', 'emp', 'ent', 'er', 'ge', 'miss', 'ver', 'zer'];

  function cleanInfinitive(raw) {
    return String(raw || '')
      .replace(/[؟?!.,()]/g, '')
      .trim()
      .toLowerCase();
  }

  function isConjugatableVerb(item) {
    if (!item || !item.german) return false;
    const rawWord = String(item.german).trim();
    if (!rawWord || /\s/.test(rawWord) || rawWord.includes('...') || rawWord.includes('/')) return false;

    const art = String(item.articleRaw || '');
    const cat = String(item.category || '');
    const ar = String(item.arabic || '');

    // Must be tagged as a verb (and NOT past tense, participle, adjective, or already-conjugated form)
    const isVerbTag = art.includes('فعل');
    if (!isVerbTag) return false;
    if (
      art.includes('ماض') ||
      art.includes('صفة') ||
      art.includes('مفعول') ||
      ar.includes('(مصرف)') ||
      ar.includes('اسم المفعول') ||
      ar.includes('(ماض') ||
      cat.includes('[جملة]')
    ) {
      return false;
    }

    const inf = cleanInfinitive(rawWord);
    if (!inf || inf.length < 3) return false;
    if (inf === 'sein' || inf === 'tun') return true;
    return /(en|eln|ern)$/.test(inf);
  }

  function conjugateBaseVerb(baseInf) {
    // 1. Direct match in irregular/strong dictionary
    if (IRREGULAR_VERBS[baseInf]) {
      const entry = IRREGULAR_VERBS[baseInf];
      return {
        forms: { ...entry.forms },
        ruleAr: entry.ruleAr,
        kind: entry.kind,
      };
    }

    // 2. Check inseparable prefix + strong base verb (e.g. versprechen = ver + sprechen, zerbrechen = zer + brechen)
    for (const p of INSEPARABLE_PREFIXES) {
      if (baseInf.startsWith(p) && baseInf.length > p.length + 3) {
        const root = baseInf.slice(p.length);
        if (IRREGULAR_VERBS[root]) {
          const baseEntry = IRREGULAR_VERBS[root];
          const prefixedForms = {};
          for (const key of Object.keys(baseEntry.forms)) {
            prefixedForms[key] = p + baseEntry.forms[key];
          }
          return {
            forms: prefixedForms,
            ruleAr: `فعل ببادئة غير منفصلة (${p}-) يتبع تصريف الفعل القوي ${root}: ${baseEntry.ruleAr}`,
            kind: baseEntry.kind,
          };
        }
      }
    }

    // 3. Regular -eln verbs (wechseln, segeln, sammeln)
    if (baseInf.endsWith('eln') && baseInf.length > 4) {
      const stem = baseInf.slice(0, -1); // wechsel -> wechsel-
      const ichStem = baseInf.slice(0, -3) + 'l'; // wechsle
      return {
        forms: {
          ich: `${ichStem}e`,
          du: `${stem}st`,
          er: `${stem}t`,
          wir: baseInf,
          ihr: `${stem}t`,
          sie: baseInf,
        },
        ruleAr: 'فعل ينتهي بـ -eln: يُحذف حرف e قبل l مع ich (غالباً)، وتُضاف النهايات المنتظمة.',
        kind: 'منتظم (-eln)',
      };
    }

    // 4. Regular -ern verbs (wandern, ändern, erinnern)
    if (baseInf.endsWith('ern') && baseInf.length > 4) {
      const stem = baseInf.slice(0, -1); // wander
      return {
        forms: {
          ich: `${stem}e`,
          du: `${stem}st`,
          er: `${stem}t`,
          wir: baseInf,
          ihr: `${stem}t`,
          sie: baseInf,
        },
        ruleAr: 'فعل ينتهي بـ -ern: يأخذ النهايات المنتظمة ويبقى كما هو مع wir و sie/Sie.',
        kind: 'منتظم (-ern)',
      };
    }

    // 5. Standard -en stem
    const stem = baseInf.endsWith('en') ? baseInf.slice(0, -2) : baseInf.slice(0, -1);

    // 5a. E-insertion after -t, -d, or consonant + m/n (not l/r/h + m/n)
    const needsE =
      /[td]$/.test(stem) ||
      (/[bcdfgkpqsvwxzß][mn]$/.test(stem) && !/(lm|rm|ln|rn)$/.test(stem));

    if (needsE) {
      return {
        forms: {
          ich: `${stem}e`,
          du: `${stem}est`,
          er: `${stem}et`,
          wir: baseInf,
          ihr: `${stem}et`,
          sie: baseInf,
        },
        ruleAr: `قاعدة إضافة (e): لأن جذر الفعل (${stem}-) ينتهي بحرف t/d أو ساكن صعب، نضيف e قبل -st و -t لتسهيل النطق.`,
        kind: 'منتظم (+e)',
      };
    }

    // 5b. S-drop in 'du' after -s, -ß, -z, -x
    const dropsS = /[sßzx]$/.test(stem);
    if (dropsS) {
      return {
        forms: {
          ich: `${stem}e`,
          du: `${stem}t`,
          er: `${stem}t`,
          wir: baseInf,
          ihr: `${stem}t`,
          sie: baseInf,
        },
        ruleAr: `قاعدة دمج (s): لأن جذر الفعل (${stem}-) ينتهي بـ s / ß / z / x، نضيف -t فقط مع du بدل -st.`,
        kind: 'منتظم (دمج s)',
      };
    }

    // 5c. Pure regular verb
    return {
      forms: {
        ich: `${stem}e`,
        du: `${stem}st`,
        er: `${stem}t`,
        wir: baseInf,
        ihr: `${stem}t`,
        sie: baseInf,
      },
      ruleAr: 'فعل منتظم: نحذف -en ونضيف النهايات القياسية (-e / -st / -t / -en / -t / -en).',
      kind: 'فعل منتظم',
    };
  }

  function detectSeparable(inf, articleRaw) {
    if (KNOWN_SEPARABLE[inf]) {
      return KNOWN_SEPARABLE[inf];
    }
    const art = String(articleRaw || '');
    if (art.includes('منفصل') || art.includes('مركب')) {
      for (const p of SEPARABLE_PREFIXES) {
        if (inf.startsWith(p) && inf.length > p.length + 3) {
          return [p, inf.slice(p.length)];
        }
      }
    }
    return null;
  }

  function conjugateItem(item) {
    if (!isConjugatableVerb(item)) return null;
    const inf = cleanInfinitive(item.german);
    const sep = detectSeparable(inf, item.articleRaw);

    if (sep) {
      const [prefix, base] = sep;
      const baseConj = conjugateBaseVerb(base);
      const forms = {};
      const speakForms = {};
      for (const p of PRONOUNS) {
        const bf = baseConj.forms[p.id];
        forms[p.id] = `${bf} ... ${prefix}`;
        speakForms[p.id] = `${bf} ${prefix}`;
      }
      return {
        infinitive: inf,
        isSeparable: true,
        prefix,
        baseVerb: base,
        kind: `فعل منفصل (${prefix}|${base})`,
        ruleAr: `فعل منفصل (${prefix}|${base}): يُصرّف الجزء الأساسي (${base}) وتنفصل البادئة (${prefix}) لتأتي في نهاية الجملة.`,
        forms,
        speakForms,
      };
    }

    const baseConj = conjugateBaseVerb(inf);
    return {
      infinitive: inf,
      isSeparable: false,
      prefix: null,
      baseVerb: inf,
      kind: baseConj.kind,
      ruleAr: baseConj.ruleAr,
      forms: baseConj.forms,
      speakForms: { ...baseConj.forms },
    };
  }

  function buildNaiveTrapForms(conj) {
    const inf = conj.baseVerb || conj.infinitive;
    const stem = inf.endsWith('en') ? inf.slice(0, -2) : inf.slice(0, -1);
    const rawTraps = [
      `${stem}e`,
      `${stem}st`,
      `${stem}t`,
      `${stem}et`,
      `${stem}est`,
      `${stem}en`,
    ];
    if (conj.isSeparable && conj.prefix) {
      return rawTraps.map((t) => `${t} ... ${conj.prefix}`);
    }
    return rawTraps;
  }

  function buildConjugationDistractors(conj, pronounId) {
    const correct = conj.forms[pronounId];
    const pool = [];
    const seen = new Set([correct]);

    // 1. Prefer real other-pronoun forms of the same verb (highest pedagogical value)
    for (const p of PRONOUNS) {
      const f = conj.forms[p.id];
      if (f && !seen.has(f)) {
        seen.add(f);
        pool.push(f);
      }
    }

    // 2. Add realistic learner-mistake forms (e.g. naive regular stem without umlaut/change)
    const traps = buildNaiveTrapForms(conj);
    for (const t of traps) {
      if (t && !seen.has(t)) {
        seen.add(t);
        pool.push(t);
      }
    }

    // Shuffle pool and pick 3
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3);
  }

  function getLocalizedKind(conj, langOverride) {
    if (!conj) return '';
    const lang = langOverride || (window.AppI18n ? window.AppI18n.getLang() : 'ar');
    if (lang === 'ar') return conj.kind || '';
    if (conj.isSeparable && conj.prefix && conj.baseVerb) {
      return lang === 'de'
        ? `Trennbares Verb (${conj.prefix}|${conj.baseVerb})`
        : `Separable verb (${conj.prefix}|${conj.baseVerb})`;
    }
    return window.AppI18n ? window.AppI18n.t(conj.kind || '', null, lang) : conj.kind || '';
  }

  function getLocalizedRule(conj, langOverride) {
    if (!conj) return '';
    const lang = langOverride || (window.AppI18n ? window.AppI18n.getLang() : 'ar');
    if (lang === 'ar') return conj.ruleAr || '';
    const f = conj.forms || {};
    const inf = conj.infinitive || '';

    if (conj.isSeparable && conj.prefix && conj.baseVerb) {
      return lang === 'de'
        ? `Trennbares Verb (${conj.prefix}|${conj.baseVerb}): Das Grundverb (${conj.baseVerb}) wird konjugiert, die Vorsilbe „${conj.prefix}“ steht am Satzende.`
        : `Separable verb (${conj.prefix}|${conj.baseVerb}): Conjugate the base verb (${conj.baseVerb}) and move the prefix "${conj.prefix}" to the end of the clause.`;
    }
    if (conj.kind === 'فعل منتظم') {
      return lang === 'de'
        ? 'Regelmäßiges Verb: „-en“ streichen und die Standardendungen (-e / -st / -t / -en / -t / -en) anhängen.'
        : 'Regular verb: drop -en and add the standard endings (-e / -st / -t / -en / -t / -en).';
    }
    if (conj.kind === 'منتظم (+e)') {
      return lang === 'de'
        ? `E-Einschub: Der Stamm endet auf -t/-d oder eine Konsonantengruppe — vor -st und -t wird ein „e“ eingefügt (${f.du}, ${f.er}).`
        : `E-insertion rule: The stem ends in -t/-d or a consonant cluster, so add "e" before -st and -t for easier pronunciation (${f.du}, ${f.er}).`;
    }
    if (conj.kind === 'منتظم (دمج s)') {
      return lang === 'de'
        ? `S-Regel: Der Stamm endet auf s / ß / z / x — bei „du“ wird nur -t statt -st angehängt (${f.du}).`
        : `S-merge rule: The stem ends in s / ß / z / x, so "du" takes -t instead of -st (${f.du}).`;
    }
    if (conj.kind === 'منتظم (-eln)') {
      return lang === 'de'
        ? `Verb auf -eln: Bei „ich“ entfällt oft das „e“ vor „l“ (${f.ich}); die übrigen Formen sind regelmäßig.`
        : `Verb ending in -eln: Drop the "e" before "l" with "ich" (${f.ich}); all other forms take regular endings.`;
    }
    if (conj.kind === 'منتظم (-ern)') {
      return lang === 'de'
        ? `Verb auf -ern: Regelmäßige Endungen; „wir“ und „sie/Sie“ entsprechen dem Infinitiv (${inf}).`
        : `Verb ending in -ern: Takes regular endings; "wir" and "sie/Sie" match the infinitive (${inf}).`;
    }
    if (conj.kind === 'فعل مساعد') {
      return lang === 'de'
        ? `Modalverb (${inf}): „ich“ und „er/sie/es“ sind gleich und haben keine Endung (${f.ich} / ${f.du} / ${f.er}).`
        : `Modal verb (${inf}): "ich" and "er/sie/es" share the same form without an ending (${f.ich} / ${f.du} / ${f.er}).`;
    }
    if (conj.kind && conj.kind.startsWith('تغيير جذر')) {
      const m = conj.kind.match(/\(([^)]+)\)/);
      const change = m ? m[1] : '';
      return lang === 'de'
        ? `Starkes Verb mit Vokalwechsel (${change}): Der Stammvokal ändert sich bei „du“ (${f.du}) und „er/sie/es“ (${f.er}).`
        : `Strong verb with stem vowel change (${change}): The vowel changes for "du" (${f.du}) and "er/sie/es" (${f.er}).`;
    }
    return lang === 'de'
      ? `Unregelmäßiges Verb (${inf}): Besondere Formen im Präsens — ich ${f.ich}, du ${f.du}, er/sie/es ${f.er}.`
      : `Irregular verb (${inf}): Memorize the present-tense forms — ich ${f.ich}, du ${f.du}, er/sie/es ${f.er}.`;
  }

  window.VerbConjugator = {
    PRONOUNS,
    isConjugatableVerb,
    conjugateItem,
    buildConjugationDistractors,
    getLocalizedKind,
    getLocalizedRule,
  };
})();
