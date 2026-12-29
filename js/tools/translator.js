window.initTranslator = function () {
  const { copyText } = window.AppUtils;

  // 135+ Ngôn ngữ toàn cầu với lá cờ emoji, mã dịch (Google/MyMemory) và mã phát âm BCP-47
  const WORLD_LANGUAGES = [
    // Phổ biến
    { code: 'auto', tts: 'vi-VN', flag: 'SVG_GLOBE', name: 'Tự động nhận diện', kw: 'tu dong auto detect' },
    { code: 'vi', tts: 'vi-VN', flag: '🇻🇳', name: 'Tiếng Việt', kw: 'viet nam vietnamese' },
    { code: 'en', tts: 'en-US', flag: '🇺🇸', name: 'Tiếng Anh (English)', kw: 'anh english my usa uk' },
    { code: 'zh-CN', tts: 'zh-CN', flag: '🇨🇳', name: 'Tiếng Trung Giản thể (中文)', kw: 'trung quoc hoa chinese mandarin' },
    { code: 'zh-TW', tts: 'zh-TW', flag: '🇹🇼', name: 'Tiếng Trung Phồn thể (繁體)', kw: 'dai loan trung quoc traditional chinese' },
    { code: 'ja', tts: 'ja-JP', flag: '🇯🇵', name: 'Tiếng Nhật (日本語)', kw: 'nhat ban japanese' },
    { code: 'ko', tts: 'ko-KR', flag: '🇰🇷', name: 'Tiếng Hàn (한국어)', kw: 'han quoc korean' },
    { code: 'fr', tts: 'fr-FR', flag: '🇫🇷', name: 'Tiếng Pháp (Français)', kw: 'phap french' },
    { code: 'de', tts: 'de-DE', flag: '🇩🇪', name: 'Tiếng Đức (Deutsch)', kw: 'duc german' },
    { code: 'es', tts: 'es-ES', flag: '🇪🇸', name: 'Tiếng Tây Ban Nha (Español)', kw: 'tay ban nha spanish' },
    { code: 'ru', tts: 'ru-RU', flag: '🇷🇺', name: 'Tiếng Nga (Русский)', kw: 'nga russian' },
    { code: 'th', tts: 'th-TH', flag: '🇹🇭', name: 'Tiếng Thái (ไทย)', kw: 'thai lan thai' },
    { code: 'id', tts: 'id-ID', flag: '🇮🇩', name: 'Tiếng Indonesia', kw: 'indonesia indo' },
    { code: 'ms', tts: 'ms-MY', flag: '🇲🇾', name: 'Tiếng Mã Lai (Bahasa Melayu)', kw: 'malaysia ma lai malay' },
    { code: 'pt', tts: 'pt-PT', flag: '🇵🇹', name: 'Tiếng Bồ Đào Nha (Português)', kw: 'bo dao nha brazil portuguese' },
    { code: 'it', tts: 'it-IT', flag: '🇮🇹', name: 'Tiếng Ý (Italiano)', kw: 'y italian' },
    { code: 'ar', tts: 'ar-SA', flag: '🇸🇦', name: 'Tiếng Ả Rập (العربية)', kw: 'a rap arabic saudi' },
    { code: 'hi', tts: 'hi-IN', flag: '🇮🇳', name: 'Tiếng Hindi (हिन्दी)', kw: 'an do hindi india' },

    // Châu Á & Thái Bình Dương
    { code: 'km', tts: 'km-KH', flag: '🇰🇭', name: 'Tiếng Khmer (ខ្មែរ)', kw: 'campuchia khmer cambodia' },
    { code: 'lo', tts: 'lo-LA', flag: '🇱🇦', name: 'Tiếng Lào (ລາວ)', kw: 'lao laos' },
    { code: 'my', tts: 'my-MM', flag: '🇲🇲', name: 'Tiếng Miến Điện (မြန်မာ)', kw: 'myanmar mien dien burmese' },
    { code: 'tl', tts: 'fil-PH', flag: '🇵🇭', name: 'Tiếng Philippines (Tagalog)', kw: 'philippines tagalog filipino' },
    { code: 'ceb', tts: 'ceb-PH', flag: '🇵🇭', name: 'Tiếng Cebuano', kw: 'philippines cebuano' },
    { code: 'ilo', tts: 'ilo-PH', flag: '🇵🇭', name: 'Tiếng Ilocano', kw: 'philippines ilocano' },
    { code: 'jw', tts: 'jv-ID', flag: '🇮🇩', name: 'Tiếng Java (Basa Jawa)', kw: 'indonesia javanese java' },
    { code: 'su', tts: 'su-ID', flag: '🇮🇩', name: 'Tiếng Sunda', kw: 'indonesia sundanese' },
    { code: 'bn', tts: 'bn-BD', flag: '🇧🇩', name: 'Tiếng Bengal (বাংলা)', kw: 'bangladesh bengali' },
    { code: 'ur', tts: 'ur-PK', flag: '🇵🇰', name: 'Tiếng Urdu (اردو)', kw: 'pakistan urdu' },
    { code: 'pa', tts: 'pa-IN', flag: '🇮🇳', name: 'Tiếng Punjab (ਪੰਜਾਬੀ)', kw: 'an do punjabi' },
    { code: 'ta', tts: 'ta-IN', flag: '🇮🇳', name: 'Tiếng Tamil (தமிழ்)', kw: 'an do sri lanka tamil' },
    { code: 'te', tts: 'te-IN', flag: '🇮🇳', name: 'Tiếng Telugu (తెలుగు)', kw: 'an do telugu' },
    { code: 'mr', tts: 'mr-IN', flag: '🇮🇳', name: 'Tiếng Marathi (मराठी)', kw: 'an do marathi' },
    { code: 'gu', tts: 'gu-IN', flag: '🇮🇳', name: 'Tiếng Gujarat (ગુજરાતી)', kw: 'an do gujarati' },
    { code: 'kn', tts: 'kn-IN', flag: '🇮🇳', name: 'Tiếng Kannada (ಕನ್ನಡ)', kw: 'an do kannada' },
    { code: 'ml', tts: 'ml-IN', flag: '🇮🇳', name: 'Tiếng Malayalam (മലയാളം)', kw: 'an do malayalam' },
    { code: 'or', tts: 'or-IN', flag: '🇮🇳', name: 'Tiếng Odia (ଓଡ଼ିଆ)', kw: 'an do odia oriya' },
    { code: 'as', tts: 'as-IN', flag: '🇮🇳', name: 'Tiếng Assam (অসমীয়া)', kw: 'an do assamese' },
    { code: 'sa', tts: 'sa-IN', flag: '🇮🇳', name: 'Tiếng Phạn (संस्कृतम्)', kw: 'phan sanskrit an do' },
    { code: 'ne', tts: 'ne-NP', flag: '🇳🇵', name: 'Tiếng Nepal (नेपाली)', kw: 'nepal nepali' },
    { code: 'si', tts: 'si-LK', flag: '🇱🇰', name: 'Tiếng Sinhala (සිංහල)', kw: 'sri lanka sinhala' },
    { code: 'dv', tts: 'dv-MV', flag: '🇲🇻', name: 'Tiếng Dhivehi', kw: 'maldives dhivehi' },
    { code: 'mn', tts: 'mn-MN', flag: '🇲🇳', name: 'Tiếng Mông Cổ (Монгол)', kw: 'mong co mongolian' },
    { code: 'kk', tts: 'kk-KZ', flag: '🇰🇿', name: 'Tiếng Kazakh (Қазақ)', kw: 'kazakhstan kazakh' },
    { code: 'uz', tts: 'uz-UZ', flag: '🇺🇿', name: 'Tiếng Uzbek (Oʻzbek)', kw: 'uzbekistan uzbek' },
    { code: 'ky', tts: 'ky-KG', flag: '🇰🇬', name: 'Tiếng Kyrgyz (Кыргызча)', kw: 'kyrgyzstan kyrgyz' },
    { code: 'tg', tts: 'tg-TJ', flag: '🇹🇯', name: 'Tiếng Tajik (Тоҷикӣ)', kw: 'tajikistan tajik' },
    { code: 'tk', tts: 'tk-TM', flag: '🇹🇲', name: 'Tiếng Turkmen (Türkmen)', kw: 'turkmenistan turkmen' },
    { code: 'ug', tts: 'ug-CN', flag: '🇨🇳', name: 'Tiếng Duy Ngô Nhĩ (ئۇيغۇرچە)', kw: 'uyghur duy ngo nhi' },
    { code: 'bo', tts: 'bo-CN', flag: '🇨🇳', name: 'Tiếng Tây Tạng (བོད་སྐད)', kw: 'tay tang tibetan' },
    { code: 'ps', tts: 'ps-AF', flag: '🇦🇫', name: 'Tiếng Pashto (پښتو)', kw: 'afghanistan pashto' },
    { code: 'sd', tts: 'sd-PK', flag: '🇵🇰', name: 'Tiếng Sindhi (سنڌي)', kw: 'pakistan sindhi' },
    { code: 'mi', tts: 'mi-NZ', flag: '🇳🇿', name: 'Tiếng Māori', kw: 'new zealand maori' },
    { code: 'sm', tts: 'sm-WS', flag: '🇼🇸', name: 'Tiếng Samoa', kw: 'samoa samoan' },
    { code: 'haw', tts: 'haw-US', flag: '🇺🇸', name: 'Tiếng Hawaii (ʻŌlelo Hawaiʻi)', kw: 'hawaii hawaiian' },

    // Châu Âu
    { code: 'nl', tts: 'nl-NL', flag: '🇳🇱', name: 'Tiếng Hà Lan (Nederlands)', kw: 'ha lan dutch' },
    { code: 'pl', tts: 'pl-PL', flag: '🇵🇱', name: 'Tiếng Ba Lan (Polski)', kw: 'ba lan polish' },
    { code: 'uk', tts: 'uk-UA', flag: '🇺🇦', name: 'Tiếng Ukraina (Українська)', kw: 'ukraina ukrainian' },
    { code: 'tr', tts: 'tr-TR', flag: '🇹🇷', name: 'Tiếng Thổ Nhĩ Kỳ (Türkçe)', kw: 'tho nhi ky turkish' },
    { code: 'el', tts: 'el-GR', flag: '🇬🇷', name: 'Tiếng Hy Lạp (Ελληνικά)', kw: 'hy lap greek' },
    { code: 'sv', tts: 'sv-SE', flag: '🇸🇪', name: 'Tiếng Thụy Điển (Svenska)', kw: 'thuy dien swedish' },
    { code: 'no', tts: 'nb-NO', flag: '🇳🇴', name: 'Tiếng Na Uy (Norsk)', kw: 'na uy norwegian' },
    { code: 'da', tts: 'da-DK', flag: '🇩🇰', name: 'Tiếng Đan Mạch (Dansk)', kw: 'dan mach danish' },
    { code: 'fi', tts: 'fi-FI', flag: '🇫🇮', name: 'Tiếng Phần Lan (Suomi)', kw: 'phan lan finnish' },
    { code: 'is', tts: 'is-IS', flag: '🇮🇸', name: 'Tiếng Iceland (Íslenska)', kw: 'iceland icelandic' },
    { code: 'cs', tts: 'cs-CZ', flag: '🇨🇿', name: 'Tiếng Séc (Čeština)', kw: 'sec czech tiep khac' },
    { code: 'sk', tts: 'sk-SK', flag: '🇸🇰', name: 'Tiếng Slovakia (Slovenčina)', kw: 'slovakia slovak' },
    { code: 'hu', tts: 'hu-HU', flag: '🇭🇺', name: 'Tiếng Hungary (Magyar)', kw: 'hungary hungarian' },
    { code: 'ro', tts: 'ro-RO', flag: '🇷🇴', name: 'Tiếng Romania (Română)', kw: 'romania romanian' },
    { code: 'bg', tts: 'bg-BG', flag: '🇧🇬', name: 'Tiếng Bulgaria (Български)', kw: 'bulgaria bulgarian' },
    { code: 'hr', tts: 'hr-HR', flag: '🇭🇷', name: 'Tiếng Croatia (Hrvatski)', kw: 'croatia croatian' },
    { code: 'sr', tts: 'sr-RS', flag: '🇷🇸', name: 'Tiếng Serbia (Српски)', kw: 'serbia serbian' },
    { code: 'bs', tts: 'bs-BA', flag: '🇧🇦', name: 'Tiếng Bosnia (Bosanski)', kw: 'bosnia bosnian' },
    { code: 'sl', tts: 'sl-SI', flag: '🇸🇮', name: 'Tiếng Slovenia (Slovenščina)', kw: 'slovenia slovenian' },
    { code: 'mk', tts: 'mk-MK', flag: '🇲🇰', name: 'Tiếng Macedonia (Македонски)', kw: 'macedonia macedonian' },
    { code: 'sq', tts: 'sq-AL', flag: '🇦🇱', name: 'Tiếng Albania (Shqip)', kw: 'albania albanian' },
    { code: 'be', tts: 'be-BY', flag: '🇧🇾', name: 'Tiếng Belarus (Беларуская)', kw: 'belarus belarusian' },
    { code: 'lt', tts: 'lt-LT', flag: '🇱🇹', name: 'Tiếng Litva (Lietuvių)', kw: 'litva lithuanian' },
    { code: 'lv', tts: 'lv-LV', flag: '🇱🇻', name: 'Tiếng Latvia (Latviešu)', kw: 'latvia latvian' },
    { code: 'et', tts: 'et-EE', flag: '🇪🇪', name: 'Tiếng Estonia (Eesti)', kw: 'estonia estonian' },
    { code: 'ga', tts: 'ga-IE', flag: '🇮🇪', name: 'Tiếng Ireland (Gaeilge)', kw: 'ireland irish' },
    { code: 'cy', tts: 'cy-GB', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', name: 'Tiếng Wales (Cymraeg)', kw: 'wales welsh' },
    { code: 'gd', tts: 'gd-GB', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', name: 'Tiếng Gael Scotland', kw: 'scotland scottish gaelic' },
    { code: 'ca', tts: 'ca-ES', flag: '🇪🇸', name: 'Tiếng Catalan (Català)', kw: 'catalan tay ban nha' },
    { code: 'eu', tts: 'eu-ES', flag: '🇪🇸', name: 'Tiếng Basque (Euskara)', kw: 'basque tay ban nha' },
    { code: 'gl', tts: 'gl-ES', flag: '🇪🇸', name: 'Tiếng Galicia (Galego)', kw: 'galician tay ban nha' },
    { code: 'mt', tts: 'mt-MT', flag: '🇲🇹', name: 'Tiếng Malta (Malti)', kw: 'malta maltese' },
    { code: 'lb', tts: 'lb-LU', flag: '🇱🇺', name: 'Tiếng Luxembourg', kw: 'luxembourg luxembourgish' },
    { code: 'fy', tts: 'fy-NL', flag: '🇳🇱', name: 'Tiếng Frisia (Frysk)', kw: 'frisian ha lan' },
    { code: 'co', tts: 'co-FR', flag: '🇫🇷', name: 'Tiếng Corsica (Corsu)', kw: 'corsican phap' },
    { code: 'la', tts: 'la', flag: '🇻🇦', name: 'Tiếng Latin (Latina)', kw: 'latin la tinh' },
    { code: 'eo', tts: 'eo', flag: 'SVG_GLOBE', name: 'Quốc tế ngữ (Esperanto)', kw: 'esperanto quoc te ngu' },

    // Trung Đông & Kavkaz
    { code: 'he', tts: 'he-IL', flag: '🇮🇱', name: 'Tiếng Do Thái (עברית)', kw: 'israel hebrew do thai' },
    { code: 'fa', tts: 'fa-IR', flag: '🇮🇷', name: 'Tiếng Ba Tư (فارسی)', kw: 'iran ba tu persian farsi' },
    { code: 'ku', tts: 'ku-TR', flag: '🇮🇶', name: 'Tiếng Kurd (Kurmancî)', kw: 'kurdish kurd' },
    { code: 'ckb', tts: 'ckb-IQ', flag: '🇮🇶', name: 'Tiếng Kurd Sorani', kw: 'sorani kurdish iraq' },
    { code: 'az', tts: 'az-AZ', flag: '🇦🇿', name: 'Tiếng Azerbaijan (Azərbaycan)', kw: 'azerbaijan azeri' },
    { code: 'ka', tts: 'ka-GE', flag: '🇬🇪', name: 'Tiếng Gruzia (ქართული)', kw: 'georgia gruzia georgian' },
    { code: 'hy', tts: 'hy-AM', flag: '🇦🇲', name: 'Tiếng Armenia (Հայերեն)', kw: 'armenia armenian' },
    { code: 'yi', tts: 'yi', flag: '🇮🇱', name: 'Tiếng Yiddish (ייִדיש)', kw: 'yiddish' },

    // Châu Phi
    { code: 'sw', tts: 'sw-KE', flag: '🇰🇪', name: 'Tiếng Swahili (Kiswahili)', kw: 'swahili kenya tanzania chau phi' },
    { code: 'af', tts: 'af-ZA', flag: '🇿🇦', name: 'Tiếng Afrikaans', kw: 'nam phi south africa afrikaans' },
    { code: 'zu', tts: 'zu-ZA', flag: '🇿🇦', name: 'Tiếng Zulu (isiZulu)', kw: 'nam phi zulu' },
    { code: 'xh', tts: 'xh-ZA', flag: '🇿🇦', name: 'Tiếng Xhosa (isiXhosa)', kw: 'nam phi xhosa' },
    { code: 'st', tts: 'st-LS', flag: '🇱🇸', name: 'Tiếng Sesotho', kw: 'lesotho sesotho' },
    { code: 'nso', tts: 'nso-ZA', flag: '🇿🇦', name: 'Tiếng Sepedi', kw: 'nam phi sepedi' },
    { code: 'ts', tts: 'ts-ZA', flag: '🇿🇦', name: 'Tiếng Tsonga', kw: 'nam phi tsonga' },
    { code: 'am', tts: 'am-ET', flag: '🇪🇹', name: 'Tiếng Amhara (አማርኛ)', kw: 'ethiopia amharic' },
    { code: 'om', tts: 'om-ET', flag: '🇪🇹', name: 'Tiếng Oromo', kw: 'ethiopia oromo' },
    { code: 'ti', tts: 'ti-ER', flag: '🇪🇷', name: 'Tiếng Tigrinya (ትግርኛ)', kw: 'eritrea ethiopia tigrinya' },
    { code: 'so', tts: 'so-SO', flag: '🇸🇴', name: 'Tiếng Somali (Soomaali)', kw: 'somalia somali' },
    { code: 'ha', tts: 'ha-NG', flag: '🇳🇬', name: 'Tiếng Hausa', kw: 'nigeria hausa' },
    { code: 'yo', tts: 'yo-NG', flag: '🇳🇬', name: 'Tiếng Yoruba (Èdè Yorùbá)', kw: 'nigeria yoruba' },
    { code: 'ig', tts: 'ig-NG', flag: '🇳🇬', name: 'Tiếng Igbo', kw: 'nigeria igbo' },
    { code: 'rw', tts: 'rw-RW', flag: '🇷🇼', name: 'Tiếng Kinyarwanda', kw: 'rwanda kinyarwanda' },
    { code: 'lg', tts: 'lg-UG', flag: '🇺🇬', name: 'Tiếng Luganda', kw: 'uganda luganda' },
    { code: 'ln', tts: 'ln-CD', flag: '🇨🇩', name: 'Tiếng Lingala', kw: 'congo lingala' },
    { code: 'mg', tts: 'mg-MG', flag: '🇲🇬', name: 'Tiếng Malagasy', kw: 'madagascar malagasy' },
    { code: 'ny', tts: 'ny-MW', flag: '🇲🇼', name: 'Tiếng Chichewa', kw: 'malawi chichewa' },
    { code: 'sn', tts: 'sn-ZW', flag: '🇿🇼', name: 'Tiếng Shona', kw: 'zimbabwe shona' },
    { code: 'ak', tts: 'ak-GH', flag: '🇬🇭', name: 'Tiếng Twi / Akan', kw: 'ghana twi akan' },
    { code: 'ee', tts: 'ee-GH', flag: '🇬🇭', name: 'Tiếng Ewe', kw: 'ghana ewe' },
    { code: 'bm', tts: 'bm-ML', flag: '🇲🇱', name: 'Tiếng Bambara', kw: 'mali bambara' },

    // Châu Mỹ & Caribe
    { code: 'ht', tts: 'ht-HT', flag: '🇭🇹', name: 'Tiếng Creole Haiti (Kreyòl)', kw: 'haiti creole' },
    { code: 'qu', tts: 'qu-PE', flag: '🇵🇪', name: 'Tiếng Quechua', kw: 'peru quechua' },
    { code: 'gn', tts: 'gn-PY', flag: '🇵🇾', name: 'Tiếng Guarani', kw: 'paraguay guarani' },
    { code: 'ay', tts: 'ay-BO', flag: '🇧🇴', name: 'Tiếng Aymara', kw: 'bolivia aymara' },
  ];

  const langMap = new Map(WORLD_LANGUAGES.map((l) => [l.code, l]));

  function getLang(code) {
    return langMap.get(code) || { code, tts: code, flag: 'SVG_GLOBE', name: code, kw: '' };
  }

  function normStr(s) {
    return (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  const srcInput = document.getElementById('tr-src-lang');
  const dstInput = document.getElementById('tr-dst-lang');
  const srcTrigger = document.getElementById('tr-src-trigger');
  const dstTrigger = document.getElementById('tr-dst-trigger');
  const srcPopover = document.getElementById('tr-src-popover');
  const dstPopover = document.getElementById('tr-dst-popover');

  let activePopover = null;
  let srcRate = 1.0;
  let dstRate = 1.0;

  function renderTrigger(side) {
    const code = side === 'src' ? srcInput.value : dstInput.value;
    const trigger = side === 'src' ? srcTrigger : dstTrigger;
    const lang = getLang(code);
    const flagEl = trigger.querySelector('[data-tr-flag]');
    const nameEl = trigger.querySelector('[data-tr-name]');
    const codeEl = trigger.querySelector('[data-tr-code]');
    if (flagEl) { if (lang.flag === 'SVG_GLOBE') { flagEl.innerHTML = '<svg class="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'; } else { flagEl.textContent = lang.flag; } }
    if (nameEl) nameEl.textContent = lang.name;
    if (codeEl) codeEl.textContent = lang.code.toUpperCase();
  }

  function closePopovers() {
    srcPopover.classList.add('hidden');
    dstPopover.classList.add('hidden');
    activePopover = null;
  }

  function renderPopoverContent(side, query = '') {
    const popover = side === 'src' ? srcPopover : dstPopover;
    const currentCode = side === 'src' ? srcInput.value : dstInput.value;
    const list = side === 'dst' ? WORLD_LANGUAGES.filter((l) => l.code !== 'auto') : WORLD_LANGUAGES;
    const nq = normStr(query.trim());
    const filtered = nq
      ? list.filter((l) => normStr(l.name).includes(nq) || normStr(l.kw).includes(nq) || l.code.toLowerCase().includes(nq))
      : list;

    let grid = popover.querySelector('[data-tr-grid]');
    let countBadge = popover.querySelector('[data-tr-count]');
    if (!grid) {
      popover.innerHTML = `
        <div class="sticky top-0 bg-white pb-3 border-b border-slate-100 space-y-2 z-10">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-800">${side === 'src' ? 'Chọn ngôn ngữ nguồn' : 'Chọn ngôn ngữ đích'}</span>
            <span data-tr-count class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">${list.length} ngôn ngữ</span>
          </div>
          <input data-tr-search type="text" placeholder="Tìm nhanh (vd: Anh, Nhật, Pháp, Ả Rập, Tây Ban Nha...)" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30" />
        </div>
        <div data-tr-grid class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 pt-3"></div>
      `;
      grid = popover.querySelector('[data-tr-grid]');
      countBadge = popover.querySelector('[data-tr-count]');
      const searchBox = popover.querySelector('[data-tr-search]');
      searchBox.addEventListener('input', (e) => {
        renderPopoverContent(side, e.target.value);
      });
    }

    if (countBadge) {
      countBadge.textContent = `${filtered.length} / ${list.length} ngôn ngữ`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="col-span-full py-6 text-center text-xs text-slate-400">Không tìm thấy ngôn ngữ phù hợp với "${query}".</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((l) => {
        const isSel = l.code === currentCode;
        return `
          <button type="button" data-pick-lang="${l.code}" class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition ${
            isSel
              ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-xs'
              : 'bg-white border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/40 text-slate-700'
          }">
            <span class="flex items-center gap-2 min-w-0">
              <span class="text-lg leading-none shrink-0 inline-flex items-center justify-center w-5 h-5">${l.flag === 'SVG_GLOBE' ? '<svg class="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' : l.flag}</span>
              <span class="text-xs font-semibold truncate">${l.name}</span>
            </span>
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 uppercase shrink-0">${l.code}</span>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-pick-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-pick-lang');
        if (side === 'src') {
          srcInput.value = chosen;
        } else {
          dstInput.value = chosen;
        }
        renderTrigger(side);
        closePopovers();
        if (document.getElementById('tr-input').value.trim()) {
          runTranslate();
        }
      });
    });
  }

  function togglePopover(side) {
    const popover = side === 'src' ? srcPopover : dstPopover;
    const isOpening = popover.classList.contains('hidden');
    closePopovers();
    if (isOpening) {
      renderPopoverContent(side, '');
      popover.classList.remove('hidden');
      activePopover = side;
      const searchBox = popover.querySelector('[data-tr-search]');
      if (searchBox) {
        searchBox.value = '';
        setTimeout(() => searchBox.focus(), 20);
      }
    }
  }

  srcTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover('src');
  });
  dstTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover('dst');
  });
  srcPopover.addEventListener('click', (e) => e.stopPropagation());
  dstPopover.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => closePopovers());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePopovers();
  });

  // Khởi tạo hiển thị lá cờ & tên ngôn ngữ mặc định
  renderTrigger('src');
  renderTrigger('dst');

  // Nút chọn tốc độ đọc Nhanh / Chậm cho cả 2 bên (trái & phải)
  function updateSpeedUI(side) {
    const rate = side === 'src' ? srcRate : dstRate;
    const slowBtn = document.getElementById(`tr-${side}-slow`);
    const fastBtn = document.getElementById(`tr-${side}-fast`);
    const badge = document.getElementById(`tr-${side}-rate-badge`);

    const activeCls = ['bg-emerald-600', 'text-white', 'border-emerald-600', 'shadow-xs'];
    const idleCls = ['bg-white', 'text-slate-600', 'border-slate-200', 'hover:border-emerald-300', 'hover:text-emerald-700'];

    [slowBtn, fastBtn].forEach((b) => {
      b.classList.remove(...activeCls, ...idleCls);
      b.classList.add(...idleCls);
    });

    if (rate < 1) {
      slowBtn.classList.remove(...idleCls);
      slowBtn.classList.add(...activeCls);
    } else if (rate > 1) {
      fastBtn.classList.remove(...idleCls);
      fastBtn.classList.add(...activeCls);
    }

    if (badge) {
      badge.textContent = `${rate === 1 ? '1.0' : rate}x`;
    }
  }

  document.getElementById('tr-src-slow').addEventListener('click', () => {
    srcRate = srcRate === 0.7 ? 1.0 : 0.7;
    updateSpeedUI('src');
  });
  document.getElementById('tr-src-fast').addEventListener('click', () => {
    srcRate = srcRate === 1.35 ? 1.0 : 1.35;
    updateSpeedUI('src');
  });
  document.getElementById('tr-dst-slow').addEventListener('click', () => {
    dstRate = dstRate === 0.7 ? 1.0 : 0.7;
    updateSpeedUI('dst');
  });
  document.getElementById('tr-dst-fast').addEventListener('click', () => {
    dstRate = dstRate === 1.35 ? 1.0 : 1.35;
    updateSpeedUI('dst');
  });
  updateSpeedUI('src');
  updateSpeedUI('dst');

  // Dịch thuật đa ngôn ngữ (Google Translate GTX -> fallback MyMemory)
  async function runTranslate() {
    const text = document.getElementById('tr-input').value.trim();
    const src = srcInput.value;
    const dst = dstInput.value;
    const out = document.getElementById('tr-output');
    if (!text) {
      out.value = '';
      return;
    }
    if (src === dst) {
      out.value = text;
      return;
    }

    out.value = 'Đang dịch...';
    try {
      const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(src)}&tl=${encodeURIComponent(dst)}&dt=t&q=${encodeURIComponent(text)}`;
      const res = await fetch(gtxUrl);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const translated = data[0].map((seg) => (seg && seg[0] ? seg[0] : '')).join('');
          if (translated) {
            out.value = translated;
            return;
          }
        }
      }
    } catch (_) {
      // Fallback sang MyMemory bên dưới
    }

    try {
      const mmSrc = src === 'auto' ? 'en' : src;
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(mmSrc)}|${encodeURIComponent(dst)}`);
      const data = await res.json();
      out.value = data && data.responseData && data.responseData.translatedText
        ? data.responseData.translatedText
        : `[Bản dịch ${src} → ${dst}]: ${text}`;
    } catch (_) {
      out.value = `[Chế độ ngoại tuyến ${src} → ${dst}]: ${text}`;
    }
  }

  function speakText(text, langCode, rate) {
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const langObj = getLang(langCode === 'auto' ? 'en' : langCode);
    u.lang = langObj.tts || langCode;
    u.rate = rate || 1.0;
    window.speechSynthesis.speak(u);
  }

  document.getElementById('tr-run-btn').addEventListener('click', runTranslate);
  document.getElementById('tr-swap-btn').addEventListener('click', () => {
    if (srcInput.value === 'auto') {
      srcInput.value = dstInput.value;
      dstInput.value = 'vi';
    } else {
      const tmp = srcInput.value;
      srcInput.value = dstInput.value;
      dstInput.value = tmp;
    }
    renderTrigger('src');
    renderTrigger('dst');
    const i = document.getElementById('tr-input');
    const o = document.getElementById('tr-output');
    if (o.value && !o.value.startsWith('Đang dịch')) {
      i.value = o.value;
      runTranslate();
    }
  });
  document.getElementById('tr-copy-btn').addEventListener('click', () => copyText(document.getElementById('tr-output').value));
  document.getElementById('tr-speak-src').addEventListener('click', () => speakText(document.getElementById('tr-input').value, srcInput.value, srcRate));
  document.getElementById('tr-speak-dst').addEventListener('click', () => speakText(document.getElementById('tr-output').value, dstInput.value, dstRate));
};
