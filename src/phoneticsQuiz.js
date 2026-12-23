(function () {
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function maskSymbolInText(text, symbol) {
    let out = String(text || '');
    const tokens = String(symbol || '')
      .split(/[\s/]+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);
    for (const tok of tokens) {
      const re = new RegExp(`\\b${escapeRegex(tok)}\\b`, 'gi');
      out = out.replace(re, '___');
    }
    return out;
  }

  function shortenText(str, maxLen = 135) {
    const clean = String(str || '').trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}...`;
  }

  function pickDistinct(pool, excludeVal, getVal, count) {
    const seen = new Set([excludeVal]);
    const picked = [];
    for (const item of shuffle(pool)) {
      if (picked.length >= count) break;
      const v = getVal(item);
      if (v && !seen.has(v)) {
        seen.add(v);
        picked.push(v);
      }
    }
    return picked;
  }

  /**
   * Build interactive quiz questions directly from the user's live
   * "الحروف والتراكيب الصوتية" and "فوائد وتصويبات لغوية" sheets.
   *
   * scope: 'all' | 'phonetics' | 'notes'
   */
  function buildPhoneticsAndRulesQuestions(phoneticsItems, linguisticNotes, scope = 'all', seed = 1) {
    const pItems = Array.isArray(phoneticsItems) ? phoneticsItems : [];
    const nItems = Array.isArray(linguisticNotes) ? linguisticNotes : [];
    const candidates = [];

    // =========================================================
    // PART A: PHONETICS & ALPHABET QUESTIONS
    // =========================================================
    if ((scope === 'all' || scope === 'phonetics') && pItems.length >= 4) {
      for (const it of pItems) {
        // 1. Pronunciation of symbol / combination
        if (it.symbol && it.accuratePron) {
          const sameSec = pItems.filter((x) => x.index_ !== it.index_ && x.section === it.section);
          const otherSec = pItems.filter((x) => x.index_ !== it.index_ && x.section !== it.section);
          let distractors = pickDistinct(sameSec, it.accuratePron, (x) => x.accuratePron, 3);
          if (distractors.length < 3) {
            const extra = pickDistinct(otherSec, it.accuratePron, (x) => x.accuratePron, 3 - distractors.length);
            distractors = [...distractors, ...extra];
          }
          if (distractors.length >= 3) {
            const speakTarget = (it.example || it.symbol).replace(/\([^)]*\)/g, '').split(',')[0].trim();
            candidates.push({
              id: `pp-${it.index_}-${seed}`,
              type: 'phonetic_pron',
              badge: `${it.section} • النطق الصوتي`,
              prompt: 'ما النطق الصوتي الدقيق للحرف أو التركيب الألماني التالي؟',
              target: it.symbol,
              targetDir: 'ltr',
              speakText: speakTarget,
              options: shuffle([it.accuratePron, ...distractors]),
              optionsDir: 'rtl',
              correctAnswer: it.accuratePron,
              explanation: it.rules || '',
              example: it.example || '',
              ipa: it.accuratePron,
              subMeta: it.sheetPron ? `النطق في الورقة: ${it.sheetPron}` : '',
            });
          }
        }

        // 2. Match rule -> symbol (especially awesome for special combinations like ch, sch, chs, sp/st, -ig, ie, ei)
        if (it.symbol && it.rules && it.rules.length >= 18) {
          const maskedRule = maskSymbolInText(it.rules, it.symbol);
          const sameSec = pItems.filter((x) => x.index_ !== it.index_ && x.section === it.section);
          const otherSec = pItems.filter((x) => x.index_ !== it.index_ && x.section !== it.section);
          let distractors = pickDistinct(sameSec, it.symbol, (x) => x.symbol, 3);
          if (distractors.length < 3) {
            const extra = pickDistinct(otherSec, it.symbol, (x) => x.symbol, 3 - distractors.length);
            distractors = [...distractors, ...extra];
          }
          if (distractors.length >= 3) {
            const speakTarget = (it.example || it.symbol).replace(/\([^)]*\)/g, '').split(',')[0].trim();
            candidates.push({
              id: `pr-${it.index_}-${seed}`,
              type: 'phonetic_rule',
              badge: `${it.section} • قاعدة النطق`,
              prompt: 'أي حرف أو تركيب صوتي تنطبق عليه القاعدة التالية؟',
              target: maskedRule,
              targetDir: 'rtl',
              targetSmall: true,
              speakText: speakTarget,
              hideSpeakBeforeAnswer: true,
              options: shuffle([it.symbol, ...distractors]),
              optionsDir: 'ltr',
              correctAnswer: it.symbol,
              explanation: it.rules,
              example: it.example || '',
              ipa: it.accuratePron || '',
              subMeta: it.ipaOrAlt && it.ipaOrAlt !== '—' ? `الرمز / البديل: ${it.ipaOrAlt}` : '',
            });
          }
        }

        // 3. Umlaut / Eszett keyboard alternative (Ä->ae, Ö->oe, Ü->ue, ß->ss)
        if (
          it.section === 'حروف الإمالة والتراكيب' &&
          it.ipaOrAlt &&
          /^(ae|oe|ue|ss)$/i.test(it.ipaOrAlt.trim())
        ) {
          const allAlts = ['ae', 'oe', 'ue', 'ss'];
          const correctAlt = it.ipaOrAlt.trim().toLowerCase();
          candidates.push({
            id: `pa-${it.index_}-${seed}`,
            type: 'phonetic_alt',
            badge: 'حروف الإمالة • البديل الكتابي',
            prompt: 'ما البديل الكتابي القياسي للحرف الألماني التالي عند عدم توفره في لوحة المفاتيح؟',
            target: it.symbol,
            targetDir: 'ltr',
            speakText: it.symbol.split(/\s+/)[0],
            options: shuffle(allAlts),
            optionsDir: 'ltr',
            correctAnswer: correctAlt,
            explanation: it.rules || '',
            example: it.example || '',
            ipa: it.accuratePron || '',
            subMeta: '',
          });
        }
      }
    }

    // =========================================================
    // PART B: LINGUISTIC NOTES & CORRECTIONS QUESTIONS
    // =========================================================
    if ((scope === 'all' || scope === 'notes') && nItems.length >= 4) {
      for (const it of nItems) {
        // 4. Given linguistic issue -> pick the accurate scientific correction
        if (it.issue && it.correction) {
          const correctShort = shortenText(it.correction, 145);
          const others = nItems.filter((x) => x.index_ !== it.index_ && x.correction);
          const distractors = pickDistinct(others, correctShort, (x) => shortenText(x.correction, 145), 3);
          if (distractors.length >= 3) {
            const speakTarget = (it.examples || '').replace(/\([^)]*\)/g, '').split('/')[0].trim();
            candidates.push({
              id: `nc-${it.index_}-${seed}`,
              type: 'note_correction',
              badge: `${it.lesson} • فائدة لغوية`,
              prompt: 'ما التصويب أو القاعدة اللغوية الصحيحة لهذه المسألة؟',
              target: it.issue,
              targetDir: 'rtl',
              targetSmall: true,
              hintBox: it.originalNote ? `ما كُتب في الملاحظات: ${it.originalNote}` : '',
              speakText: speakTarget,
              hideSpeakBeforeAnswer: true,
              options: shuffle([correctShort, ...distractors]),
              optionsDir: 'rtl',
              optionsCompact: true,
              correctAnswer: correctShort,
              explanation: it.correction,
              example: it.examples || '',
              ipa: '',
              subMeta: it.originalNote ? `ما كُتب سابقاً: ${it.originalNote}` : '',
            });
          }
        }

        // 5. Given applied examples -> identify the linguistic rule / issue
        if (it.issue && it.examples && it.examples.length >= 6) {
          const others = nItems.filter((x) => x.index_ !== it.index_ && x.issue);
          const distractors = pickDistinct(others, it.issue, (x) => x.issue, 3);
          if (distractors.length >= 3) {
            const speakTarget = it.examples.replace(/\([^)]*\)/g, '').split('/')[0].trim();
            candidates.push({
              id: `ne-${it.index_}-${seed}`,
              type: 'note_example',
              badge: `${it.lesson} • أمثلة تطبيقية`,
              prompt: 'أي قاعدة أو فائدة لغوية توضّحها الأمثلة التالية؟',
              target: it.examples,
              targetDir: 'rtl',
              targetSmall: true,
              speakText: speakTarget,
              options: shuffle([it.issue, ...distractors]),
              optionsDir: 'rtl',
              optionsCompact: true,
              correctAnswer: it.issue,
              explanation: it.correction || '',
              example: it.examples,
              ipa: '',
              subMeta: it.originalNote ? `الملاحظة الأصلية: ${it.originalNote}` : '',
            });
          }
        }
      }
    }

    return shuffle(candidates);
  }

  window.PhoneticsQuiz = {
    buildPhoneticsAndRulesQuestions,
  };
})();
