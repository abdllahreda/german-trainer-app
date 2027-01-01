(function () {
  const STORAGE_KEY = 'german_trainer_lang_v1';

  const LANGS = [
    { id: 'ar', label: 'العربية', sub: 'الواجهة العربية (RTL)', dir: 'rtl', locale: 'ar-EG', code: 'AR' },
    { id: 'en', label: 'English', sub: 'English Interface (LTR)', dir: 'ltr', locale: 'en-US', code: 'EN' },
    { id: 'de', label: 'Deutsch', sub: 'Vollständige Immersion (LTR)', dir: 'ltr', locale: 'de-DE', code: 'DE' },
  ];

  // Comprehensive dictionary keyed by canonical Arabic UI strings (gettext-style).
  // In 'ar' mode, keys themselves are returned (with {placeholder} interpolation).
  // In 'en' and 'de' modes, idiomatic English / natural German (Goethe-style) translations are returned.
  const DICT = {
    // ── App Identity & Meta ───────────────────────────────────────────────────
    'مدرب اللغة الألمانية التفاعلي | A1': {
      en: 'Interactive German Trainer | A1',
      de: 'Interaktiver Deutschtrainer | A1',
    },
    'مدرب اللغة الألمانية التفاعلي': {
      en: 'Interactive German Trainer',
      de: 'Interaktiver Deutschtrainer',
    },
    'جاري تحميل مدرب اللغة الألمانية...': {
      en: 'Loading German Trainer...',
      de: 'Deutschtrainer wird geladen...',
    },
    'العودة للشاشة الرئيسية': {
      en: 'Back to Home',
      de: 'Zur Startseite',
    },
    '{n} مفردة وجملة': {
      en: '{n} items',
      de: '{n} Einträge',
    },

    // ── Top Bar & Primary Navigation ──────────────────────────────────────────
    'الرئيسية': { en: 'Home', de: 'Startseite' },
    'التدريب والاختبارات': { en: 'Practice & Quizzes', de: 'Üben & Quiz' },
    'التدريب': { en: 'Practice', de: 'Üben' },
    'المكتبة والمراجعة': { en: 'Study Library', de: 'Lernbibliothek' },
    'المكتبة': { en: 'Library', de: 'Bibliothek' },
    'أدائي': { en: 'My Performance', de: 'Meine Leistung' },
    'التقدم والإحصائيات': { en: 'Progress & Analytics', de: 'Fortschritt & Statistik' },
    'الاختبارات التفاعلية': { en: 'Interactive Quizzes', de: 'Interaktives Quiz' },
    'بنك الأخطاء': { en: 'Mistake Bank', de: 'Fehlerbank' },
    'المفردات والجمل': { en: 'Vocabulary & Sentences', de: 'Wortschatz & Sätze' },
    'الحروف الصوتية': { en: 'Phonetics', de: 'Aussprache' },
    'الفوائد اللغوية': { en: 'Grammar Notes', de: 'Sprachtipps' },
    'الفيديوهات والمصادر': { en: 'Videos & Resources', de: 'Videos & Medien' },
    'مترجم': { en: 'Translate', de: 'Übersetzer' },
    'المترجم الفوري (ألماني ↔ عربي ↔ إنجليزي)': {
      en: 'Instant Translator (DE ↔ AR ↔ EN)',
      de: 'Sofortübersetzer (DE ↔ AR ↔ EN)',
    },
    'التبديل للوضع النهاري': { en: 'Switch to Light Mode', de: 'Zum hellen Modus wechseln' },
    'التبديل للوضع الليلي': { en: 'Switch to Dark Mode', de: 'Zum dunklen Modus wechseln' },
    'تحديث الشيت': { en: 'Sync Sheet', de: 'Sync' },
    'تحديث من Google Sheet': { en: 'Sync from Google Sheet', de: 'Mit Google Sheet synchronisieren' },
    'تحديث تلقائي من Google Sheet': { en: 'Sync from Google Sheet', de: 'Mit Google Sheet synchronisieren' },
    'جاري التحديث...': { en: 'Syncing...', de: 'Wird synchronisiert...' },
    'الإعدادات وإدارة البيانات': { en: 'Settings & Data', de: 'Einstellungen & Daten' },
    'إدارة البيانات والمزامنة': { en: 'Settings, Language & Sync', de: 'Einstellungen, Sprache & Sync' },
    'إضافة': { en: 'Add', de: 'Neu' },
    'إضافة كلمة': { en: 'Add Word', de: 'Neues Wort' },

    // ── Home Hub ──────────────────────────────────────────────────────────────
    'استمع للتحية بالألمانية': { en: 'Listen to German greeting', de: 'Begrüßung anhören' },
    '— ماذا تريد أن تذاكر اليوم؟': {
      en: '— What would you like to study today?',
      de: '— Was möchtest du heute lernen?',
    },
    '{n} خطأ نشط': { en: '{n} active mistakes', de: '{n} aktive Fehler' },
    '8 أنواع أسئلة تفاعلية (معنى، أدوات، تصريف أفعال، جمل، استماع، كتابة وإملاء) مع بنك الأخطاء الذكي.': {
      en: '8 interactive quiz types (meaning, articles, verb conjugation, sentences, listening, writing) with a smart Mistake Bank.',
      de: '8 interaktive Fragetypen (Bedeutung, Artikel, Verbkonjugation, Sätze, Hören, Schreiben) mit intelligenter Fehlerbank.',
    },
    'ابدأ اختبار شامل': { en: 'Start Full Quiz', de: 'Komplettes Quiz starten' },
    'امتحان 25 سؤال': { en: '25-Question Exam', de: '25-Fragen-Test' },
    'بنك الأخطاء ({n})': { en: 'Mistake Bank ({n})', de: 'Fehlerbank ({n})' },
    '{n} مفردة': { en: '{n} items', de: '{n} Einträge' },
    'تصفّح المفردات والجمل بوضع القائمة أو البطاقات، مع مرجع الحروف الصوتية والفوائد اللغوية.': {
      en: 'Browse vocabulary and sentences in list or card view, plus the phonetics reference and grammar notes.',
      de: 'Wortschatz und Sätze als Liste oder Karten durchsuchen – inklusive Aussprache- und Grammatiktipps.',
    },
    'الصوتيات': { en: 'Phonetics', de: 'Aussprache' },
    'الحروف والتراكيب الصوتية': { en: 'Alphabet & Phonetics', de: 'Alphabet & Aussprache' },
    'الفوائد': { en: 'Notes', de: 'Tipps' },
    'الفوائد والتصويبات اللغوية': { en: 'Grammar Notes & Corrections', de: 'Sprachtipps & Korrekturen' },
    'فيديوهات': { en: 'Videos', de: 'Videos' },
    'استوديو فيديوهات يوتيوب': { en: 'Video & Resources Studio', de: 'Video- & Lernstudio' },
    '{n} درس': { en: '{n} lessons', de: '{n} Lektionen' },
    'تابع نشاطك اليومي خلال آخر 7 أيام، وتغطية كل درس، والتصنيفات التي تحتاج تركيزك.': {
      en: 'Track your 7-day study activity, coverage per lesson, and categories that need focus.',
      de: 'Verfolge deine 7-Tage-Aktivität, den Fortschritt pro Lektion und Themen zum Vertiefen.',
    },
    'المتدرَّب عليها: {a} / {b}': { en: 'Practiced: {a} / {b}', de: 'Geübt: {a} / {b}' },
    'عرض أدائي': { en: 'View My Performance', de: 'Leistung anzeigen' },
    'اختبر أخطائي مباشرة ({n})': { en: 'Quiz My Mistakes ({n})', de: 'Meine Fehler üben ({n})' },

    // ── Common Controls & Multi-Select Dropdown ───────────────────────────────
    'الكل': { en: 'All', de: 'Alle' },
    'عام': { en: 'General', de: 'Allgemein' },
    '✓ الكل محدد': { en: '✓ All selected', de: '✓ Alle ausgewählt' },
    'اختيار الكل (مسح)': { en: 'Select all (reset)', de: 'Alle auswählen (zurücksetzen)' },
    'تم': { en: 'Done', de: 'Fertig' },
    'ابحث داخل القائمة...': { en: 'Search list...', de: 'In der Liste suchen...' },
    'لا توجد نتائج': { en: 'No results', de: 'Keine Ergebnisse' },
    'المحدد ({n}): {list}': { en: 'Selected ({n}): {list}', de: 'Ausgewählt ({n}): {list}' },
    'إغلاق': { en: 'Close', de: 'Schließen' },
    'إغلاق (Esc)': { en: 'Close (Esc)', de: 'Schließen (Esc)' },
    'حفظ': { en: 'Save', de: 'Speichern' },
    'إلغاء': { en: 'Cancel', de: 'Abbrechen' },
    'مسح': { en: 'Clear', de: 'Löschen' },
    'تعديل': { en: 'Edit', de: 'Bearbeiten' },
    'حذف': { en: 'Delete', de: 'Löschen' },
    'استمع': { en: 'Listen', de: 'Anhören' },
    'استماع': { en: 'Listen', de: 'Anhören' },
    'بطيء': { en: 'Slow', de: 'Langsam' },
    'نطق': { en: 'Speak', de: 'Vorlesen' },
    'تلميح': { en: 'Hint', de: 'Hinweis' },
    'تحقق': { en: 'Check', de: 'Prüfen' },
    'تدرب': { en: 'Practice', de: 'Üben' },
    'فيديو': { en: 'Video', de: 'Video' },

    // ── Articles & Semantic Labels ────────────────────────────────────────────
    'der (مذكر)': { en: 'der (masculine)', de: 'der (maskulin)' },
    'die (مؤنث)': { en: 'die (feminine)', de: 'die (feminin)' },
    'das (محايد)': { en: 'das (neuter)', de: 'das (neutrum)' },
    'أخرى': { en: 'Other', de: 'Sonstige' },
    'أفعال / جمل / أخرى': { en: 'Verbs / Sentences / Other', de: 'Verben / Sätze / Sonstige' },
    'تصويب هام': { en: 'Key Correction', de: 'Wichtige Korrektur' },
    'تصويب وتنبيه لغوي هام': { en: 'Important linguistic correction', de: 'Wichtiger Sprachhinweis' },
    'ملاحظة': { en: 'Note', de: 'Hinweis' },
    'معلومة وملاحظة لغوية': { en: 'Linguistic note', de: 'Sprachhinweis' },
    'تفاصيل الورقة': { en: 'Sheet details', de: 'Notizen aus dem Heft' },

    // ── Quiz Modes, Filters & Question Types ──────────────────────────────────
    'جولة ذكية': { en: 'Smart Round', de: 'Smarte Runde' },
    'ابدأ جولة ذكية': { en: 'Start Smart Round', de: 'Smarte Runde starten' },
    'جولة #{n}': { en: 'Round #{n}', de: 'Runde #{n}' },
    'عرض نتيجة الجولة': { en: 'View Round Summary', de: 'Runden-Ergebnis anzeigen' },
    'اكتملت الجولة #{n}!': { en: 'Round #{n} Complete!', de: 'Runde #{n} abgeschlossen!' },
    'راجعت {n} كلمة بسؤال متنوّع لكل كلمة (الأولوية للكلمات الجديدة والأصعب).': {
      en: 'You covered {n} words with 1 varied question each (prioritizing unseen & tricky words).',
      de: 'Du hast {n} Wörter mit je 1 abwechslungsreichen Frage geübt (neue & schwierige zuerst).',
    },
    'جولة تانية بأنواع أسئلة مختلفة': {
      en: 'Next Round (New Question Types)',
      de: 'Nächste Runde (neue Fragetypen)',
    },
    'التبديل للاختبار الشامل': {
      en: 'Switch to Full Quiz',
      de: 'Zum kompletten Quiz wechseln',
    },
    'كلمات الجولة': { en: 'Words Covered', de: 'Geübte Wörter' },
    'مبروك! أتممت الاختبار الشامل!': {
      en: 'Congratulations! You finished the Full Quiz!',
      de: 'Glückwunsch! Komplettes Quiz abgeschlossen!',
    },
    'مبروك! أتممت جلسة مراجعة الأخطاء!': {
      en: 'Congratulations! You finished your Mistake Review!',
      de: 'Glückwunsch! Fehler-Übung abgeschlossen!',
    },
    'مبروك! أتقنت كل أخطائك! 🎉': {
      en: 'Congratulations! You mastered all your mistakes! 🎉',
      de: 'Glückwunsch! Alle Fehler gemeistert! 🎉',
    },
    'رائع! لم يتبقَّ أي خطأ نشط في بنك الأخطاء.': {
      en: 'Awesome! There are no active mistakes left in your Mistake Bank.',
      de: 'Super! Keine offenen Fehler mehr in deiner Fehlerbank.',
    },
    'عدد الأسئلة': { en: 'Questions', de: 'Fragen' },
    'إعادة الاختبار بترتيب جديد': { en: 'Restart Quiz (New Order)', de: 'Quiz neu starten (gemischt)' },
    'مراجعة الأخطاء المتبقية ({n})': {
      en: 'Review Remaining Mistakes ({n})',
      de: 'Verbleibende Fehler üben ({n})',
    },
    '🎧 اضغط «تشغيل الصوت» واستمع أولاً — ستظهر الاختيارات تلقائياً بعد انتهاء النطق.': {
      en: '🎧 Press "Play Audio" and listen first — the choices will appear automatically once it finishes.',
      de: '🎧 Drücke „Audio abspielen“ und hör zuerst zu — die Antworten erscheinen automatisch danach.',
    },
    '🔊 استمع جيداً وفكّر في المعنى — ستظهر الاختيارات فور انتهاء النطق...': {
      en: '🔊 Listen closely and think of the meaning — choices appear right after playback...',
      de: '🔊 Hör genau zu und denk nach — die Antworten erscheinen gleich danach...',
    },
    'إظهار الاختيارات بدون صوت': { en: 'Show choices without audio', de: 'Antworten ohne Ton anzeigen' },
    'امتحان شامل': { en: 'Full Exam', de: 'Voller Test' },
    'اختبر أخطائي': { en: 'Quiz Mistakes', de: 'Fehler üben' },
    'اختبار شامل': { en: 'Full Quiz', de: 'Komplettes Quiz' },
    'اختبار أخطائي': { en: 'My Mistakes Quiz', de: 'Fehler-Quiz' },
    'كل الدروس ({n})': { en: 'All Lessons ({n})', de: 'Alle Lektionen ({n})' },
    'كل الدروس': { en: 'All Lessons', de: 'Alle Lektionen' },
    'كل التصنيفات ({n})': { en: 'All Categories ({n})', de: 'Alle Kategorien ({n})' },
    'كل التصنيفات': { en: 'All Categories', de: 'Alle Kategorien' },
    'كل الأدوات ({n})': { en: 'All Articles ({n})', de: 'Alle Artikel ({n})' },
    'كل أنواع الأسئلة': { en: 'All Question Types', de: 'Alle Fragetypen' },
    'اختيار المعنى': { en: 'Meaning Choice', de: 'Bedeutung wählen' },
    'أداة التعريف': { en: 'Article', de: 'Artikel' },
    'أداة التعريف (der/die/das)': { en: 'Article (der/die/das)', de: 'Artikel (der/die/das)' },
    'تكوين الجمل': { en: 'Sentence Building', de: 'Satzbau' },
    'صح وخطأ': { en: 'True / False', de: 'Richtig / Falsch' },
    'أكمل الجملة': { en: 'Missing Word', de: 'Lückentext' },
    'استماع وفهم': { en: 'Listening', de: 'Hörverstehen' },
    'كتابة وإملاء': { en: 'Writing & Dictation', de: 'Schreiben & Diktat' },
    'كتابة وإملاء (Schreiben)': { en: 'Writing (Schreiben)', de: 'Schreiben & Diktat' },
    'تصريف الأفعال': { en: 'Verb Conjugation', de: 'Verbkonjugation' },
    'تصريف الأفعال (Konjugation)': { en: 'Verb Conjugation', de: 'Verbkonjugation' },
    'مضافة يدوياً': { en: 'Added manually', de: 'Manuell hinzugefügt' },

    // ── Quiz Prompts & Options ────────────────────────────────────────────────
    'ما المعنى العربي الصحيح للكلمة/العبارة:': {
      en: 'Choose the correct meaning for this German word/phrase:',
      de: 'Was bedeutet dieses Wort / dieser Ausdruck?',
    },
    'اختر أداة التعريف المناسبة للاسم الألماني:': {
      en: 'Choose the correct German article for this noun:',
      de: 'Wähle den richtigen Artikel für das Nomen:',
    },
    'رتّب الكلمات لتكوين الجملة الألمانية الصحيحة للمعنى:': {
      en: 'Arrange the words to build the correct German sentence:',
      de: 'Bringe die Wörter in die richtige Reihenfolge:',
    },
    'هل المعنى العربي التالي صحيح لهذه الكلمة/الجملة؟': {
      en: 'Is the following meaning correct for this German word/sentence?',
      de: 'Stimmt die folgende Bedeutung für dieses Wort / diesen Satz?',
    },
    'اختر الكلمة الألمانية المفقودة لإكمال الجملة:': {
      en: 'Choose the missing German word to complete the sentence:',
      de: 'Wähle das fehlende deutsche Wort aus:',
    },
    'استمع جيداً للكلمة أو الجملة بالألمانية ثم اختر المعنى العربي الصحيح:': {
      en: 'Listen carefully to the German audio and choose the correct meaning:',
      de: 'Hör genau zu und wähle die richtige Bedeutung:',
    },
    'اكتب الكلمة بالألمانية (مع أو بدون أداة التعريف، ويمكنك الاستماع كإملاء):': {
      en: 'Type the word in German (with or without article — or listen as dictation):',
      de: 'Schreib das Wort auf Deutsch (mit oder ohne Artikel – oder hör es als Diktat):',
    },
    'اكتب الكلمة أو العبارة بالألمانية (ويمكنك الاستماع للنطق كإملاء):': {
      en: 'Type the German word or phrase (you can also listen as dictation):',
      de: 'Schreib das Wort oder den Ausdruck auf Deutsch (auch als Diktat hörbar):',
    },
    'اختر التصريف الصحيح للفعل في المضارع مع الضمير المطلوب:': {
      en: 'Choose the correct present-tense conjugation (Präsens) for this pronoun:',
      de: 'Wähle die richtige Verbform im Präsens für das Pronomen:',
    },
    'صح': { en: 'True', de: 'Richtig' },
    'خطأ': { en: 'False', de: 'Falsch' },

    // ── Quiz Controls, Popovers & Feedback ────────────────────────────────────
    'تفاصيل الدرس والتصنيف': { en: 'Lesson & category details', de: 'Lektion & Kategorie' },
    'عرض الدرس والتصنيف': { en: 'Show lesson & category', de: 'Lektion & Kategorie anzeigen' },
    'تفاصيل السؤال': { en: 'Question Details', de: 'Fragedetails' },
    'الدرس:': { en: 'Lesson:', de: 'Lektion:' },
    'التصنيف:': { en: 'Category:', de: 'Kategorie:' },
    'شاهد شرح الدرس': { en: 'Watch lesson video', de: 'Lektion im Video ansehen' },
    'النتيجة الحالية': { en: 'Current score', de: 'Aktueller Punktestand' },
    'إعادة الاختبار': { en: 'Restart quiz', de: 'Quiz neu starten' },
    'تشغيل الصوت': { en: 'Play Audio', de: 'Audio abspielen' },
    'استماع بسرعة بطيئة': { en: 'Listen slowly', de: 'Langsam anhören' },
    'استماع للنطق بالألمانية (إملاء سمعي)': { en: 'Listen for dictation', de: 'Als Diktat anhören' },
    'استماع للإملاء': { en: 'Listen (Dictation)', de: 'Diktat anhören' },
    'استماع لمصدر الفعل بالألمانية': { en: 'Listen to verb infinitive', de: 'Infinitiv anhören' },
    'استماع للضمير مع التصريف الصحيح': { en: 'Listen to pronoun & verb form', de: 'Pronomen mit Verbform anhören' },
    'استماع للجملة مع سكتة مكان الكلمة المفقودة': {
      en: 'Listen to sentence (blank paused)',
      de: 'Satz anhören (Lücke pausiert)',
    },
    'استماع للنطق بالألمانية': { en: 'Listen to German pronunciation', de: 'Aussprache anhören' },
    'استمع للنطق بالألمانية': { en: 'Listen to German pronunciation', de: 'Aussprache anhören' },
    'الفعل:': { en: 'Verb:', de: 'Verb:' },
    'المعنى المقترح:': { en: 'Proposed meaning:', de: 'Vorgeschlagene Bedeutung:' },
    'المعنى:': { en: 'Meaning:', de: 'Bedeutung:' },
    'أحسنت! المعنى المقترح خاطئ. اختر المعنى الصحيح الآن:': {
      en: 'Correct! That meaning is false. Now pick the true meaning:',
      de: 'Richtig! Die Aussage ist falsch. Wähle jetzt die richtige Bedeutung:',
    },
    'اضغط على الكلمات بالأسفل لترتيب الجملة هنا...': {
      en: 'Tap the words below to build the sentence here...',
      de: 'Tippe unten auf die Wörter, um den Satz zu bilden...',
    },
    'اضغط لإزالة الكلمة': { en: 'Click to remove word', de: 'Klicken zum Entfernen' },
    'اضغط لإلغاء التحديد': { en: 'Click to deselect', de: 'Klicken zum Abwählen' },
    'اضغط لإضافة الكلمة': { en: 'Click to add word', de: 'Klicken zum Hinzufügen' },
    'تحقق من الجملة': { en: 'Check Sentence', de: 'Satz prüfen' },
    'مسح الكل': { en: 'Clear All', de: 'Alles löschen' },
    'مثال: Apfel أو der Apfel...': {
      en: 'e.g. Apfel or der Apfel...',
      de: 'z. B. Apfel oder der Apfel...',
    },
    'اكتب الكلمة بالألمانية هنا...': {
      en: 'Type the German word here...',
      de: 'Deutsches Wort hier eingeben...',
    },
    'إدراج الحرف {ch}': { en: 'Insert character {ch}', de: 'Zeichen {ch} einfügen' },
    'إظهار الإجابة': { en: 'Reveal Answer', de: 'Lösung zeigen' },
    'إجابة صحيحة! أحسنت': { en: 'Correct! Well done!', de: 'Richtig! Gut gemacht!' },
    'إجابة صحيحة! أحسنت (المعنى: {m})': {
      en: 'Correct! Well done (Meaning: {m})',
      de: 'Richtig! Gut gemacht (Bedeutung: {m})',
    },
    'إجابة غير صحيحة — الصواب: {a}': {
      en: 'Incorrect — Correct answer: {a}',
      de: 'Leider falsch — Richtig ist: {a}',
    },
    'إجابة غير صحيحة — الصواب: {a} (المعنى الصحيح: {m})': {
      en: 'Incorrect — Correct: {a} (True meaning: {m})',
      de: 'Leider falsch — Richtig: {a} (Bedeutung: {m})',
    },
    '🎉 تم إتقان الكلمة وتخرجت من بنك الأخطاء!': {
      en: '🎉 Word mastered & graduated from Mistake Bank!',
      de: '🎉 Wort gemeistert und aus der Fehlerbank entfernt!',
    },
    '✓ تقدم الإتقان: {a}/{b}': { en: '✓ Mastery progress: {a}/{b}', de: '✓ Fortschritt: {a}/{b}' },
    '📌 خطأ مزدوج — أُضيفتا لبنك الأخطاء (+ {w})': {
      en: '📌 Double mistake — both added to Mistake Bank (+ {w})',
      de: '📌 Doppelfehler — beide zur Fehlerbank hinzugefügt (+ {w})',
    },
    '📌 أُضيفت لبنك الأخطاء ({n})': {
      en: '📌 Added to Mistake Bank ({n})',
      de: '📌 Zur Fehlerbank hinzugefügt ({n})',
    },
    'الكتابة الصحيحة بالألمانية:': { en: 'Correct German spelling:', de: 'Richtige Schreibweise:' },
    'أما المعنى المقترح «{m}» فيقابله بالألمانية:': {
      en: 'The proposed meaning “{m}” in German is:',
      de: 'Die vorgeschlagene Bedeutung „{m}“ heißt auf Deutsch:',
    },
    'والمعنى الذي اخترته «{m}» يقابله بالألمانية:': {
      en: 'The meaning you picked “{m}” in German is:',
      de: 'Die gewählte Bedeutung „{m}“ heißt auf Deutsch:',
    },
    'أما المعنى الذي اخترته «{m}» فيقابله بالألمانية:': {
      en: 'The meaning you picked “{m}” in German is:',
      de: 'Die gewählte Bedeutung „{m}“ heißt auf Deutsch:',
    },
    'للفائدة — الكلمة التي اخترتها «{w}» تعني بالعربية:': {
      en: 'Good to know — the word you picked “{w}” means:',
      de: 'Gut zu wissen — das gewählte Wort „{w}“ bedeutet:',
    },
    'القاعدة: ': { en: 'Rule: ', de: 'Regel: ' },
    'النطق الصوتي النموذجي:': { en: 'Standard Pronunciation:', de: 'Standardaussprache:' },
    'مفردات داخل الجملة:': { en: 'Words in this sentence:', de: 'Wörter im Satz:' },
    'النطق في الورقة: ': { en: 'Sheet pronunciation: ', de: 'Aussprache (Heft): ' },
    'المعنى في الورقة: ': { en: 'Sheet meaning: ', de: 'Bedeutung (Heft): ' },
    'ملاحظة المعلم: ': { en: 'Teacher note: ', de: 'Lehrerhinweis: ' },
    'العودة للسؤال السابق': { en: 'Back to previous question', de: 'Zur vorherigen Frage' },
    'السؤال السابق': { en: 'Previous', de: 'Zurück' },
    'عرض النتيجة النهائية': { en: 'View Final Score', de: 'Endergebnis anzeigen' },
    'متابعة التالي': { en: 'Continue Next', de: 'Weiter' },
    'السؤال التالي': { en: 'Next Question', de: 'Nächste Frage' },
    'عرض ترجمة ونطق هذا الخيار': { en: 'Show meaning & audio for this option', de: 'Bedeutung & Audio anzeigen' },
    'عرض تفاصيل هذا الخيار': { en: 'Show details for this option', de: 'Details zu dieser Option' },

    // ── Writing Evaluator Notes (Full Immersion!) ─────────────────────────────
    'تذكير مهم (Großschreibung): إجابتك صحيحة، لكن الأسماء في الألمانية تبدأ دائماً بحرف كبير: {w}': {
      en: 'Capitalization tip (Großschreibung): Correct! Remember German nouns always start with a capital letter: {w}',
      de: 'Großschreibung-Hinweis: Richtig! Nomen werden im Deutschen immer großgeschrieben: {w}',
    },
    'كتابة الكلمة صحيحة، لكن أداة التعريف غير صحيحة! الصواب: {w}': {
      en: 'Spelling is right, but the article is wrong! Correct answer: {w}',
      de: 'Das Wort ist richtig geschrieben, aber der Artikel stimmt nicht! Richtig: {w}',
    },
    'انتبه لحروف الإمالة (ä / ö / ü / ß)! استخدم شريط الحروف الألمانية بالأسفل — الصواب: {w}': {
      en: 'Watch out for umlauts/ß (ä / ö / ü / ß)! Use the German key bar below — Correct: {w}',
      de: 'Achte auf Umlaute und ß (ä / ö / ü / ß)! Nutze die Tastenleiste unten — Richtig: {w}',
    },
    'إجابة صحيحة! (مرادف صحيح ومعتمد، والبطاقة الحالية تعرض أيضاً: {w})': {
      en: 'Correct! (Valid synonym from your sheet; this card also shows: {w})',
      de: 'Richtig! (Gültiges Synonym — diese Karte zeigt außerdem: {w})',
    },

    // ── Exam Completed & Empty Quiz States ────────────────────────────────────
    'اكتمل الامتحان الشامل!': { en: 'Exam Complete!', de: 'Test abgeschlossen!' },
    'ممتاز جداً! (Sehr gut!) مستواك رائع': {
      en: 'Excellent! (Sehr gut!) Outstanding performance.',
      de: 'Sehr gut! Deine Leistung ist hervorragend!',
    },
    'جيد جداً! (Gut gemacht!) واصل التقدم': {
      en: 'Very good! (Gut gemacht!) Keep up the great progress.',
      de: 'Gut gemacht! Mach weiter so!',
    },
    'بداية جيدة! (Weiter üben!) راجع البطاقات وحاول مجدداً': {
      en: 'Good start! (Weiter üben!) Review the cards and try again.',
      de: 'Guter Anfang! Weiter üben und noch einmal versuchen!',
    },
    'الدرجة النهائية': { en: 'Final Score', de: 'Endergebnis' },
    'النسبة المئوية': { en: 'Percentage', de: 'Prozent' },
    'بدء امتحان جديد (25 سؤال)': { en: 'Start New 25-Question Exam', de: 'Neuen 25-Fragen-Test starten' },
    'سجل درجات الامتحانات ({n})': { en: 'Exam Score History ({n})', de: 'Prüfungsverlauf ({n})' },
    'لا توجد أخطاء نشطة للاختبار حالياً!': {
      en: 'No active mistakes to quiz right now!',
      de: 'Derzeit gibt es keine aktiven Fehler zum Üben!',
    },
    'أي سؤال تغلط فيه في الاختبار الشامل أو امتحان 25 سؤال (أو أي كلمة تضع عليها علامة 🚩 من التلخيص) هتظهر هنا تلقائياً لمراجعتها وإتقانها.': {
      en: 'Any question you miss in quizzes (or any word you flag with 🚩 in the Library) will automatically appear here for mastery review.',
      de: 'Jede falsch beantwortete Frage (oder jedes mit 🚩 markierte Wort) erscheint automatisch hier zum gezielten Üben.',
    },
    'ابدأ الاختبار الشامل': { en: 'Start Full Quiz', de: 'Komplettes Quiz starten' },
    'لا توجد أسئلة مطابقة لهذا الفلتر. جرّب اختيار "كل الدروس" أو "اختبار شامل".': {
      en: 'No questions match this filter. Try selecting "All Lessons" or "Full Quiz".',
      de: 'Keine Fragen für diesen Filter gefunden. Wähle „Alle Lektionen“ oder „Komplettes Quiz“.',
    },

    // ── Verb Conjugation Mini-Table & Pronouns ────────────────────────────────
    'أنا': { en: 'I', de: 'ich' },
    'أنت': { en: 'you', de: 'du' },
    'هو / هي': { en: 'he / she / it', de: 'er / sie / es' },
    'نحن': { en: 'we', de: 'wir' },
    'أنتم': { en: 'you (pl.)', de: 'ihr' },
    'هم / حضرتك': { en: 'they / you (formal)', de: 'sie / Sie' },
    'أنا (متكلم مفرد)': { en: 'I (1st pers. sg.)', de: '1. Person Singular' },
    'أنت (مخاطب مفرد)': { en: 'you (2nd pers. sg.)', de: '2. Person Singular' },
    'هو / هي / محايد (غائب مفرد)': { en: 'he / she / it (3rd pers. sg.)', de: '3. Person Singular' },
    'نحن (متكلم جمع)': { en: 'we (1st pers. pl.)', de: '1. Person Plural' },
    'أنتم (مخاطب جمع)': { en: 'you all (2nd pers. pl.)', de: '2. Person Plural' },
    'هم / حضرتك (غائب جمع واحترام)': { en: 'they / you formal (3rd pl.)', de: '3. Person Plural / Höflichkeit' },
    'تصريف الفعل (Präsens) — {k}': {
      en: 'Verb Conjugation (Präsens) — {k}',
      de: 'Konjugation (Präsens) — {k}',
    },
    'اضغط على أي تصريف للاستماع 🔊': {
      en: 'Tap any form to listen 🔊',
      de: 'Zum Anhören auf eine Form tippen 🔊',
    },
    'استمع: {s}': { en: 'Listen: {s}', de: 'Anhören: {s}' },
    'شاذ أساسي': { en: 'Core irregular', de: 'Unregelmäßig (Grundverb)' },
    'شاذ': { en: 'Irregular', de: 'Unregelmäßig' },
    'فعل مساعد': { en: 'Modal verb', de: 'Modalverb' },
    'تغيير جذر (e → i)': { en: 'Stem change (e → i)', de: 'Vokalwechsel (e → i)' },
    'تغيير جذر (e → ie)': { en: 'Stem change (e → ie)', de: 'Vokalwechsel (e → ie)' },
    'تغيير جذر (a → ä)': { en: 'Stem change (a → ä)', de: 'Vokalwechsel (a → ä)' },
    'تغيير جذر (au → äu)': { en: 'Stem change (au → äu)', de: 'Vokalwechsel (au → äu)' },
    'منتظم (-eln)': { en: 'Regular (-eln)', de: 'Regelmäßig (-eln)' },
    'منتظم (-ern)': { en: 'Regular (-ern)', de: 'Regelmäßig (-ern)' },
    'منتظم (+e)': { en: 'Regular (+e)', de: 'Regelmäßig (+e)' },
    'منتظم (دمج s)': { en: 'Regular (s-merge)', de: 'Regelmäßig (s-Wegfall)' },
    'فعل منتظم': { en: 'Regular verb', de: 'Regelmäßiges Verb' },

    // ── Mistake Bank ──────────────────────────────────────────────────────────
    '☁️ فعّل الحفظ السحابي مرة واحدة عشان بنك الأخطاء والدرجات يتحفظوا في Google Sheet ويتزامنوا بين الآيفون واللابتوب:': {
      en: '☁️ Enable cloud sync once so your Mistake Bank & scores stay synced in Google Sheet across devices:',
      de: '☁️ Cloud-Speicherung einmalig aktivieren, um Fehlerbank & Ergebnisse über Google Sheet geräteübergreifend zu synchronisieren:',
    },
    'الرمز السري (PIN)': { en: 'Secret PIN', de: 'Geheim-PIN' },
    'أدخل الرمز السري (PIN)': { en: 'Enter secret PIN', de: 'Geheim-PIN eingeben' },
    'جاري التحقق...': { en: 'Verifying...', de: 'Wird geprüft...' },
    'تحقق...': { en: 'Checking...', de: 'Prüft...' },
    'تفعيل الحفظ': { en: 'Enable Cloud Save', de: 'Cloud aktivieren' },
    'تفعيل': { en: 'Activate', de: 'Aktivieren' },
    'تحتاج مراجعة الآن': { en: 'Needs Review Now', de: 'Jetzt wiederholen' },
    'كلمات تم إتقانها (2/2)': { en: 'Mastered Words (2/2)', de: 'Gemeisterte Wörter (2/2)' },
    'جاهز تتقن أخطاءك؟': { en: 'Ready to master your mistakes?', de: 'Bereit, deine Fehler zu meistern?' },
    'جاوب صح مرتين متتاليتين لتتخرج الكلمة': {
      en: 'Answer correctly twice in a row to graduate a word',
      de: 'Antworte zweimal hintereinander richtig, um ein Wort zu meistern',
    },
    'تحتاج مراجعة ({n})': { en: 'Needs Review ({n})', de: 'Zu wiederholen ({n})' },
    'تم إتقانها ({n})': { en: 'Mastered ({n})', de: 'Gemeistert ({n})' },
    'الكل ({n})': { en: 'All ({n})', de: 'Alle ({n})' },
    'تحتاج مراجعة': { en: 'Needs Review', de: 'Zu wiederholen' },
    'تم إتقانها': { en: 'Mastered', de: 'Gemeistert' },
    'ابحث في أخطائك...': { en: 'Search your mistakes...', de: 'In deinen Fehlern suchen...' },
    'الأكثر تكراراً للخطأ': { en: 'Most missed first', de: 'Häufigste Fehler zuerst' },
    'الأحدث خطأً': { en: 'Most recent first', de: 'Neueste zuerst' },
    '{n} كلمة': { en: '{n} words', de: '{n} Wörter' },
    'تم مسح الكلمات المتقنة من القائمة': { en: 'Cleared mastered words', de: 'Gemeisterte Wörter entfernt' },
    'مسح المتقنة ({n})': { en: 'Clear Mastered ({n})', de: 'Gemeisterte leeren ({n})' },
    'بنك الأخطاء فارغ حالياً — بداية ممتازة!': {
      en: 'Your Mistake Bank is empty — great start!',
      de: 'Deine Fehlerbank ist leer — toller Start!',
    },
    'أحسنت! أتقنت كل أخطاءك النشطة 🎉': {
      en: 'Awesome! You mastered all your active mistakes 🎉',
      de: 'Super! Du hast alle aktiven Fehler gemeistert 🎉',
    },
    'لا توجد كلمات مطابقة لهذا الفلتر': {
      en: 'No words match this filter',
      de: 'Keine Wörter für diesen Filter gefunden',
    },
    'أي سؤال تجاوب عليه خطأ في الاختبارات هيتسجل هنا تلقائياً، وتقدر كمان تضيف أي كلمة صعبة من تبويب "التلخيص والمراجعة" بضغطة على أيقونة العلم 🚩.': {
      en: 'Any missed quiz question is logged here automatically. You can also flag tough words in the Library using 🚩.',
      de: 'Jede falsche Quiz-Antwort wird automatisch hier gespeichert. Du kannst Wörter auch in der Bibliothek mit 🚩 markieren.',
    },
    'واصل التدريب في الاختبارات التفاعلية أو راجع الكلمات المتقنة.': {
      en: 'Keep practicing in interactive quizzes or review mastered words.',
      de: 'Übe weiter im Quiz oder wiederhole deine gemeisterten Wörter.',
    },
    'الانتقال للاختبارات التفاعلية': { en: 'Go to Interactive Quizzes', de: 'Zum interaktiven Quiz' },
    '✓ تم إتقانها': { en: '✓ Mastered', de: '✓ Gemeistert' },
    'أخطأت فيها مرة': { en: 'Missed 1 time', de: '1× verfehlt' },
    'أخطأت فيها {n} مرات': { en: 'Missed {n} times', de: '{n}× verfehlt' },
    'إتقان: {a} من {b}': { en: 'Mastery: {a} of {b}', de: 'Fortschritt: {a} von {b}' },
    'اختبرني': { en: 'Quiz me', de: 'Abfragen' },
    'أُعيدت الكلمة للمراجعة': { en: 'Word moved back to review', de: 'Wort wieder zur Wiederholung markiert' },
    'إعادة للمراجعة': { en: 'Review again', de: 'Erneut üben' },
    'تم تعليم الكلمة كمتقنة ✓': { en: 'Marked as mastered ✓', de: 'Als gemeistert markiert ✓' },
    'أتقنتها ✓': { en: 'Mastered ✓', de: 'Gemeistert ✓' },
    'تمت الإزالة من بنك الأخطاء': { en: 'Removed from Mistake Bank', de: 'Aus der Fehlerbank entfernt' },
    'حذف من بنك الأخطاء': { en: 'Remove from Mistake Bank', de: 'Aus der Fehlerbank entfernen' },

    // ── Summary & Library ─────────────────────────────────────────────────────
    'ابحث بالألمانية أو العربية أو الإنجليزية...': {
      en: 'Search in German, Arabic, or English...',
      de: 'Auf Deutsch, Arabisch oder Englisch suchen...',
    },
    'التبديل لوضع القائمة السريعة': { en: 'Switch to compact list view', de: 'Zur Listenansicht wechseln' },
    'التبديل لوضع البطاقات': { en: 'Switch to card view', de: 'Zur Kartenansicht wechseln' },
    'قائمة': { en: 'List', de: 'Liste' },
    'بطاقات': { en: 'Cards', de: 'Karten' },
    'مراجعة': { en: 'Review', de: 'Kartenmodus' },
    'مراجعة سريعة': { en: 'Flashcard Mode', de: 'Lernkarten' },
    'التصنيفات': { en: 'Categories', de: 'Kategorien' },
    'ملاحظات': { en: 'Notes', de: 'Notizen' },
    'الملاحظات': { en: 'Notes', de: 'Notizen' },
    'إخفاء الملاحظات': { en: 'Hide Notes', de: 'Notizen ausblenden' },
    'إظهار أو إخفاء الترجمة الإنجليزية': { en: 'Show/hide English translation', de: 'Englische Übersetzung ein-/ausblenden' },
    'إظهار أو إخفاء الترجمة الإنجليزية (EN)': { en: 'Show/hide English translation (EN)', de: 'Englische Übersetzung ein-/ausblenden (EN)' },
    'إظهار أو إخفاء التصنيف والدرس على البطاقات': { en: 'Show/hide lesson & category badges', de: 'Lektion & Kategorie auf Karten zeigen' },
    'إظهار أو إخفاء وسوم التصنيف والدرس على البطاقات والصفوف': {
      en: 'Show/hide lesson & category tags',
      de: 'Lektions- & Kategorie-Tags ein-/ausblenden',
    },
    'إظهار أو إخفاء الملاحظات في كل البطاقات': { en: 'Show/hide notes on all cards', de: 'Notizen auf allen Karten ein-/ausblenden' },
    'عرض الملاحظات وتفاصيل الورقة داخل كل البطاقات': {
      en: 'Show notes & sheet details inside all cards',
      de: 'Notizen & Heftdetails in allen Karten anzeigen',
    },
    'عرض البطاقات المريحة (3-4 في الصف)': { en: 'Comfortable cards view (3–4 per row)', de: 'Kartenansicht (3–4 pro Zeile)' },
    'عرض القائمة السريعة (سطر لكل كلمة)': { en: 'Fast list view (one row per word)', de: 'Kompakte Listenansicht' },
    '{n} بطاقة': { en: '{n} cards', de: '{n} Karten' },
    'بحث: "{q}"': { en: 'Search: "{q}"', de: 'Suche: „{q}“' },
    'شاهد في الفيديو': { en: 'Watch in Video', de: 'Im Video ansehen' },
    'فتح فيديو "{t}" على بداية {l}': {
      en: 'Open video “{t}” at start of {l}',
      de: 'Video „{t}“ am Anfang von {l} öffnen',
    },
    'مسح الفلاتر': { en: 'Clear Filters', de: 'Filter zurücksetzen' },
    'الألمانية (Wort)': { en: 'German (Wort)', de: 'Deutsch (Wort)' },
    'النطق الصوتي': { en: 'Pronunciation', de: 'Aussprache' },
    'المعنى بالعربية': { en: 'Arabic Meaning', de: 'Bedeutung (AR)' },
    'أُضيفت الكلمة لبنك الأخطاء 🚩': { en: 'Added to Mistake Bank 🚩', de: 'Zur Fehlerbank hinzugefügt 🚩' },
    'في بنك الأخطاء': { en: 'In Mistake Bank', de: 'In der Fehlerbank' },
    'في بنك الأخطاء (اضغط للإزالة)': { en: 'In Mistake Bank (click to remove)', de: 'In der Fehlerbank (klicken zum Entfernen)' },
    'موجودة في بنك الأخطاء (اضغط للإزالة)': { en: 'In Mistake Bank (click to remove)', de: 'In der Fehlerbank (klicken zum Entfernen)' },
    'إضافة لبنك الأخطاء': { en: 'Add to Mistake Bank', de: 'Zur Fehlerbank hinzufügen' },
    'إضافة لبنك الأخطاء للمراجعة': { en: 'Add to Mistake Bank for review', de: 'Zur Fehlerbank hinzufügen' },
    'نطق الورقة:': { en: 'Sheet pron.:', de: 'Heft-Aussprache:' },
    'معنى الورقة:': { en: 'Sheet meaning:', de: 'Heft-Bedeutung:' },
    'اضغط لإظهار المعنى والنطق': { en: 'Tap to reveal meaning & audio', de: 'Tippen zum Aufdecken' },

    // ── Progress & Analytics ──────────────────────────────────────────────────
    'سلسلة المذاكرة': { en: 'Study Streak', de: 'Lernserie' },
    'يوم': { en: 'days', de: 'Tage' },
    'اليوم: {a} سؤال • الأطول: {b}': { en: 'Today: {a} Qs • Best: {b}', de: 'Heute: {a} Fr. • Rekord: {b}' },
    'دقة الإجابات': { en: 'Accuracy', de: 'Genauigkeit' },
    '{a} صحيح من {b} سؤال': { en: '{a} correct out of {b}', de: '{a} von {b} richtig' },
    'تغطية المنهج': { en: 'Curriculum Coverage', de: 'Lernabdeckung' },
    '{a} / {b} مفردة تم التدرب عليها': { en: '{a} / {b} items practiced', de: '{a} / {b} Wörter geübt' },
    'امتحانات 25 سؤال': { en: '25-Question Exams', de: '25-Fragen-Tests' },
    '{a} امتحان • الأعلى: {b}%': { en: '{a} exams • Best: {b}%', de: '{a} Tests • Beste: {b}%' },
    'لم تكتمل امتحانات بعد': { en: 'No exams completed yet', de: 'Noch keine Tests abgeschlossen' },
    'نشاطك خلال آخر 7 أيام': { en: 'Your Last 7 Days', de: 'Aktivität der letzten 7 Tage' },
    'عدد الأسئلة المجابة يومياً': { en: 'Questions answered per day', de: 'Beantwortete Fragen pro Tag' },
    'اليوم': { en: 'Today', de: 'Heute' },
    '{l}: {a} سؤال ({c} صحيح)': { en: '{l}: {a} questions ({c} correct)', de: '{l}: {a} Fragen ({c} richtig)' },
    'تصنيفات تحتاج تركيزك': { en: 'Categories Needing Focus', de: 'Kategorien zum Vertiefen' },
    '{n} أخطاء نشطة': { en: '{n} active mistakes', de: '{n} aktive Fehler' },
    'دقة {n}%': { en: '{n}% accuracy', de: '{n}% Genauigkeit' },
    'تقدمك في الدروس ({n})': { en: 'Lesson Progress ({n})', de: 'Fortschritt pro Lektion ({n})' },
    'اضغط "اختبر" للتدرب على أي درس مباشرة': {
      en: 'Click "Quiz" to practice any lesson directly',
      de: 'Klicke auf „Lektion üben“, um direkt zu starten',
    },
    '{n} أخطاء': { en: '{n} mistakes', de: '{n} Fehler' },
    'الدقة: {n}%': { en: 'Accuracy: {n}%', de: 'Genauigkeit: {n}%' },
    'لم يُختبر بعد': { en: 'Not tested yet', de: 'Noch nicht geübt' },
    'مشاهدة {l} في الفيديو': { en: 'Watch {l} in video', de: '{l} im Video ansehen' },
    'اختبر هذا الدرس': { en: 'Quiz this lesson', de: 'Lektion üben' },

    // ── Phonetics & Linguistic Notes ──────────────────────────────────────────
    'ابحث عن حرف أو تركيب أو قاعدة...': {
      en: 'Search letter, combination, or rule...',
      de: 'Nach Buchstabe, Laut oder Regel suchen...',
    },
    'النتائج: {n}': { en: 'Results: {n}', de: 'Ergebnisse: {n}' },
    '{n} عنصر': { en: '{n} items', de: '{n} Einträge' },
    'لا توجد حروف أو تراكيب صوتية مطابقة للبحث.': {
      en: 'No matching letters or phonetic rules found.',
      de: 'Keine passenden Buchstaben oder Lautregeln gefunden.',
    },
    'استماع لنطق الحرف': { en: 'Listen to letter pronunciation', de: 'Buchstaben anhören' },
    'مثال: ': { en: 'Example: ', de: 'Beispiel: ' },
    'استماع للمثال': { en: 'Listen to example', de: 'Beispiel anhören' },
    'كل الأقسام والدروس ({n})': { en: 'All Sections & Lessons ({n})', de: 'Alle Abschnitte & Lektionen ({n})' },
    '{n} فائدة': { en: '{n} notes', de: '{n} Tipps' },
    'لا توجد فوائد أو تصويبات مطابقة للبحث.': {
      en: 'No matching grammar notes found.',
      de: 'Keine passenden Sprachtipps gefunden.',
    },
    'ما كُتب في الملاحظات: ': { en: 'Original note: ', de: 'Ursprüngliche Notiz: ' },
    'أمثلة تطبيقية: ': { en: 'Examples: ', de: 'Beispiele: ' },
    'استماع للأمثلة': { en: 'Listen to examples', de: 'Beispiele anhören' },

    // ── Video & Resources Studio ──────────────────────────────────────────────
    'يوتيوب': { en: 'YouTube', de: 'YouTube' },
    'إنستجرام': { en: 'Instagram', de: 'Instagram' },
    'فيسبوك': { en: 'Facebook', de: 'Facebook' },
    'تيك توك': { en: 'TikTok', de: 'TikTok' },
    'رابط تعليمي': { en: 'Web Link', de: 'Lernlink' },
    'فتح في يوتيوب': { en: 'Open in YouTube', de: 'Auf YouTube öffnen' },
    'فتح في إنستجرام': { en: 'Open in Instagram', de: 'Auf Instagram öffnen' },
    'فتح في فيسبوك': { en: 'Open in Facebook', de: 'Auf Facebook öffnen' },
    'فتح في تيك توك': { en: 'Open in TikTok', de: 'Auf TikTok öffnen' },
    'فتح الرابط': { en: 'Open Link', de: 'Link öffnen' },
    'استوديو الفيديوهات والمصادر التعليمية': {
      en: 'Video & Learning Resources Studio',
      de: 'Video- & Lernmedien-Studio',
    },
    'الصق رابط يوتيوب، ريل إنستجرام، فيسبوك، تيك توك أو أي رابط تعليمي — وتعلم مع المترجم والقاموس في نفس الشاشة': {
      en: 'Paste a YouTube video, Instagram Reel, Facebook/TikTok link, or any study URL — learn alongside your translator & dictionary.',
      de: 'Füge einen YouTube-, Instagram-Reel-, Facebook-, TikTok- oder Lernlink ein — und lerne direkt mit Übersetzer & Wörterbuch.',
    },
    'رابط يوتيوب، ريل إنستجرام، فيسبوك، تيك توك أو أي موقع...': {
      en: 'YouTube, Instagram Reel, Facebook, TikTok, or any URL...',
      de: 'YouTube-, Instagram-Reel-, Facebook-, TikTok- oder Weblink...',
    },
    'عنوان اختياري (مفيد للريلز والروابط)': {
      en: 'Optional title (great for Reels & links)',
      de: 'Optionaler Titel (ideal für Reels & Links)',
    },
    'جاري الجلب...': { en: 'Fetching...', de: 'Wird geladen...' },
    'مكتبة الفيديوهات والمصادر جاهزة لدروسك!': {
      en: 'Your Video & Resources Library is ready!',
      de: 'Deine Video- & Medienbibliothek ist bereit!',
    },
    'انسخ رابط أي فيديو أو Playlist من يوتيوب، أو ريل إنستجرام تعليمي، أو فيديو فيسبوك / تيك توك، أو أي مقال تعليمي — وتابعهم كلهم من مكان واحد مع المترجم والقاموس والملاحظات!': {
      en: 'Paste any YouTube video/playlist, educational Instagram Reel, Facebook/TikTok video, or article — study everything in one place with translator, dictionary & notes.',
      de: 'Füge beliebige YouTube-Videos/Playlists, Instagram-Reels, Facebook-/TikTok-Clips oder Lernartikel hinzu — alles an einem Ort mit Übersetzer und Notizen!',
    },
    'إظهار الفيديو': { en: 'Show video', de: 'Video einblenden' },
    'طي للصوت فقط': { en: 'Collapse to audio only', de: 'Nur Audio (minimieren)' },
    'تصغير الحجم': { en: 'Smaller size', de: 'Verkleinern' },
    'تكبير الحجم': { en: 'Larger size', de: 'Vergrößern' },
    'العودة لشاشة الفيديو الكاملة': { en: 'Return to full video studio', de: 'Zurück zur Vollansicht' },
    'إغلاق المشغّل المصغّر': { en: 'Close mini-player', de: 'Mini-Player schließen' },
    '{l} في نافذة جديدة': { en: '{l} in a new tab', de: '{l} in neuem Tab' },
    '{n} دروس مرتبطة': { en: '{n} linked lessons', de: '{n} verknüpfte Lektionen' },
    '{n} دروس': { en: '{n} lessons', de: '{n} Lektionen' },
    'قائمة تشغيل (Playlist)': { en: 'Playlist', de: 'Playlist' },
    'اكتب عنواناً واضحاً للفيديو أو الريل...': {
      en: 'Enter a clear title for this video or Reel...',
      de: 'Klaren Titel für Video oder Reel eingeben...',
    },
    'تعديل العنوان': { en: 'Edit title', de: 'Titel bearbeiten' },
    'ابدأ الدرس القادم': { en: 'Start Next Lesson', de: 'Nächste Lektion starten' },
    'استكمل من آخر توقف': { en: 'Resume Last Position', de: 'Ab letzter Stelle fortsetzen' },
    'استكمال المشاهدة من آخر لحظة توقفت عندها': {
      en: 'Resume playback where you left off',
      de: 'Wiedergabe an der letzten Position fortsetzen',
    },
    'ترجم كلمة سمعتها': { en: 'Translate a word', de: 'Wort übersetzen' },
    'إضافة كلمة لقاموسي': { en: 'Add word to dictionary', de: 'Wort hinzufügen' },
    'مشغّل عائم': { en: 'Mini-Player', de: 'Mini-Player' },
    'تصغير الفيديو كمشغّل عائم ومواصلة تصفح الكلمات والاختبارات': {
      en: 'Float video as a mini-player while browsing words & quizzes',
      de: 'Video als schwebenden Mini-Player beim Lernen weiterlaufen lassen',
    },
    'دروس المنهج في هذا الفيديو': { en: 'Linked Lessons in This Video', de: 'Verknüpfte Lektionen in diesem Video' },
    'إخفاء ▲': { en: 'Hide ▲', de: 'Ausblenden ▲' },
    'إظهار ▼': { en: 'Show ▼', de: 'Einblenden ▼' },
    'إخفاء قائمة الدروس': { en: 'Hide lessons list', de: 'Lektionsliste ausblenden' },
    'إظهار قائمة الدروس': { en: 'Show lessons list', de: 'Lektionsliste einblenden' },
    'محفوظة دائماً ✓': { en: 'Saved permanently ✓', de: 'Dauerhaft gespeichert ✓' },
    'ربط دروس بهذا الفيديو': { en: 'Link lessons to this video', de: 'Lektionen verknüpfen' },
    'ربط كل الدروس ({n})': { en: 'Link all lessons ({n})', de: 'Alle Lektionen verknüpfen ({n})' },
    'اربط هذا الفيديو بدروسه من الشيت مرة واحدة — هيتحفظ الربط للأبد وتقدر تخفي وتظهر الدروس في أي وقت وتقفز للفيديو من أي درس في التطبيق!': {
      en: 'Link this video to your Sheet lessons once — saved permanently so you can jump straight to the right timestamp from any lesson!',
      de: 'Verknüpfe dieses Video einmalig mit deinen Lektionen — dauerhaft gespeichert für den direkten Sprung zur richtigen Stelle!',
    },
    'فصول الفيديو (Chapters)': { en: 'Video Chapters', de: 'Videokapitel' },
    'إخفاء الفصول': { en: 'Hide chapters', de: 'Kapitel ausblenden' },
    'إظهار الفصول': { en: 'Show chapters', de: 'Kapitel einblenden' },
    'تحديث تلقائي': { en: 'Refresh Auto', de: 'Automatisch aktualisieren' },
    'جلب الفصول تلقائياً': { en: 'Auto-Fetch Chapters', de: 'Kapitel automatisch laden' },
    'لصق فصول يدوياً (اختياري)': { en: 'Paste chapters manually (optional)', de: 'Kapitel manuell einfügen (optional)' },
    'لصق يدوي': { en: 'Paste', de: 'Einfügen' },
    'مسح قائمة الفصول': { en: 'Clear chapters', de: 'Kapitel löschen' },
    'الصق فصول الفيديو هنا (اختياري)، مثلاً:\n00:00 المقدمة\n01:25 التحيات الصباحية': {
      en: 'Paste video chapters here (optional), e.g.:\n00:00 Introduction\n01:25 Morning Greetings',
      de: 'Videokapitel hier einfügen (optional), z. B.:\n00:00 Einführung\n01:25 Begrüßungen',
    },
    'استخراج الفصول': { en: 'Extract Chapters', de: 'Kapitel übernehmen' },
    'ابحث داخل فصول الفيديو (مثلاً: الحروف، الأفعال، ch)...': {
      en: 'Search inside chapters (e.g. verbs, alphabet, ch)...',
      de: 'In Kapiteln suchen (z. B. Verben, Alphabet, ch)...',
    },
    'اضغط "جلب الفصول تلقائياً" لسحب فصول الفيديو الرسمية من يوتيوب والتنقّل بينها فوراً بدون إعادة تحميل الفيديو.': {
      en: 'Click "Auto-Fetch Chapters" to pull official YouTube chapters and jump instantly without reloading.',
      de: 'Klicke auf „Kapitel automatisch laden“, um offizielle YouTube-Kapitel ohne Neuladen abzurufen.',
    },
    'ملاحظاتك على هذا الفيديو ({n})': { en: 'Your Notes on This Video ({n})', de: 'Deine Notizen zu diesem Video ({n})' },
    'اضغط على أي توقيت للانتقال إليه مباشرة': {
      en: 'Click any timestamp to jump directly to it',
      de: 'Klicke auf einen Zeitstempel, um direkt dorthin zu springen',
    },
    'توقيت اختياري مثل 04:20': { en: 'Optional timestamp like 04:20', de: 'Optionaler Zeitstempel z. B. 04:20' },
    'التقاط التوقيت الحالي للفيديو تلقائياً': {
      en: 'Capture current video timestamp',
      de: 'Aktuelle Videoposition übernehmen',
    },
    'اكتب قاعدة أو جملة مهمة سمعتها...': {
      en: 'Write down a rule or useful sentence you heard...',
      de: 'Notiere eine Regel oder einen wichtigen Satz...',
    },
    'حفظ الملحوظة': { en: 'Save Note', de: 'Notiz speichern' },
    'الانتقال لهذا التوقيت في الفيديو': { en: 'Jump to this timestamp', de: 'Zu dieser Stelle springen' },
    'حذف الملحوظة': { en: 'Delete note', de: 'Notiz löschen' },
    'مكتبة الفيديوهات والمصادر ({n})': { en: 'Video & Resources Library ({n})', de: 'Video- & Medienbibliothek ({n})' },
    'ابحث في فيديوهاتك أو ملاحظاتك...': {
      en: 'Search your videos or notes...',
      de: 'In Videos oder Notizen suchen...',
    },
    '{n} ملاحظة': { en: '{n} notes', de: '{n} Notizen' },
    'حذف الفيديو': { en: 'Delete video', de: 'Video löschen' },
    'الآن': { en: 'Now', de: 'Jetzt' },

    // ── Add / Edit Word Drawer ────────────────────────────────────────────────
    'تعديل المفردة / الجملة': { en: 'Edit Word / Sentence', de: 'Wort / Satz bearbeiten' },
    'إضافة كلمة لقاموسك': { en: 'Add Word to Dictionary', de: 'Wort zum Wörterbuch hinzufügen' },
    'جاري التحقق الموثّق من الأداة والنطق (Wiktionary)...': {
      en: 'Verifying article & pronunciation via Wiktionary...',
      de: 'Artikel & Aussprache werden über Wiktionary geprüft...',
    },
    'موثّق من القاموس الألماني (Wiktionary) ✓': {
      en: 'Verified from German Wiktionary ✓',
      de: 'Durch Wiktionary bestätigt ✓',
    },
    'تمت التعبئة التلقائية — راجع واضغط حفظ': {
      en: 'Auto-filled — review and click Save',
      de: 'Automatisch ausgefüllt — prüfen und speichern',
    },
    'تُضاف في أي درس؟': { en: 'Add to which lesson?', de: 'Zu welcher Lektion hinzufügen?' },
    ' (درسك الحالي)': { en: ' (Current lesson)', de: ' (Aktuelle Lektion)' },
    '+ إنشاء درس جديد...': { en: '+ Create new lesson...', de: '+ Neue Lektion erstellen...' },
    'اكتب اسم الدرس الجديد (مثلاً: الدرس 18 أو كلمات خارجية)': {
      en: 'Enter new lesson name (e.g. Lesson 18 or Extra Vocab)',
      de: 'Neuen Lektionsnamen eingeben (z. B. Lektion 18)',
    },
    'الكلمة بالألمانية (Wort) *': { en: 'German Word (Wort) *', de: 'Deutsches Wort (Wort) *' },
    'استماع للنطق': { en: 'Listen to pronunciation', de: 'Aussprache anhören' },
    'توليد الأداة والنطق الصوتي والتصنيف تلقائياً من الكلمة الألمانية': {
      en: 'Auto-detect article, IPA & category from the German word',
      de: 'Artikel, IPA & Kategorie automatisch ermitteln',
    },
    'تعبئة تلقائية': { en: 'Auto-fill', de: 'Auto-Ausfüllen' },
    'المعنى المعتمد بالعربية *': { en: 'Arabic Meaning *', de: 'Arabische Bedeutung *' },
    'المعنى بالإنجليزية (EN)': { en: 'English Meaning (EN)', de: 'Englische Bedeutung (EN)' },
    'أداة التعريف والنوع': { en: 'Article & Word Type', de: 'Artikel & Wortart' },
    'فعل': { en: 'Verb', de: 'Verb' },
    'جملة': { en: 'Sentence', de: 'Satz' },
    'التصنيف / القاعدة': { en: 'Category / Topic', de: 'Kategorie / Thema' },
    'النطق الصوتي النموذجي': { en: 'Standard Pronunciation (IPA)', de: 'Standardaussprache (IPA)' },
    'ملاحظات (اختياري)': { en: 'Notes (optional)', de: 'Notizen (optional)' },
    'ملحوظة قصيرة أو مثال...': { en: 'Short note or example...', de: 'Kurze Notiz oder Beispiel...' },
    'إخفاء حقول الورقة ▲': { en: 'Hide paper-sheet fields ▲', de: 'Heftfelder ausblenden ▲' },
    'حقول الورقة (النطق/المعنى في الورقة — اختياري) ▼': {
      en: 'Paper-sheet fields (optional) ▼',
      de: 'Heftfelder (optional) ▼',
    },
    'النطق في الورقة': { en: 'Sheet pronunciation', de: 'Aussprache im Heft' },
    'المعنى في الورقة': { en: 'Sheet meaning', de: 'Bedeutung im Heft' },
    'حفظ التغييرات': { en: 'Save Changes', de: 'Änderungen speichern' },
    'حفظ الكلمة': { en: 'Save Word', de: 'Wort speichern' },

    // ── Settings & Data Management Modal ──────────────────────────────────────
    'الإعدادات والمزامنة مع الشيت': {
      en: 'Settings & Google Sheet Sync',
      de: 'Einstellungen & Sheet-Synchronisierung',
    },
    'لغة واجهة التطبيق': { en: 'App Interface Language', de: 'App-Sprache' },
    'غيّر لغة العناوين والأسئلة والأزرار — بينما تبقى ترجمات الكلمات ومحتوى الشيت كما هي.': {
      en: 'Changes menus, buttons, and quiz prompts — while your vocabulary translations from Google Sheets stay intact.',
      de: 'Ändert Menüs, Schaltflächen und Quizfragen — deine Vokabelübersetzungen aus Google Sheets bleiben unverändert.',
    },
    'مزامنة Google Sheet التلقائية': {
      en: 'Automatic Google Sheet Sync',
      de: 'Automatische Google-Sheet-Synchronisierung',
    },
    'متزامن': { en: 'Synced', de: 'Synchronisiert' },
    'تعذر الاتصال': { en: 'Connection error', de: 'Verbindungsfehler' },
    'وضع أوفلاين': { en: 'Offline mode', de: 'Offline-Modus' },
    'آخر تحديث ناجح:': { en: 'Last synced:', de: 'Zuletzt synchronisiert:' },
    'تحديث تلقائي عند فتح التطبيق': { en: 'Auto-sync when opening the app', de: 'Beim Öffnen automatisch synchronisieren' },
    'تحديث الآن من الشيت': { en: 'Sync Now', de: 'Jetzt synchronisieren' },
    'فتح الشيت': { en: 'Open Sheet', de: 'Sheet öffnen' },
    'الحفظ السحابي الدائم في الشيت': { en: 'Permanent Cloud Save in Sheet', de: 'Dauerhafte Cloud-Speicherung' },
    'جاري الحفظ...': { en: 'Saving...', de: 'Wird gespeichert...' },
    'مفعّل ✓ (قراءة + كتابة)': { en: 'Enabled ✓ (Read + Write)', de: 'Aktiv ✓ (Lesen + Schreiben)' },
    'للقراءة فقط': { en: 'Read-only', de: 'Nur Lesen' },
    'بنك الأخطاء وسجل الامتحانات وتعديلات الكلمات بتتحفظ تلقائياً جوه الـ Google Sheet بتاعك وتتزامن بين الآيفون واللابتوب.': {
      en: 'Your Mistake Bank, exam scores, and word edits are saved automatically to your Google Sheet and synced across devices.',
      de: 'Fehlerbank, Testergebnisse und Vokabeländerungen werden automatisch in deinem Google Sheet gespeichert und synchronisiert.',
    },
    'تم إيقاف الحفظ السحابي على هذا الجهاز': {
      en: 'Cloud save disabled on this device',
      de: 'Cloud-Speicherung auf diesem Gerät deaktiviert',
    },
    'تغيير أو إيقاف الرمز السري على هذا الجهاز': {
      en: 'Change or disable PIN on this device',
      de: 'PIN auf diesem Gerät ändern oder deaktivieren',
    },
    'أدخل الرمز السري (PIN) مرة واحدة على هذا الجهاز لحفظ بنك الأخطاء وسجل الامتحانات والكلمات الجديدة مباشرة في Google Sheet.': {
      en: 'Enter your secret PIN once on this device to save your Mistake Bank, exam history, and new words directly to Google Sheet.',
      de: 'Gib deine Geheim-PIN einmalig auf diesem Gerät ein, um Fehlerbank, Tests und neue Wörter direkt in Google Sheet zu speichern.',
    },
    'المفردات والجمل:': { en: 'Vocabulary & Sentences:', de: 'Wortschatz & Sätze:' },
    'الحروف الصوتية:': { en: 'Phonetics:', de: 'Aussprache:' },
    'الفوائد اللغوية:': { en: 'Grammar Notes:', de: 'Sprachtipps:' },
    'بنك الأخطاء (نشط):': { en: 'Mistake Bank (active):', de: 'Fehlerbank (aktiv):' },
    'سجل الامتحانات:': { en: 'Exam History:', de: 'Prüfungsverlauf:' },
    'إجمالي الأخطاء المسجلة:': { en: 'Total Logged Mistakes:', de: 'Gesamtanzahl Fehler:' },
    'تحديث نسخة التطبيق ({v})': { en: 'Check App Update ({v})', de: 'App-Update prüfen ({v})' },
    'تم تنزيل النسخة الاحتياطية (JSON)': { en: 'Backup downloaded (JSON)', de: 'Backup heruntergeladen (JSON)' },
    'تصدير نسخة احتياطية (JSON)': { en: 'Export Backup (JSON)', de: 'Backup exportieren (JSON)' },
    'استيراد نسخة احتياطية': { en: 'Import Backup', de: 'Backup importieren' },
    'هل تريد استعادة النسخة المدمجة ومسح التعديلات المحلية؟ يمكنك التحديث بعدها من الشيت.': {
      en: 'Restore bundled defaults and clear local changes? You can re-sync from Google Sheet afterward.',
      de: 'Lokale Daten zurücksetzen und Standarddaten laden? Danach kannst du wieder mit dem Sheet synchronisieren.',
    },
    'تمت إعادة الضبط بنجاح': { en: 'Local data reset successfully', de: 'Lokale Daten zurückgesetzt' },
    'إعادة ضبط البيانات المحلية': { en: 'Reset Local Data', de: 'Lokale Daten zurücksetzen' },

    // ── Instant Translator Drawer ─────────────────────────────────────────────
    'الألمانية (DE)': { en: 'German (DE)', de: 'Deutsch (DE)' },
    'العربية (AR)': { en: 'Arabic (AR)', de: 'Arabisch (AR)' },
    'الإنجليزية (EN)': { en: 'English (EN)', de: 'Englisch (EN)' },
    'المترجم الفوري': { en: 'Instant Translator', de: 'Sofortübersetzer' },
    'قاموسك الشخصي أولاً + ترجمة أونلاين فورية': {
      en: 'Your personal dictionary first + instant online translation',
      de: 'Zuerst dein eigenes Wörterbuch + sofortige Online-Übersetzung',
    },
    'لغة المصدر': { en: 'Source language', de: 'Ausgangssprache' },
    'تبديل اللغتين': { en: 'Swap languages', de: 'Sprachen tauschen' },
    'لغة الترجمة': { en: 'Target language', de: 'Zielsprache' },
    'اكتب كلمة أو جملة بالألمانية (أو بالعربية للتحويل التلقائي)...': {
      en: 'Type a word or sentence in German (or Arabic to auto-flip)...',
      de: 'Wort oder Satz auf Deutsch eingeben (oder Arabisch zum automatischen Wechsel)...',
    },
    'اكتب كلمة أو جملة بالعربية لترجمتها...': {
      en: 'Type a word or sentence in Arabic to translate...',
      de: 'Wort oder Satz auf Arabisch zum Übersetzen eingeben...',
    },
    'اكتب كلمة أو جملة للترجمة...': {
      en: 'Type a word or sentence to translate...',
      de: 'Wort oder Satz zum Übersetzen eingeben...',
    },
    'مسح النص': { en: 'Clear text', de: 'Text löschen' },
    'استماع للنص الألماني': { en: 'Listen to German text', de: 'Deutschen Text anhören' },
    'جاري الترجمة...': { en: 'Translating...', de: 'Wird übersetzt...' },
    'ترجم الآن': { en: 'Translate Now', de: 'Jetzt übersetzen' },
    'استماع بطيء': { en: 'Listen slowly', de: 'Langsam anhören' },
    'الجمع:': { en: 'Plural:', de: 'Plural:' },
    'معانٍ أخرى محتملة:': { en: 'Other possible meanings:', de: 'Weitere mögliche Bedeutungen:' },
    'أضفها لقاموسي (Google Sheet)': {
      en: 'Add to My Dictionary (Google Sheet)',
      de: 'Zu meinem Wörterbuch hinzufügen',
    },
    'للترقية لـ Google Translate الرسمي: حدّث Code.gs': {
      en: 'To upgrade to official Google Translate: update Code.gs',
      de: 'Für offizielles Google Translate: Code.gs aktualisieren',
    },
    'من قاموسك الشخصي ({n})': { en: 'From Your Dictionary ({n})', de: 'Aus deinem Wörterbuch ({n})' },
    'موجود بالفعل في الشيت ✓': { en: 'Already in your Sheet ✓', de: 'Bereits im Sheet vorhanden ✓' },
    'النطق: ': { en: 'Pron.: ', de: 'Aussprache: ' },
    'آخر الترجمات ({n})': { en: 'Recent Translations ({n})', de: 'Letzte Übersetzungen ({n})' },
    'مسح السجل': { en: 'Clear History', de: 'Verlauf löschen' },

    // ── Toasts, Errors & Update Banner ────────────────────────────────────────
    'تم تفعيل الحفظ السحابي الدائم في Google Sheet ✓': {
      en: 'Permanent cloud save enabled in Google Sheet ✓',
      de: 'Dauerhafte Cloud-Speicherung aktiviert ✓',
    },
    'الرمز السري غير صحيح': { en: 'Incorrect PIN', de: 'Falsche PIN' },
    'الرمز السري غير صحيح — تأكد من الرقم وحاول مجدداً': {
      en: 'Incorrect PIN — please double-check and try again',
      de: 'Falsche PIN — bitte prüfen und erneut versuchen',
    },
    'تعذر الاتصال بـ Google Sheet، تأكد من الإنترنت': {
      en: 'Could not reach Google Sheet — check your connection',
      de: 'Keine Verbindung zu Google Sheet — Internet prüfen',
    },
    'الرمز السري تغيّر — أدخل الرمز الجديد لتفعيل الحفظ السحابي': {
      en: 'PIN changed — enter the new PIN to re-enable cloud save',
      de: 'PIN geändert — neue PIN für Cloud-Speicherung eingeben',
    },
    'أنت غير متصل بالإنترنت حالياً — يتم عرض آخر نسخة محفوظة.': {
      en: 'You are currently offline — showing the last saved version.',
      de: 'Du bist offline — die zuletzt gespeicherte Version wird angezeigt.',
    },
    'لا يوجد اتصال بالإنترنت — يتم عرض النسخة المحفوظة': {
      en: 'No internet connection — showing cached data',
      de: 'Keine Internetverbindung — gespeicherte Daten werden angezeigt',
    },
    'تمت المزامنة بنجاح مع Google Sheet ✓': {
      en: 'Synced successfully with Google Sheet ✓',
      de: 'Erfolgreich mit Google Sheet synchronisiert ✓',
    },
    'تم تحديث البيانات تلقائياً من الشيت (+{n} صف جديد)': {
      en: 'Auto-synced from Sheet (+{n} new rows)',
      de: 'Automatisch aktualisiert (+{n} neue Zeilen)',
    },
    'تعذر الاتصال بـ Google Sheet': { en: 'Failed to connect to Google Sheet', de: 'Verbindung zu Google Sheet fehlgeschlagen' },
    'تعذر التحديث من Google Sheet': { en: 'Could not sync from Google Sheet', de: 'Synchronisierung fehlgeschlagen' },
    'تم حفظ التعديل في Google Sheet ✓': { en: 'Changes saved to Google Sheet ✓', de: 'Änderungen in Google Sheet gespeichert ✓' },
    'تمت إضافة الكلمة في Google Sheet مباشرة ✓': {
      en: 'Word added directly to Google Sheet ✓',
      de: 'Wort direkt in Google Sheet hinzugefügt ✓',
    },
    'تم حذف الصف من Google Sheet ✓': { en: 'Row deleted from Google Sheet ✓', de: 'Zeile aus Google Sheet gelöscht ✓' },
    'يتوفر تحديث جديد للتطبيق': { en: 'A new app update is available', de: 'Ein neues App-Update ist verfügbar' },
    'تحديث الآن': { en: 'Update Now', de: 'Jetzt aktualisieren' },
    'لاحقاً': { en: 'Later', de: 'Später' },
    'تم تحديث البطاقة بنجاح': { en: 'Card updated successfully', de: 'Karte erfolgreich aktualisiert' },
    'تمت إضافة "{w}" إلى {l} ✓': { en: 'Added “{w}” to {l} ✓', de: '„{w}“ zu {l} hinzugefügt ✓' },
    'تمت إضافة "{w}" إلى قاموسك ✓': { en: 'Added “{w}” to your dictionary ✓', de: '„{w}“ zum Wörterbuch hinzugefügt ✓' },
    'تم حذف "{w}"': { en: 'Deleted “{w}”', de: '„{w}“ gelöscht' },
    'تم استيراد النسخة الاحتياطية بنجاح': { en: 'Backup imported successfully', de: 'Backup erfolgreich importiert' },
    'ملف النسخة الاحتياطية غير صالح': { en: 'Invalid backup file', de: 'Ungültige Backup-Datei' },
    'اكتب كلمة أو جملة أولاً للترجمة': { en: 'Enter a word or sentence first', de: 'Gib zuerst ein Wort oder einen Satz ein' },
    'أنت غير متصل بالإنترنت حالياً — يمكنك البحث في قاموسك الشخصي بالأسفل.': {
      en: 'You are offline — you can still search your personal dictionary below.',
      de: 'Du bist offline — du kannst unten dein eigenes Wörterbuch durchsuchen.',
    },
    'تعذر الحصول على ترجمة حالياً — حاول مرة أخرى': {
      en: 'Could not translate right now — please try again',
      de: 'Übersetzung derzeit nicht möglich — bitte erneut versuchen',
    },
    'تعذر الاتصال بخدمة الترجمة حالياً': {
      en: 'Translation service is unavailable right now',
      de: 'Übersetzungsdienst derzeit nicht erreichbar',
    },
    'الصق رابط فيديو يوتيوب، ريل إنستجرام، فيسبوك، تيك توك أو أي رابط تعليمي أولاً': {
      en: 'Paste a YouTube, Instagram Reel, Facebook, TikTok, or learning link first',
      de: 'Füge zuerst einen YouTube-, Instagram-, Facebook-, TikTok- oder Lernlink ein',
    },
    'الرابط غير صالح — الصق رابطاً كاملاً من يوتيوب أو إنستجرام أو فيسبوك أو أي موقع تعليمي': {
      en: 'Invalid URL — paste a complete link from YouTube, Instagram, Facebook, or any learning site',
      de: 'Ungültiger Link — füge eine vollständige URL ein',
    },
    'هذا المصدر موجود بالفعل في مكتبتك — تم فتحه الآن': {
      en: 'This resource is already in your library — opened it now',
      de: 'Diese Quelle ist bereits in deiner Bibliothek — jetzt geöffnet',
    },
    'تمت إضافة الفيديو وجلب {n} فصول تلقائياً ✓': {
      en: 'Video added & {n} chapters fetched automatically ✓',
      de: 'Video hinzugefügt & {n} Kapitel automatisch geladen ✓',
    },
    'تمت إضافة رابط {p} إلى مكتبتك ✓': {
      en: 'Added {p} link to your library ✓',
      de: '{p}-Link zu deiner Bibliothek hinzugefügt ✓',
    },
    'تم حذف الفيديو من مكتبتك': { en: 'Removed video from your library', de: 'Video aus der Bibliothek entfernt' },
    'تم تحديث العنوان وحفظه ✓': { en: 'Title updated and saved ✓', de: 'Titel aktualisiert & gespeichert ✓' },
    'تم حفظ الملحوظة على الفيديو ✓': { en: 'Video note saved ✓', de: 'Videonotiz gespeichert ✓' },
    'تم جلب {n} فصول من يوتيوب تلقائياً وحفظها ✓': {
      en: 'Fetched & saved {n} YouTube chapters automatically ✓',
      de: '{n} YouTube-Kapitel automatisch geladen & gespeichert ✓',
    },
    'هذا الفيديو لا يحتوي على فصول مقسمة على يوتيوب.': {
      en: 'This video does not have chapters on YouTube.',
      de: 'Dieses Video hat keine Kapitel auf YouTube.',
    },
    'لم يتم العثور على توقيتات صالحة — الصق نصاً مثل: 00:00 المقدمة / 01:45 التحيات': {
      en: 'No valid timestamps found — paste lines like: 00:00 Intro / 01:45 Greetings',
      de: 'Keine gültigen Zeitstempel gefunden — z. B.: 00:00 Intro / 01:45 Begrüßungen',
    },
    'تم استخراج {n} فصول بنجاح ✓': { en: 'Extracted {n} chapters ✓', de: '{n} Kapitel erfolgreich übernommen ✓' },
    'تم ربط {n} دروس بهذا الفيديو وحفظها للأبد ✓': {
      en: 'Linked {n} lessons to this video permanently ✓',
      de: '{n} Lektionen dauerhaft mit diesem Video verknüpft ✓',
    },
    'تم تغيير اللغة إلى {l} ✓': {
      en: 'Language switched to {l} ✓',
      de: 'Sprache auf {l} umgestellt ✓',
    },
    'مساعد فهم الواجهة بالعربية': {
      en: 'Arabic UI Translation Helper',
      de: 'Arabische Übersetzungshilfe (UI)',
    },
    'عند استخدام الألمانية أو الإنجليزية، يعرض تلميحاً أنيقاً بالمعنى العربي + النطق الصوتي لأي زر أو عنوان.': {
      en: 'In German or English mode, shows a subtle Arabic meaning pill + audio for any button or label.',
      de: 'Zeigt im Deutsch-/Englisch-Modus dezent die arabische Bedeutung + Aussprache für Buttons & Titel.',
    },
    'تلقائي (0.55ث)': { en: 'Auto (0.55s)', de: 'Auto (0,55s)' },
    'توقف بالماوس / مطوّلاً': { en: 'Pause hover / Hold', de: 'Kurz ruhen / Halten' },
    'مع مفتاح Alt': { en: 'With Alt Key', de: 'Mit Alt-Taste' },
    'Alt + ماوس / مطوّلاً': { en: 'Alt + Hover / Hold', de: 'Alt + Maus / Halten' },
    'إيقاف': { en: 'Off', de: 'Aus' },
    'انغماس كامل': { en: 'Full Immersion', de: 'Volle Immersion' },
    'استمع لنطق هذا العنصر بالألمانية': {
      en: 'Listen to German pronunciation',
      de: 'Deutsche Aussprache anhören',
    },
    'صباح الخير': { en: 'Good morning!', de: 'Guten Morgen!' },
    'نهارك سعيد': { en: 'Good day!', de: 'Guten Tag!' },
    'مساء الخير': { en: 'Good evening!', de: 'Guten Abend!' },
    'ليلة سعيدة': { en: 'Good night!', de: 'Gute Nacht!' },
  };

  function getSavedLang() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === 'ar' || v === 'en' || v === 'de') return v;
    } catch (e) {}
    return 'ar';
  }

  let currentLang = getSavedLang();

  function applyDocumentLang(lang) {
    if (typeof document === 'undefined') return;
    const info = LANGS.find((l) => l.id === lang) || LANGS[0];
    document.documentElement.lang = info.id;
    document.documentElement.dir = info.dir;
    document.title = t('مدرب اللغة الألمانية التفاعلي | A1', null, info.id);
  }

  function setLang(lang) {
    const valid = lang === 'en' || lang === 'de' ? lang : 'ar';
    currentLang = valid;
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch (e) {}
    applyDocumentLang(valid);
    return valid;
  }

  function getLang() {
    return currentLang;
  }

  function getLangInfo(langOverride) {
    const code = langOverride || currentLang;
    return LANGS.find((l) => l.id === code) || LANGS[0];
  }

  function isRtl(langOverride) {
    return getLangInfo(langOverride).dir === 'rtl';
  }

  function getLocale(langOverride) {
    return getLangInfo(langOverride).locale;
  }

  function interpolate(template, vars) {
    if (!vars || typeof template !== 'string') return template;
    return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
      vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : `{${k}}`
    );
  }

  function t(arKey, vars, langOverride) {
    const lang = langOverride || currentLang;
    if (lang === 'ar') {
      return interpolate(arKey, vars);
    }
    const entry = DICT[arKey];
    const translated = entry && entry[lang] ? entry[lang] : arKey;
    return interpolate(translated, vars);
  }

  // Inline 3-language choice helper for dynamic/rule strings
  function pick(ar, en, de, langOverride) {
    const lang = langOverride || currentLang;
    if (lang === 'en') return en;
    if (lang === 'de') return de;
    return ar;
  }

  // Lazy reverse-lookup index (DE/EN rendered UI text -> Arabic meaning)
  // Powers the zero-overhead Immersive UI Translation Helper.
  const reverseCache = {};

  function normalizeLookupText(str) {
    return String(str || '').replace(/\s+/g, ' ').trim();
  }

  function stripTrailingColon(str) {
    return normalizeLookupText(str).replace(/[:：]\s*$/, '').trim();
  }

  function escapeRegexLiteral(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function getReverseIndex(lang) {
    if (lang !== 'de' && lang !== 'en') return null;
    if (reverseCache[lang]) return reverseCache[lang];

    const exact = new Map();
    const templates = [];

    const addExact = (translated, arKey) => {
      const clean = normalizeLookupText(translated);
      if (!clean) return;
      if (!exact.has(clean)) exact.set(clean, arKey);
      const noColon = stripTrailingColon(clean);
      if (noColon && !exact.has(noColon)) exact.set(noColon, arKey);
    };

    for (const arKey of Object.keys(DICT)) {
      const entry = DICT[arKey];
      const val = entry && entry[lang];
      if (!val || typeof val !== 'string') continue;

      if (/\{[a-zA-Z0-9_]+\}/.test(val)) {
        const varNames = [];
        let pattern = '';
        let lastIdx = 0;
        const placeholderRe = /\{([a-zA-Z0-9_]+)\}/g;
        let m;
        while ((m = placeholderRe.exec(val)) !== null) {
          pattern += escapeRegexLiteral(val.slice(lastIdx, m.index));
          varNames.push(m[1]);
          pattern += '(.+?)';
          lastIdx = m.index + m[0].length;
        }
        pattern += escapeRegexLiteral(val.slice(lastIdx));
        const staticLen = val.replace(/\{[a-zA-Z0-9_]+\}/g, '').trim().length;
        try {
          templates.push({
            regex: new RegExp(`^${pattern}$`),
            varNames,
            arKey,
            staticLen,
          });
        } catch (e) {}
      } else {
        addExact(val, arKey);
      }
    }

    // Prefer more specific templates first
    templates.sort((a, b) => b.staticLen - a.staticLen);
    reverseCache[lang] = { exact, templates };
    return reverseCache[lang];
  }

  function lookupArabicForText(rawText, langOverride) {
    const lang = langOverride || currentLang;
    if (lang !== 'de' && lang !== 'en') return null;
    const idx = getReverseIndex(lang);
    if (!idx) return null;

    const clean = normalizeLookupText(rawText);
    if (!clean || clean.length > 180) return null;
    if (!/[A-Za-zÄÖÜäöüß]/.test(clean)) return null;

    const candidates = [clean];
    const noColon = stripTrailingColon(clean);
    if (noColon && noColon !== clean) candidates.push(noColon);
    // Handle buttons whose innerText includes a trailing badge number (e.g. "Fehler-Quiz 74")
    const noTrailCount = noColon.replace(/\s+\d+$/, '').trim();
    if (noTrailCount && noTrailCount !== noColon && noTrailCount.length >= 2) {
      candidates.push(noTrailCount);
    }

    for (const cand of candidates) {
      const hit = idx.exact.get(cand);
      if (hit) {
        return {
          arabic: stripTrailingColon(hit),
          sourceText: cand,
        };
      }
    }

    for (const cand of candidates) {
      for (let i = 0; i < idx.templates.length; i++) {
        const tpl = idx.templates[i];
        const m = tpl.regex.exec(cand);
        if (m) {
          const vars = {};
          for (let j = 0; j < tpl.varNames.length; j++) {
            vars[tpl.varNames[j]] = m[j + 1];
          }
          return {
            arabic: stripTrailingColon(interpolate(tpl.arKey, vars)),
            sourceText: cand,
          };
        }
      }
    }

    return null;
  }

  // Apply on initial load
  applyDocumentLang(currentLang);

  window.AppI18n = {
    STORAGE_KEY,
    LANGS,
    DICT,
    getLang,
    setLang,
    getLangInfo,
    isRtl,
    getLocale,
    applyDocumentLang,
    t,
    pick,
    lookupArabicForText,
  };
})();
