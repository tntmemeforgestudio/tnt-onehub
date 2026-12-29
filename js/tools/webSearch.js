window.initWebSearch = function () {
  const { CLEAN_WEBSITES, SEARCH_SYNONYMS } = window.APP_DATA;
  const { removeAccents, copyText } = window.AppUtils;

  const CAT_META = {
    security: {
      label: 'Bảo mật & Chặn quảng cáo',
      short: 'Bảo mật',
      icon: 'shield-check',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconBox: 'bg-emerald-100 text-emerald-600'
    },
    social: {
      label: 'Mạng xã hội & Nhắn tin',
      short: 'Mạng xã hội',
      icon: 'users',
      badge: 'bg-blue-50 text-blue-700 border-blue-200',
      iconBox: 'bg-blue-100 text-blue-600'
    },
    ai: {
      label: 'Trí tuệ nhân tạo (AI)',
      short: 'AI',
      icon: 'sparkles',
      badge: 'bg-violet-50 text-violet-700 border-violet-200',
      iconBox: 'bg-violet-100 text-violet-600'
    },
    media: {
      label: 'Giải trí, Nhạc & Game',
      short: 'Giải trí',
      icon: 'gamepad-2',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      iconBox: 'bg-rose-100 text-rose-600'
    },
    study: {
      label: 'Học tập & Tra cứu',
      short: 'Học tập',
      icon: 'graduation-cap',
      badge: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      iconBox: 'bg-cyan-100 text-cyan-600'
    },
    dev: {
      label: 'Lập trình & Công nghệ',
      short: 'Lập trình',
      icon: 'code-2',
      badge: 'bg-sky-50 text-sky-700 border-sky-200',
      iconBox: 'bg-sky-100 text-sky-600'
    },
    os: {
      label: 'Hệ điều hành & Máy ảo',
      short: 'Hệ điều hành',
      icon: 'monitor',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      iconBox: 'bg-amber-100 text-amber-600'
    },
    design: {
      label: 'Thiết kế, Ảnh & Video',
      short: 'Thiết kế',
      icon: 'palette',
      badge: 'bg-pink-50 text-pink-700 border-pink-200',
      iconBox: 'bg-pink-100 text-pink-600'
    },
    tools: {
      label: 'Văn phòng & Tiện ích',
      short: 'Tiện ích',
      icon: 'wrench',
      badge: 'bg-orange-50 text-orange-700 border-orange-200',
      iconBox: 'bg-orange-100 text-orange-600'
    }
  };

  const SUBCAT_GROUPS = {
    dev: [
      { id: 'dev-frontend', label: 'Web Frontend & UI', icon: 'layout' },
      { id: 'dev-backend', label: 'Backend, API & Cloud', icon: 'server' },
      { id: 'dev-db', label: 'Database & Dữ liệu', icon: 'database' },
      { id: 'dev-devops', label: 'DevOps, Docker & Git', icon: 'git-branch' },
      { id: 'dev-lang', label: 'Ngôn ngữ, Biên dịch & CLI', icon: 'terminal' },
      { id: 'dev-embedded', label: 'Nhúng, IoT & Phần cứng', icon: 'cpu' },
      { id: 'dev-game', label: 'Làm Game & Đồ họa 3D', icon: 'gamepad-2' },
      { id: 'dev-test', label: 'Kiểm thử, Tài liệu & Luyện Code', icon: 'book-open-check' }
    ],
    os: [
      { id: 'os-linux', label: 'Linux & BSD', icon: 'disc' },
      { id: 'os-vm', label: 'Máy ảo & Giả lập OS', icon: 'monitor' },
      { id: 'os-boot', label: 'USB Boot, NAS & Router OS', icon: 'hard-drive' }
    ],
    ai: [
      { id: 'ai-chat', label: 'AI Chat & Nghiên cứu', icon: 'bot' },
      { id: 'ai-media', label: 'AI Ảnh, Video & Nhạc', icon: 'sparkles' },
      { id: 'ai-dev', label: 'AI Agent, Local & API', icon: 'cpu' }
    ],
    security: [
      { id: 'sec-privacy', label: 'Chặn quảng cáo, VPN & DNS', icon: 'shield' },
      { id: 'sec-tools', label: 'Mật khẩu, Mã hóa & Quét mã độc', icon: 'lock' }
    ],
    social: [
      { id: 'soc-network', label: 'Mạng xã hội & Cộng đồng', icon: 'globe' },
      { id: 'soc-chat', label: 'Nhắn tin & Họp trực tuyến', icon: 'message-circle' }
    ],
    media: [
      { id: 'med-music', label: 'Âm nhạc, Radio & Âm thanh', icon: 'music' },
      { id: 'med-video', label: 'Phim ảnh, Anime & Đọc truyện', icon: 'film' },
      { id: 'med-game', label: 'Chơi Game & Giả lập', icon: 'trophy' }
    ],
    study: [
      { id: 'stu-course', label: 'Khóa học, Sách & Nghiên cứu', icon: 'book-open' },
      { id: 'stu-lang', label: 'Ngoại ngữ & Từ điển', icon: 'languages' },
      { id: 'stu-sci', label: 'Toán, Khoa học & Tin tức', icon: 'atom' }
    ],
    design: [
      { id: 'des-ui', label: 'Thiết kế UI, Vector & 3D', icon: 'pen-tool' },
      { id: 'des-edit', label: 'Chỉnh Ảnh & Dựng Video', icon: 'clapperboard' },
      { id: 'des-assets', label: 'Màu sắc, Font, Icon & Ảnh kho', icon: 'image' }
    ],
    tools: [
      { id: 'too-file', label: 'PDF, Nén & Chuyển file', icon: 'file-archive' },
      { id: 'too-note', label: 'Ghi chú, Lịch & Quản lý', icon: 'notebook-pen' },
      { id: 'too-sys', label: 'Tiện ích Máy tính & Mạng', icon: 'sliders' }
    ]
  };

  const SUBCAT_LABEL_MAP = {};
  const SUBCAT_ICON_MAP = {};
  Object.values(SUBCAT_GROUPS).forEach(list => {
    list.forEach(item => {
      SUBCAT_LABEL_MAP[item.id] = item.label;
      SUBCAT_ICON_MAP[item.id] = item.icon;
    });
  });

  function classifySubcat(w) {
    const text = removeAccents(`${w.name} ${w.tags} ${w.desc} ${w.url}`);
    switch (w.cat) {
      case 'os':
        if (/\b(virtualbox|vmware|qemu|utm|multipass|lima|vagrant|wine|bottles|protondb|distrosea|dosbox|v86|osboxes|virt manager|gnome boxes|winapps|darling|waydroid|proxmox|xcp-ng)\b/.test(text)) return 'os-vm';
        if (/\b(ventoy|rufus|etcher|gparted|clonezilla|systemrescue|truenas|openmediavault|unraid|rockstor|openwrt|pfsense|opnsense|vyos|routeros|umbrel|casaos|yunohost|home assistant|netboot|ipxe)\b/.test(text)) return 'os-boot';
        return 'os-linux';
      case 'dev':
        if (/\b(arduino|esp32|esp8266|stm32|platformio|micropython|circuitpython|zephyr|freertos|nuttx|rt-thread|kicad|easyeda|wokwi|tinkercad|adafruit|raspberry pi|keil|mplab|hackaday)\b/.test(text)) return 'dev-embedded';
        if (/\b(godot|unity|unreal|phaser|pixijs|babylon|three\.js|threejs|bevy|raylib|sdl|shadertoy|imgui|defold|love2d|tiled|ldtk|webgl|webgpu|wgsl|opengl|vulkan|red blob|game programming)\b/.test(text)) return 'dev-game';
        if (/\b(postgres|postgresql|mysql|sqlite|mariadb|mongodb|redis|valkey|dragonfly|keydb|cockroach|timescale|clickhouse|duckdb|neo4j|cassandra|turso|neon|upstash|prisma|drizzle|typeorm|sqlalchemy|meilisearch|typesense|elasticsearch|qdrant|milvus|chroma|weaviate|lancedb|pgvector|hasura|postgrest|dbeaver|pgadmin|tableplus|airflow|dbt|spark|polars|pandas|numpy|scipy|parquet|arrow|metabase|superset|redash|sqlfiddle|db-fiddle|sqlbolt|sqlzoo|sql)\b/.test(text)) return 'dev-db';
        if (/\b(docker|kubernetes|k8s|k3s|minikube|podman|helm|k9s|portainer|rancher|terraform|opentofu|ansible|packer|consul|vault|nomad|argocd|jenkins|circleci|dagger|earthly|traefik|caddy|nginx|haproxy|envoy|istio|cilium|prometheus|grafana|loki|jaeger|opentelemetry|sentry|uptime kuma|coolify|dokku|caprover|git-scm|github|gitlab|gitea|forgejo|codeberg|bitbucket|lazygit|lazydocker|sourcetree|gitkraken|husky|renovate|dependabot|netdata|glances)\b/.test(text)) return 'dev-devops';
        if (/\b(playwright|cypress|jest|vitest|pytest|selenium|testing-library|msw|k6|jmeter|owasp|snyk|trivy|sonarqube|burp|wireshark|nmap|metasploit|ghidra|radare2|valgrind|mdn|devdocs|caniuse|w3c|tc39|rfc|leetcode|exercism|codewars|hackerrank|codeforces|atcoder|cses|cp-algorithms|project euler|advent of code|codingame|neetcode|visualgo|big-o|roadmap|freecodecamp|odin project|cs50|vnoj|kattis|dmoj|refactoring|patterns\.dev|javascript\.info|cppreference|learncpp)\b/.test(text)) return 'dev-test';
        if (/\b(react|vue|angular|svelte|next\.js|nextjs|nuxt|astro|remix|solidjs|qwik|htmx|alpine|lit|preact|tailwind|bootstrap|unocss|sass|daisyui|chakra|mui|ant design|mantine|flowbite|radix|shadcn|headless ui|storybook|vite|rspack|esbuild|css|html|svg|heroicons|tabler|phosphor|remixicon|lucide|uiverse|gsap|motion|animejs|lottie|swiper|leaflet|maplibre|d3|chart\.js|echarts|tiptap|lexical|quill|codepen|cssbattle|flexbox|grid garden)\b/.test(text)) return 'dev-frontend';
        if (/\b(gcc|llvm|clang|rust|cargo|crates|golang|go\.dev|python|pypi|pip|poetry|conda|uv|ruff|npm|pnpm|yarn|bun|deno|zig|nim|elixir|haskell|ocaml|julia|scala|clojure|kotlin|swift|dart|ruby|php|lua|cmake|meson|bazel|gradle|maven|nuget|neovim|vim|helix|zed|jetbrains|intellij|pycharm|webstorm|clion|goland|rider|android studio|xcode|visual studio|vscode|vscodium|sublime|notepad\+\+|warp|alacritty|wezterm|ghostty|iterm2|tmux|zellij|fzf|ripgrep|jq|regex|json|yaml|explainshell|tldr|cheat\.sh|devhints|godbolt|homebrew|chocolatey|scoop|winget)\b/.test(text)) return 'dev-lang';
        return 'dev-backend';
      case 'ai':
        if (/\b(midjourney|ideogram|leonardo|playground|krea|civitai|runway|luma|pika|udio|suno|elevenlabs|heygen|descript|comfyui|stable diffusion|upscayl|meshy|tripo|aiva|soundraw|mubert|kokoro|tao anh|tao video|tao nhac)\b/.test(text)) return 'ai-media';
        if (/\b(ollama|lmstudio|lm studio|jan\.ai|gpt4all|langchain|llamaindex|crewai|dify|flowise|n8n|make|zapier|huggingface|replicate|together|groq|openrouter|cohere|cursor|aider|continue|cline|bolt\.new|v0\.dev|lovable|openwebui|anythingllm|docling|marker|crawl4ai|firecrawl|wandb|roboflow|label studio|langfuse|vellum|kaggle)\b/.test(text)) return 'ai-dev';
        return 'ai-chat';
      case 'security':
        if (/\b(ublock|adguard|nextdns|controld|quad9|1\.1\.1\.1|pi-hole|vpn|mullvad|proton\.me\/vpn|ivpn|windscribe|torproject|onionshare|privacybadger|coveryourtracks|librewolf|cromite|rethinkdns|privacyguides|tosdr)\b/.test(text)) return 'sec-privacy';
        return 'sec-tools';
      case 'social':
        if (/\b(zalo|telegram|discord|signal|element|matrix|zulip|mattermost|rocket\.chat|jitsi|whereby|gather|talky|nhan tin|hop video)\b/.test(text)) return 'soc-chat';
        return 'soc-network';
      case 'media':
        if (/\b(spotify|soundcloud|zing|nhaccuatui|radio|somafm|lofi|noisli|murmur|mynoise|bandcamp|mixcloud|musicbrainz|genius|guitar|songsterr|musescore|bandlab|ardour|lmms|reaper|vital|helio|foobar|strawberry|navidrome|audiobookshelf|freemusicarchive|incompetech|freesound|voh|vov)\b/.test(text)) return 'med-music';
        if (/\b(youtube|netflix|twitch|vimeo|vtv|fpt play|letterboxd|trakt|myanimelist|anilist|jellyfin|kavita|komga|stremio|kodi)\b/.test(text)) return 'med-video';
        return 'med-game';
      case 'study':
        if (/\b(duolingo|cambridge|oxford|deepl|translate|grammarly|memrise|busuu|anki|tatoeba|forvo|youglish|jisho|mazii|hanzii|naver|thesaurus|merriam|linguee|reverso|ielts|british council|bbc learning|voa learning|ngoai ngu|tu dien)\b/.test(text)) return 'stu-lang';
        if (/\b(wolfram|desmos|geogebra|phet|symbolab|math|toan|nasa|stellarium|ptable|molview|pubchem|biodigital|zygote|onezoom|inaturalist|our world in data|gapminder|world bank|un data|eurostat|gso|thuvienphapluat|chinhphu|vnexpress|tuoitre|thanhnien|earth\.nullschool|falstad|logic\.ly|seterra|chronas)\b/.test(text)) return 'stu-sci';
        return 'stu-course';
      case 'design':
        if (/\b(coolors|color hunt|adobe color|realtime colors|font|dafont|undraw|storyset|humaaans|open peeps|pixabay|pexels|unsplash|wikimedia|heroicons|tabler|phosphor|remixicon|simpleicons|iconify|feathericons|lucide|svgrepo|uifaces|mixkit|coverr|lospec|pureref)\b/.test(text)) return 'des-assets';
        if (/\b(photopea|gimp|darktable|rawtherapee|davinci|kdenlive|shotcut|obsproject|handbrake|cleanup\.pictures|bigjpg|waifu2x|capcut|clipchamp|ezgif|iloveimg|squoosh|tinypng|photoscape|remove\.bg|kapwing|shots\.so|screely|deviceshots)\b/.test(text)) return 'des-edit';
        return 'des-ui';
      case 'tools':
        if (/\b(pdf|stirling|sejda|convertio|cloudconvert|vert\.sh|pairdrop|localsend|send-anywhere|wetransfer|wormhole|file\.pizza|internxt|7-zip|peazip|pandoc|calibre|sumatrapdf|okular|compress|nen file|doi duoi)\b/.test(text)) return 'too-file';
        if (/\b(notion|obsidian|logseq|joplin|standardnotes|appflowy|affine|anytype|capacities|simplenote|trello|clickup|linear|todoist|ticktick|habitica|pomofocus|focusmate|calendly|when2meet|doodle|miro|figjam|excalidraw|draw\.io|diagrams|mindmeister|xmind|coggle|tally|google forms|libreoffice|onlyoffice|cryptpad|etherpad|wordcounter|convertcase)\b/.test(text)) return 'too-note';
        return 'too-sys';
      default:
        return 'too-sys';
    }
  }

  // Pre-compute subcat and counts once
  const catCounts = {};
  const subcatCounts = {};
  CLEAN_WEBSITES.forEach(w => {
    w._subcat = classifySubcat(w);
    catCounts[w.cat] = (catCounts[w.cat] || 0) + 1;
    subcatCounts[w._subcat] = (subcatCounts[w._subcat] || 0) + 1;
  });

  const FILLER_WORDS = new Set([
    'cho', 'toi', 'tim', 'giup', 'trang', 'web', 'wed', 'nao', 'muon', 'can',
    'de', 'lam', 'sao', 'o', 'dau', 'tot', 'nhat', 'hay', 'mien', 'phi', 'co',
    'the', 'dung', 'cai', 'gi', 'nhung', 'cac', 'mot', 'va', 'la', 'nhanh', 'online'
  ]);

  const ABBREV_MAP = {
    'ko': 'khong',
    'dc': 'duoc',
    'đc': 'duoc',
    'wed': 'web',
    'mxh': 'mang xa hoi',
    'pts': 'photoshop',
    'ppt': 'powerpoint',
    'adblock': 'chan quang cao'
  };

  const INTENT_CAT_BOOST = [
    { re: /\b(chan quang cao|adblock|bao mat|mat khau|vpn|virus|quet ma doc|rieng tu|email phu)\b/, cat: 'security', label: 'Bảo mật & Chặn quảng cáo' },
    { re: /\b(mang xa hoi|mxh|nhan tin|video ngan|cong dong|hop truc tuyen)\b/, cat: 'social', label: 'Mạng xã hội & Nhắn tin' },
    { re: /\b(ai|tri tue nhan tao|tao anh|tao video|chatgpt|gemini|claude)\b/, cat: 'ai', label: 'Trí tuệ nhân tạo (AI)' },
    { re: /\b(hoc|bai tap|toan|vat ly|hoa hoc|tu dien|ngoai ngu|on thi|khoa hoc|sach)\b/, cat: 'study', label: 'Học tập & Tra cứu' },
    { re: /\b(code|lap trinh|python|javascript|typescript|react|vue|docker|sql|git|api|sua loi|test e2e|nhung|esp32|stm32|arduino|compiler|bien dich|rust|golang|kubernetes|terraform)\b/, cat: 'dev', label: 'Lập trình & Công nghệ' },
    { re: /\b(he dieu hanh|linux|ubuntu|debian|arch|fedora|kali|freebsd|may ao|virtualbox|qemu|proxmox|wsl|iso|kernel|usb boot|nas|router)\b/, cat: 'os', label: 'Hệ điều hành & Máy ảo' },
    { re: /\b(ve|thiet ke|so do|poster|slide|tach nen|chinh anh|font|icon|mau|3d)\b/, cat: 'design', label: 'Thiết kế, Ảnh & Video' },
    { re: /\b(nen file|pdf|dich thuat|ghi chu|toc do mang|gui file|don rac|may tinh cham|luu tru)\b/, cat: 'tools', label: 'Văn phòng & Tiện ích' },
    { re: /\b(nhac|phim|game|co vua|radio|lofi|go phim)\b/, cat: 'media', label: 'Giải trí, Nhạc & Game' }
  ];

  let visibleLimit = 40;

  function levenshtein(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        matrix[i][j] = b[i - 1] === a[j - 1]
          ? matrix[i - 1][j - 1]
          : Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
      }
    }
    return matrix[b.length][a.length];
  }

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function highlightMatch(text, tokens) {
    const safe = escHtml(text);
    if (!tokens || tokens.length === 0) return safe;
    const valid = tokens.filter(t => t.length >= 2);
    if (valid.length === 0) return safe;

    const chars = Array.from(text);
    const normJoined = chars.map(ch => removeAccents(ch)).join('');
    const ranges = [];

    valid.forEach(tok => {
      let idx = 0;
      while ((idx = normJoined.indexOf(tok, idx)) !== -1) {
        ranges.push([idx, idx + tok.length]);
        idx += tok.length;
      }
    });

    if (ranges.length === 0) return safe;
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const last = merged[merged.length - 1];
      if (ranges[i][0] <= last[1]) last[1] = Math.max(last[1], ranges[i][1]);
      else merged.push(ranges[i]);
    }

    let out = '';
    let pos = 0;
    merged.forEach(([s, e]) => {
      if (s > pos) out += escHtml(chars.slice(pos, s).join(''));
      out += `<mark class="bg-amber-100 text-amber-900 rounded px-0.5 font-semibold">${escHtml(chars.slice(s, e).join(''))}</mark>`;
      pos = e;
    });
    if (pos < chars.length) out += escHtml(chars.slice(pos).join(''));
    return out;
  }

  function normalizeSmartQuery(raw) {
    let norm = removeAccents(raw || '');
    Object.keys(ABBREV_MAP).forEach(k => {
      norm = norm.replace(new RegExp(`\\b${k}\\b`, 'g'), ABBREV_MAP[k]);
    });
    const rawTokens = norm.split(/\s+/).filter(Boolean);
    const coreTokens = rawTokens.filter(t => !FILLER_WORDS.has(t));
    const finalTokens = coreTokens.length > 0 ? coreTokens : rawTokens;
    return { norm, coreQuery: finalTokens.join(' '), tokens: finalTokens };
  }

  function expandTokens(coreQuery, tokens) {
    const terms = new Set(tokens);
    if (coreQuery) terms.add(coreQuery);
    Object.keys(SEARCH_SYNONYMS).forEach(key => {
      if (coreQuery.includes(key) || tokens.some(t => key === t)) {
        SEARCH_SYNONYMS[key].forEach(syn => terms.add(syn));
      }
    });
    return Array.from(terms);
  }

  function detectIntentBoost(norm) {
    for (const rule of INTENT_CAT_BOOST) {
      if (rule.re.test(norm)) return rule;
    }
    return null;
  }

  function ensureIndexed(site) {
    if (site._indexed) return site;
    site._nameNorm = removeAccents(site.name || '');
    site._urlNorm = removeAccents((site.url || '').replace(/^https?:\/\/(www\.)?/, ''));
    site._tagsNorm = removeAccents(site.tags || site.kw || '');
    site._descNorm = removeAccents(site.desc || '');
    const subLabelNorm = removeAccents(SUBCAT_LABEL_MAP[site._subcat] || '');
    site._hay = `${site._nameNorm} ${site._urlNorm} ${site._tagsNorm} ${site._descNorm} ${subLabelNorm} ${site.cat || ''}`;
    site._indexed = true;
    return site;
  }

  function scoreSite(site, coreQuery, tokens, expandedTerms, intentBoost, allowFuzzy = false) {
    if (!coreQuery) return { score: 10, reason: 'Uy tín • Sạch' };
    ensureIndexed(site);
    const nameNorm = site._nameNorm;
    const urlNorm = site._urlNorm;
    const tagsNorm = site._tagsNorm;
    const descNorm = site._descNorm;
    const hay = site._hay;
    let score = 0;
    let reason = '';

    if (nameNorm === coreQuery || urlNorm.startsWith(coreQuery + '.')) {
      score += 150;
      reason = 'Khớp chính xác';
    } else if (nameNorm.startsWith(coreQuery)) {
      score += 110;
      reason = 'Khớp tên';
    } else if (nameNorm.includes(coreQuery) || urlNorm.includes(coreQuery)) {
      score += 85;
      reason = 'Khớp tên / Domain';
    }

    if (tagsNorm.includes(coreQuery)) {
      score += 65;
      if (!reason) reason = 'Đúng nhu cầu';
    } else if (hay.includes(coreQuery)) {
      score += 40;
      if (!reason) reason = 'Liên quan';
    }

    let matchedTokens = 0;
    tokens.forEach(t => {
      if (hay.includes(t)) {
        matchedTokens++;
        score += (nameNorm.includes(t) || tagsNorm.includes(t)) ? 30 : 18;
      }
    });
    if (tokens.length >= 2 && matchedTokens === tokens.length) {
      score += 45;
      if (!reason) reason = 'Khớp đủ ý';
    }

    if (allowFuzzy && score === 0) {
      const nameWords = nameNorm.split(/[\s().—-]+/).filter(Boolean);
      for (let ti = 0; ti < tokens.length; ti++) {
        const t = tokens[ti];
        if (t.length < 3) continue;
        const maxDist = t.length >= 6 ? 2 : 1;
        for (let wi = 0; wi < nameWords.length; wi++) {
          const nw = nameWords[wi];
          if (nw.length < 3 || nw[0] !== t[0] || Math.abs(nw.length - t.length) > maxDist) continue;
          if (levenshtein(t, nw) <= maxDist) {
            score += 48;
            if (!reason) reason = 'Gần đúng chính tả';
            break;
          }
        }
      }
    }

    expandedTerms.forEach(term => {
      if (tagsNorm.includes(term) || nameNorm.includes(term)) {
        score += 10;
        if (!reason) reason = 'Gợi ý thông minh';
      } else if (descNorm.includes(term)) {
        score += 5;
        if (!reason) reason = 'Gợi ý liên quan';
      }
    });

    if (score > 0 && intentBoost && site.cat === intentBoost.cat) {
      score += 32;
    }

    return { score, reason };
  }

  const badgeEl = document.getElementById('ws-badge-count');
  if (badgeEl) badgeEl.textContent = `${CLEAN_WEBSITES.length.toLocaleString('vi-VN')}+ Web sạch uy tín mọi thể loại`;

  const catInput = document.getElementById('ws-category');
  const subcatInput = document.getElementById('ws-subcategory');
  const triggerBtn = document.getElementById('ws-cat-trigger');
  const popoverEl = document.getElementById('ws-cat-popover');
  const subcatBarEl = document.getElementById('ws-subcat-bar');

  function selectCategory(cat, subcat = 'all', closePopover = true) {
    if (catInput) catInput.value = cat;
    if (subcatInput) subcatInput.value = subcat;
    if (closePopover && popoverEl) popoverEl.classList.add('hidden');
    updateTriggerUI();
    renderSubcatBar();
    renderWebSearch(true);
  }

  function updateTriggerUI() {
    const cat = catInput ? catInput.value : 'all';
    const subcat = subcatInput ? subcatInput.value : 'all';
    const iconEl = document.getElementById('ws-cat-trigger-icon');
    const labelEl = document.getElementById('ws-cat-trigger-label');
    if (!iconEl || !labelEl) return;

    if (cat === 'all') {
      iconEl.className = 'w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0';
      iconEl.innerHTML = '<i data-lucide="layers" class="w-4 h-4"></i>';
      labelEl.textContent = `Tất cả thể loại (${CLEAN_WEBSITES.length.toLocaleString('vi-VN')})`;
    } else {
      const meta = CAT_META[cat];
      iconEl.className = `w-7 h-7 rounded-lg ${meta.iconBox} flex items-center justify-center shrink-0`;
      if (subcat !== 'all' && SUBCAT_LABEL_MAP[subcat]) {
        iconEl.innerHTML = `<i data-lucide="${SUBCAT_ICON_MAP[subcat] || meta.icon}" class="w-4 h-4"></i>`;
        labelEl.textContent = `${SUBCAT_LABEL_MAP[subcat]} (${subcatCounts[subcat] || 0})`;
      } else {
        iconEl.innerHTML = `<i data-lucide="${meta.icon}" class="w-4 h-4"></i>`;
        labelEl.textContent = `${meta.short} (${catCounts[cat] || 0})`;
      }
    }
  }

  function renderPopover() {
    if (!popoverEl) return;
    const activeCat = catInput ? catInput.value : 'all';
    const activeSub = subcatInput ? subcatInput.value : 'all';

    const sectionsHtml = Object.keys(CAT_META).map(catKey => {
      const meta = CAT_META[catKey];
      const isCatActive = activeCat === catKey && activeSub === 'all';
      const subs = SUBCAT_GROUPS[catKey] || [];
      return `
        <div class="rounded-xl border ${activeCat === catKey ? 'border-sky-300 bg-sky-50/40' : 'border-slate-200 bg-slate-50/50'} p-3 flex flex-col gap-2">
          <button type="button" data-pick-cat="${catKey}" data-pick-sub="all" class="w-full flex items-center justify-between gap-2 text-left group">
            <span class="flex items-center gap-2 min-w-0">
              <span class="w-7 h-7 rounded-lg ${meta.iconBox} flex items-center justify-center shrink-0">
                <i data-lucide="${meta.icon}" class="w-4 h-4"></i>
              </span>
              <span class="text-xs font-bold ${isCatActive ? 'text-sky-700' : 'text-slate-800'} group-hover:text-sky-700 truncate">${meta.label}</span>
            </span>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${isCatActive ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'} shrink-0">${catCounts[catKey] || 0}</span>
          </button>
          <div class="flex flex-wrap gap-1.5">
            ${subs.map(sub => {
              const isSubActive = activeCat === catKey && activeSub === sub.id;
              return `
                <button type="button" data-pick-cat="${catKey}" data-pick-sub="${sub.id}" class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition ${isSubActive ? 'bg-sky-600 text-white border-sky-600 shadow-xs' : 'bg-white hover:bg-sky-50 hover:border-sky-300 text-slate-600 border-slate-200'}">
                  <i data-lucide="${sub.icon}" class="w-3 h-3 shrink-0"></i>
                  <span>${sub.label}</span>
                  <span class="opacity-75">(${subcatCounts[sub.id] || 0})</span>
                </button>`;
            }).join('')}
          </div>
        </div>`;
    }).join('');

    popoverEl.innerHTML = `
      <div class="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <button type="button" data-pick-cat="all" data-pick-sub="all" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${activeCat === 'all' ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-100 hover:bg-sky-50 text-slate-700 border-slate-200'}">
          <i data-lucide="layers" class="w-3.5 h-3.5"></i>
          <span>Tất cả thể loại (${CLEAN_WEBSITES.length})</span>
        </button>
        <span class="text-[11px] text-slate-400">Chọn nhóm lớn hoặc mục nhỏ để gom kết quả ngay</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        ${sectionsHtml}
      </div>`;

    popoverEl.querySelectorAll('[data-pick-cat]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectCategory(btn.dataset.pickCat, btn.dataset.pickSub, true);
      });
    });

    if (window.lucide) lucide.createIcons();
  }

  function renderSubcatBar() {
    if (!subcatBarEl) return;
    const activeCat = catInput ? catInput.value : 'all';
    const activeSub = subcatInput ? subcatInput.value : 'all';

    if (activeCat === 'all') {
      const pills = Object.keys(CAT_META).map(k => {
        const m = CAT_META[k];
        return `
          <button type="button" data-bar-cat="${k}" data-bar-sub="all" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-sky-300 text-xs font-semibold text-slate-700 transition">
            <i data-lucide="${m.icon}" class="w-3.5 h-3.5 text-slate-500"></i>
            <span>${m.short}</span>
            <span class="text-[11px] text-slate-400 font-bold">${catCounts[k] || 0}</span>
          </button>`;
      }).join('');

      subcatBarEl.innerHTML = `
        <span class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold">
          <i data-lucide="layers" class="w-3.5 h-3.5"></i>
          <span>Tất cả (${CLEAN_WEBSITES.length})</span>
        </span>
        ${pills}`;
    } else {
      const meta = CAT_META[activeCat];
      const subs = SUBCAT_GROUPS[activeCat] || [];
      const subPills = subs.map(s => {
        const isActive = activeSub === s.id;
        return `
          <button type="button" data-bar-cat="${activeCat}" data-bar-sub="${s.id}" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition ${isActive ? 'bg-sky-600 text-white border-sky-600 shadow-xs' : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-slate-700'}">
            <i data-lucide="${s.icon}" class="w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}"></i>
            <span>${s.label}</span>
            <span class="text-[11px] ${isActive ? 'text-sky-100' : 'text-slate-400'} font-bold">${subcatCounts[s.id] || 0}</span>
          </button>`;
      }).join('');

      subcatBarEl.innerHTML = `
        <button type="button" data-bar-cat="all" data-bar-sub="all" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Tất cả</span>
        </button>
        <button type="button" data-bar-cat="${activeCat}" data-bar-sub="all" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition ${activeSub === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'}">
          <i data-lucide="${meta.icon}" class="w-3.5 h-3.5"></i>
          <span>Tất cả ${meta.short} (${catCounts[activeCat] || 0})</span>
        </button>
        ${subPills}`;
    }

    subcatBarEl.querySelectorAll('[data-bar-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectCategory(btn.dataset.barCat, btn.dataset.barSub, true);
      });
    });

    if (window.lucide) lucide.createIcons();
  }

  function renderWebSearch(resetLimit = true) {
    if (resetLimit) visibleLimit = 40;
    const queryEl = document.getElementById('ws-query');
    const clearBtn = document.getElementById('ws-clear-btn');
    const hintEl = document.getElementById('ws-smart-hint');
    const rawQ = queryEl.value.trim();

    if (clearBtn) clearBtn.classList.toggle('hidden', rawQ.length === 0);

    const { norm, coreQuery, tokens } = normalizeSmartQuery(rawQ);
    const expanded = expandTokens(coreQuery, tokens);
    const intentBoost = detectIntentBoost(norm);
    const cat = catInput ? catInput.value : 'all';
    const subcat = subcatInput ? subcatInput.value : 'all';

    let scored = [];
    if (!coreQuery) {
      for (let i = 0; i < CLEAN_WEBSITES.length; i++) {
        const w = CLEAN_WEBSITES[i];
        if ((cat === 'all' || w.cat === cat) && (subcat === 'all' || w._subcat === subcat)) {
          scored.push(w);
        }
      }
    } else {
      const candidates = [];
      for (let i = 0; i < CLEAN_WEBSITES.length; i++) {
        const w = CLEAN_WEBSITES[i];
        if ((cat !== 'all' && w.cat !== cat) || (subcat !== 'all' && w._subcat !== subcat)) continue;
        const res = scoreSite(w, coreQuery, tokens, expanded, intentBoost, false);
        if (res.score > 0) {
          candidates.push({ w, score: res.score, reason: res.reason });
        }
      }
      // Chỉ chạy so khớp gần đúng chính tả khi kết quả quá ít và giới hạn tối đa 15.000 mục
      if (candidates.length === 0) {
        let checked = 0;
        for (let i = 0; i < CLEAN_WEBSITES.length && checked < 15000; i++) {
          const w = CLEAN_WEBSITES[i];
          if ((cat !== 'all' && w.cat !== cat) || (subcat !== 'all' && w._subcat !== subcat)) continue;
          checked++;
          const res = scoreSite(w, coreQuery, tokens, expanded, intentBoost, true);
          if (res.score > 0) {
            candidates.push({ w, score: res.score, reason: res.reason });
          }
        }
      }
      candidates.sort((a, b) => b.score - a.score);
      scored = candidates;
    }

    if (hintEl) {
      if (rawQ && intentBoost && scored.length > 0) {
        hintEl.classList.remove('hidden');
        hintEl.innerHTML = `<span>Hiểu ý định: <b>${intentBoost.label}</b> — Đã ưu tiên trang sạch đúng mục đích</span>`;
      } else if (rawQ && coreQuery !== norm && scored.length > 0) {
        hintEl.classList.remove('hidden');
        hintEl.innerHTML = `<span>Từ khóa cốt lõi đã lọc: <b>"${escHtml(coreQuery)}"</b></span>`;
      } else {
        hintEl.classList.add('hidden');
      }
    }

    const extBox = document.getElementById('ws-external-bar');
    if (rawQ) {
      extBox.classList.remove('hidden');
      extBox.classList.add('flex');
      document.getElementById('ws-ext-label').textContent = `Tìm mở rộng "${rawQ}" ngoài kho (đã lọc web rác):`;
      document.getElementById('ws-ext-google').href = `https://www.google.com/search?q=${encodeURIComponent(rawQ + ' -site:pinterest.* -site:quora.*')}`;
      document.getElementById('ws-ext-perplexity').href = `https://www.perplexity.ai/search?q=${encodeURIComponent(rawQ)}`;
      document.getElementById('ws-ext-ddg').href = `https://duckduckgo.com/?q=${encodeURIComponent(rawQ)}`;
    } else {
      extBox.classList.add('hidden');
      extBox.classList.remove('flex');
    }

    const shown = scored.slice(0, visibleLimit);
    const scopeLabel = subcat !== 'all'
      ? `Nhóm "${SUBCAT_LABEL_MAP[subcat]}"`
      : (cat !== 'all' ? `Thể loại "${CAT_META[cat].short}"` : 'Toàn kho');
    document.getElementById('ws-count').textContent = `${scopeLabel}: hiển thị ${shown.length.toLocaleString('vi-VN')} / ${scored.length.toLocaleString('vi-VN')} trang (Tổng kho: ${CLEAN_WEBSITES.length.toLocaleString('vi-VN')})`;
    const container = document.getElementById('ws-results');

    if (scored.length === 0) {
      const suggestions = ['chặn quảng cáo', 'react', 'làm slide', 'nén file', 'từ điển', 'học python'];
      container.innerHTML = `
        <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <div class="text-sm text-slate-600">Chưa có trang khớp sẵn trong <b>${escHtml(scopeLabel)}</b> cho "<b>${escHtml(rawQ)}</b>".</div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${cat !== 'all' ? `<button type="button" data-ws-reset-cat="1" class="px-3 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold">Tìm trên toàn bộ ${CLEAN_WEBSITES.length.toLocaleString('vi-VN')} trang</button>` : ''}
            <span class="text-xs text-slate-400 py-1">Gợi ý thử nhanh:</span>
            ${suggestions.map(s => `<button type="button" data-ws-suggest="${s}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-xs font-semibold text-slate-700">${s}</button>`).join('')}
          </div>
        </div>`;
      container.querySelectorAll('[data-ws-suggest]').forEach(b => {
        b.addEventListener('click', () => {
          queryEl.value = b.dataset.wsSuggest;
          renderWebSearch(true);
        });
      });
      const resetCatBtn = container.querySelector('[data-ws-reset-cat]');
      if (resetCatBtn) {
        resetCatBtn.addEventListener('click', () => selectCategory('all', 'all', true));
      }
      return;
    }

    const cardsHtml = shown.map(item => {
      const w = coreQuery ? item.w : item;
      const reason = coreQuery ? item.reason : '';
      const meta = CAT_META[w.cat] || CAT_META.tools;
      const subLabel = SUBCAT_LABEL_MAP[w._subcat] || meta.short;
      const subIcon = SUBCAT_ICON_MAP[w._subcat] || meta.icon;
      return `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 hover:border-sky-300 hover:shadow-sm transition flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between gap-2 mb-2">
            <div class="min-w-0">
              <h3 class="text-base font-bold text-slate-900">${highlightMatch(w.name, tokens)}</h3>
              <button type="button" data-card-cat="${w.cat}" data-card-sub="${w._subcat}" class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border ${meta.badge} text-[10px] font-bold hover:opacity-80 transition" title="Bấm để gom các trang cùng nhóm này">
                <i data-lucide="${subIcon}" class="w-3 h-3 shrink-0"></i>
                <span class="truncate">${escHtml(subLabel)}</span>
              </button>
            </div>
            <span class="px-2.5 py-0.5 rounded-full ${rawQ ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700'} text-[11px] font-bold shrink-0">${reason || 'Uy tín • Sạch'}</span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed mb-3">${highlightMatch(w.desc, tokens)}</p>
        </div>
        <div class="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
          <span class="text-xs text-slate-400 truncate flex-1">${escHtml(w.url)}</span>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-ws-copy="${escHtml(w.url)}" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition" title="Sao chép đường dẫn">
              Chép
            </button>
            <a href="${escHtml(w.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition">
              Truy cập <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            </a>
          </div>
        </div>
      </div>`;
    }).join('');

    const remaining = scored.length - shown.length;
    const moreHtml = remaining > 0
      ? `<div class="col-span-full flex flex-wrap items-center justify-center gap-2 pt-2">
           <button id="ws-load-more" type="button" class="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-xs font-bold text-slate-700 transition">
             Xem thêm 40 trang (còn ${remaining} trang)
           </button>
           <button id="ws-show-all" type="button" class="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition">
             ${scored.length > 300 ? 'Hiện nhanh tối đa 300' : `Hiện tất cả (${scored.length})`}
           </button>
         </div>`
      : '';

    container.innerHTML = cardsHtml + moreHtml;

    container.querySelectorAll('[data-ws-copy]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.dataset.wsCopy, 'Đã sao chép đường dẫn!'));
    });
    container.querySelectorAll('[data-card-cat]').forEach(btn => {
      btn.addEventListener('click', () => selectCategory(btn.dataset.cardCat, btn.dataset.cardSub, true));
    });

    const loadMoreBtn = document.getElementById('ws-load-more');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleLimit += 40;
        renderWebSearch(false);
      });
    }
    const showAllBtn = document.getElementById('ws-show-all');
    if (showAllBtn) {
      showAllBtn.addEventListener('click', () => {
        visibleLimit = Math.min(scored.length, 300);
        renderWebSearch(false);
      });
    }

    if (window.lucide) lucide.createIcons();
  }

  if (triggerBtn && popoverEl) {
    triggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = popoverEl.classList.contains('hidden');
      if (willOpen) renderPopover();
      popoverEl.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!popoverEl.classList.contains('hidden') && !popoverEl.contains(e.target) && !triggerBtn.contains(e.target)) {
        popoverEl.classList.add('hidden');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !popoverEl.classList.contains('hidden')) {
        popoverEl.classList.add('hidden');
      }
    });
  }

  let wsSearchTimer = null;
  document.getElementById('ws-query').addEventListener('input', () => {
    clearTimeout(wsSearchTimer);
    wsSearchTimer = setTimeout(() => renderWebSearch(true), 160);
  });
  const clearBtnEl = document.getElementById('ws-clear-btn');
  if (clearBtnEl) {
    clearBtnEl.addEventListener('click', () => {
      document.getElementById('ws-query').value = '';
      renderWebSearch(true);
      document.getElementById('ws-query').focus();
    });
  }
  document.querySelectorAll('[data-ws-tag]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('ws-query').value = btn.dataset.wsTag;
      renderWebSearch(true);
    });
  });

  updateTriggerUI();
  renderSubcatBar();
  renderWebSearch(true);
};
