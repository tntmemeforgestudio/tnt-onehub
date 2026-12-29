window.initUrlInspector = function () {
  const { copyText, showToast } = window.AppUtils || {};
  const notify = (msg) => {
    if (typeof showToast === 'function') showToast(msg);
  };

  const MAX_URL_LENGTH = 2048;

  const $ = (id) => document.getElementById(id);
  const elInput = $('ui-input');
  const btnAnalyze = $('ui-analyze');
  const btnClear = $('ui-clear');
  const elResult = $('ui-result');
  const btnCopyClean = $('ui-copy-clean');
  const btnCopyReport = $('ui-copy-report');

  if (!elInput || !btnAnalyze || !elResult) return;

  let lastCleanUrl = '';
  let lastReportText = '';
  let lastHasSensitive = false;

  // NOTE: More specific subdomains (e.g., music.youtube.com) MUST appear BEFORE parent domains (youtube.com)!
  const PLATFORMS = [
    { match: /(^|\.)music\.youtube\.com$/, name: 'YouTube Music', type: 'Ứng dụng Nghe nhạc' },
    { match: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/, name: 'YouTube', type: 'Nền tảng Video / Giải trí' },
    { match: /(^|\.)tiktok\.com$/, name: 'TikTok', type: 'Mạng xã hội Video ngắn' },
    { match: /(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)fb\.watch$/, name: 'Facebook', type: 'Mạng xã hội' },
    { match: /(^|\.)messenger\.com$|(^|\.)m\.me$/, name: 'Messenger', type: 'Ứng dụng Nhắn tin' },
    { match: /(^|\.)instagram\.com$/, name: 'Instagram', type: 'Mạng xã hội Ảnh & Video' },
    { match: /(^|\.)threads\.net$/, name: 'Threads', type: 'Mạng xã hội Văn bản' },
    { match: /(^|\.)x\.com$|(^|\.)twitter\.com$/, name: 'X (Twitter)', type: 'Mạng xã hội Tin tức' },
    { match: /(^|\.)zalo\.me$|(^|\.)chat\.zalo\.me$/, name: 'Zalo', type: 'Ứng dụng Nhắn tin / Gọi điện' },
    { match: /(^|\.)t\.me$|(^|\.)telegram\.org$/, name: 'Telegram', type: 'Ứng dụng Nhắn tin' },
    { match: /(^|\.)discord\.com$|(^|\.)discord\.gg$/, name: 'Discord', type: 'Ứng dụng Cộng đồng / Voice Chat' },
    { match: /(^|\.)wa\.me$|(^|\.)whatsapp\.com$/, name: 'WhatsApp', type: 'Ứng dụng Nhắn tin' },
    { match: /(^|\.)github\.com$|(^|\.)raw\.githubusercontent\.com$/, name: 'GitHub', type: 'Kho mã nguồn / Lập trình' },
    { match: /(^|\.)gitlab\.com$/, name: 'GitLab', type: 'Kho mã nguồn / CI-CD' },
    { match: /(^|\.)drive\.google\.com$/, name: 'Google Drive', type: 'Lưu trữ Đám mây' },
    { match: /(^|\.)docs\.google\.com$/, name: 'Google Docs / Sheets / Slides', type: 'Ứng dụng Văn phòng trực tuyến' },
    { match: /(^|\.)maps\.google\.com$|(^|\.)goo\.gl$/, name: 'Google Maps / Rút gọn', type: 'Bản đồ hoặc Liên kết rút gọn' },
    { match: /(^|\.)meet\.google\.com$/, name: 'Google Meet', type: 'Họp trực tuyến' },
    { match: /(^|\.)gemini\.google\.com$/, name: 'Google Gemini', type: 'Trợ lý AI' },
    { match: /(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, name: 'ChatGPT / OpenAI', type: 'Trợ lý AI' },
    { match: /(^|\.)claude\.ai$/, name: 'Claude AI', type: 'Trợ lý AI' },
    { match: /(^|\.)shopee\.vn$|(^|\.)shp\.ee$/, name: 'Shopee', type: 'Thương mại điện tử' },
    { match: /(^|\.)lazada\.vn$/, name: 'Lazada', type: 'Thương mại điện tử' },
    { match: /(^|\.)tiki\.vn$/, name: 'Tiki', type: 'Thương mại điện tử' },
    { match: /(^|\.)spotify\.com$/, name: 'Spotify', type: 'Ứng dụng Nghe nhạc / Podcast' },
    { match: /(^|\.)soundcloud\.com$/, name: 'SoundCloud', type: 'Nền tảng Âm thanh' },
    { match: /(^|\.)netflix\.com$/, name: 'Netflix', type: 'Xem phim trực tuyến' },
    { match: /(^|\.)reddit\.com$/, name: 'Reddit', type: 'Diễn đàn cộng đồng' },
    { match: /(^|\.)wikipedia\.org$/, name: 'Wikipedia', type: 'Bách khoa toàn thư' },
    { match: /(^|\.)stackoverflow\.com$/, name: 'Stack Overflow', type: 'Diễn đàn Lập trình' },
    { match: /(^|\.)figma\.com$/, name: 'Figma', type: 'Ứng dụng Thiết kế UI/UX' },
    { match: /(^|\.)canva\.com$/, name: 'Canva', type: 'Ứng dụng Thiết kế Đồ họa' },
    { match: /(^|\.)pages\.dev$/, name: 'Cloudflare Pages', type: 'Website triển khai trên Cloudflare Pages' },
    { match: /(^|\.)vercel\.app$/, name: 'Vercel', type: 'Website triển khai trên Vercel' },
    { match: /(^|\.)netlify\.app$/, name: 'Netlify', type: 'Website triển khai trên Netlify' },
    { match: /(^|\.)play\.google\.com$/, name: 'Google Play Store', type: 'Kho ứng dụng Android' },
    { match: /(^|\.)apps\.apple\.com$/, name: 'Apple App Store', type: 'Kho ứng dụng iOS / macOS' },
    { match: /(^|\.)store\.steampowered\.com$/, name: 'Steam', type: 'Cửa hàng Trò chơi PC' }
  ];

  const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'ow.ly', 'is.gd', 'buff.ly', 's.id', 'rebrand.ly', 'rb.gy', 'shorturl.at'];

  const FILE_EXT_TYPES = [
    { exts: ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg', 'avif'], label: 'Tệp hình ảnh' },
    { exts: ['mp4', 'webm', 'mov', 'mkv', 'avi'], label: 'Tệp video' },
    { exts: ['mp3', 'wav', 'ogg', 'm4a', 'flac'], label: 'Tệp âm thanh' },
    { exts: ['pdf'], label: 'Tài liệu PDF' },
    { exts: ['doc', 'docx', 'odt', 'rtf'], label: 'Tài liệu văn bản Word' },
    { exts: ['xls', 'xlsx', 'csv', 'ods'], label: 'Bảng tính / Dữ liệu' },
    { exts: ['ppt', 'pptx'], label: 'Bản trình chiếu Slide' },
    { exts: ['zip', 'rar', '7z', 'tar', 'gz'], label: 'Tệp nén lưu trữ' },
    { exts: ['json', 'xml', 'yaml', 'yml', 'toml'], label: 'Dữ liệu có cấu trúc' },
    { exts: ['js', 'ts', 'py', 'html', 'css', 'java', 'cpp'], label: 'Tệp mã nguồn' },
    { exts: ['exe', 'msi', 'apk', 'bat', 'cmd', 'scr', 'dmg', 'sh'], label: 'Tệp cài đặt / thực thi (cần cẩn trọng!)', risky: true }
  ];

  // NOTE: 'ref' is intentionally NOT removed by default because some links depend on it for routing/state
  const TRACKING_PARAMS = ['fbclid', 'gclid', 'dclid', 'msclkid', 'yclid', 'si', 'igshid', 'mc_eid', 'mc_cid', 'spm'];

  const SENSITIVE_PARAM_EXACT = new Set([
    'token', 'access_token', 'id_token', 'refresh_token', 'auth_token',
    'password', 'passwd', 'pwd', 'secret', 'client_secret',
    'api_key', 'apikey', 'x_api_key', 'auth', 'authorization',
    'session', 'session_id', 'sessionid', 'sid', 'jsessionid',
    'signature', 'sig', 'code', 'jwt', 'cookie', 'token_id', 'bearer'
  ]);

  // Normalize camelCase / PascalCase / kebab-case / dot.case into snake_case
  function normalizeParamName(paramName) {
    return String(paramName || '')
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
      .replace(/[-.\s]+/g, '_')
      .toLowerCase();
  }

  function isSensitiveParam(paramName) {
    const norm = normalizeParamName(paramName);
    if (SENSITIVE_PARAM_EXACT.has(norm)) return true;
    return /(?:^|_)(token|password|passwd|pwd|secret|api_?key|auth|authorization|session|sid|signature|sig|jwt|cookie|bearer)(?:$|_)/.test(norm);
  }

  function maskValue(val) {
    const len = String(val || '').length;
    return `[ĐÃ ẨN • ${len} ký tự]`;
  }

  function redactFragment(rawHash) {
    const hash = String(rawHash || '');
    if (!hash || hash === '#') return { safeHash: hash, sensitiveKeys: [], entries: [] };
    const body = hash.slice(1);
    if (!body.includes('=')) return { safeHash: hash, sensitiveKeys: [], entries: [] };

    const sensitiveKeys = [];
    const entries = [];
    const parts = body.split('&');
    const redactedParts = parts.map((part) => {
      const eqIdx = part.indexOf('=');
      if (eqIdx === -1) return part;
      const rawKey = part.slice(0, eqIdx);
      const rawVal = part.slice(eqIdx + 1);
      let key = rawKey;
      let val = rawVal;
      try { key = decodeURIComponent(rawKey); } catch (_) {}
      try { val = decodeURIComponent(rawVal); } catch (_) {}

      const sens = isSensitiveParam(key);
      entries.push({
        key: `#${key}`,
        displayValue: sens ? maskValue(val) : val,
        sensitive: sens,
        tracking: false
      });
      if (sens) {
        sensitiveKeys.push(`#${key}`);
        return `${rawKey}=[REDACTED]`;
      }
      return part;
    });

    return {
      safeHash: `#${redactedParts.join('&')}`,
      sensitiveKeys,
      entries
    };
  }

  function redactUrlForDisplay(urlObj) {
    const cloned = new URL(urlObj.href);
    // Redact username even when password is empty (e.g. https://alice@example.com/path)
    if (cloned.username) cloned.username = '***';
    if (cloned.password) cloned.password = '***';

    for (const key of Array.from(cloned.searchParams.keys())) {
      if (isSensitiveParam(key)) {
        cloned.searchParams.set(key, '[REDACTED]');
      }
    }

    if (cloned.hash) {
      const frag = redactFragment(cloned.hash);
      if (frag.sensitiveKeys.length > 0) {
        cloned.hash = frag.safeHash;
      }
    }
    return cloned.href;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderErrorCard(title, detail, hints) {
    lastCleanUrl = '';
    lastHasSensitive = false;
    lastReportText = `${title}\n${detail}`;
    btnCopyClean.disabled = true;
    btnCopyReport.disabled = false;
    elResult.innerHTML = `
      <div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
        <div class="text-sm font-bold text-rose-800">${escapeHtml(title)}</div>
        <div class="text-xs text-rose-700 leading-relaxed">${escapeHtml(detail)}</div>
        ${hints && hints.length ? `<ul class="list-disc pl-5 text-xs text-rose-700 space-y-1">${hints.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>` : ''}
      </div>
    `;
  }

  function analyzeUrl() {
    try {
      const raw = elInput.value.trim();
      if (!raw) {
        renderErrorCard(
          'Chưa có đường dẫn để kiểm tra',
          'Ô nhập đang trống. Hãy dán một đường dẫn (URL) hoặc địa chỉ ứng dụng vào ô phía trên.',
          ['Ví dụ: https://tnt-onehub.pages.dev', 'Hoặc: mailto:example@domain.com', 'Hoặc: tel:+84901234567']
        );
        return;
      }

      if (raw.length > MAX_URL_LENGTH) {
        renderErrorCard(
          `Đường dẫn vượt quá giới hạn độ dài (${raw.length}/${MAX_URL_LENGTH} ký tự)`,
          `Để bảo đảm hiệu năng và tránh dán nhầm văn bản dài, công cụ chỉ phân tích chuỗi tối đa ${MAX_URL_LENGTH} ký tự.`,
          ['Hãy kiểm tra lại xem bạn có dán nhầm cả đoạn văn bản hay mã base64 không.']
        );
        return;
      }

      if (/\s/.test(raw)) {
        renderErrorCard(
          'Đây không phải đường dẫn (URL) hợp lệ',
          'Chuỗi bạn dán có chứa khoảng trắng hoặc xuống dòng — giống văn bản thường hơn là một URL đơn lẻ.',
          ['Hãy kiểm tra xem bạn có dán nhầm cả đoạn tin nhắn không.', 'Chỉ dán riêng phần đường dẫn bắt đầu bằng https:// hoặc http://.']
        );
        return;
      }

      // Check special dangerous schemes explicitly first
      const lowerRaw = raw.toLowerCase();
      if (lowerRaw.startsWith('javascript:') || lowerRaw.startsWith('vbscript:') || lowerRaw.startsWith('data:')) {
        const scheme = raw.split(':')[0];
        renderErrorCard(
          `Cảnh báo: Giao thức nguy hiểm (${scheme}:)`,
          'Đây là chuỗi giao thức nội bộ/thực thi mã trong trình duyệt, KHÔNG phải liên kết website thông thường. Tuyệt đối không mở hoặc dán lên thanh địa chỉ nếu không rõ nguồn gốc.',
          ['Không sao chép hoặc kích hoạt liên kết này.', 'Nếu nhận từ người lạ, hãy bỏ qua.']
        );
        return;
      }

      let parsed = null;
      let autoAddedScheme = false;
      try {
        parsed = new URL(raw);
      } catch (_) {
        if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#:].*)?$/.test(raw)) {
          try {
            parsed = new URL('https://' + raw);
            autoAddedScheme = true;
          } catch (__) {
            parsed = null;
          }
        }
      }

      if (!parsed) {
        renderErrorCard(
          'Đây không phải đường dẫn (URL) hợp lệ',
          'Không thể phân tích chuỗi này theo chuẩn URL. Có thể thiếu tên miền hợp lệ, sai dấu hai chấm/cổng, hoặc là văn bản thường.',
          ['Ví dụ đúng: https://github.com/tntmemeforgestudio', 'Nếu là email hãy ghi mailto:ten@domain.com']
        );
        return;
      }

      const proto = parsed.protocol.toLowerCase();

      // Non-http(s) special schemes (including mailto:) WITH consistent sensitive-param detection & redaction
      if (proto === 'mailto:' || proto === 'tel:' || proto === 'sms:' || proto === 'file:' || proto === 'ftp:') {
        const schemeLabels = {
          'mailto:': { name: 'Liên kết Email (mailto)', desc: 'Mở ứng dụng gửi thư điện tử (Outlook / Gmail / Mail).' },
          'tel:': { name: 'Liên kết Số điện thoại (tel)', desc: 'Mở ứng dụng gọi điện trên điện thoại / máy tính.' },
          'sms:': { name: 'Liên kết Tin nhắn SMS (sms)', desc: 'Mở ứng dụng nhắn tin SMS.' },
          'file:': { name: 'Đường dẫn tệp cục bộ (file)', desc: 'Trỏ tới tệp nằm trực tiếp trên máy tính, không phải website Internet.' },
          'ftp:': { name: 'Đường dẫn máy chủ tệp (FTP)', desc: 'Giao thức truyền tệp cũ không mã hóa.' }
        };
        const info = schemeLabels[proto];
        const params = [];
        const sensitiveFound = [];

        for (const [k, v] of parsed.searchParams.entries()) {
          const isSens = isSensitiveParam(k);
          if (isSens) sensitiveFound.push(k);
          params.push({
            key: k,
            displayValue: isSens ? maskValue(v) : v,
            tracking: false,
            sensitive: isSens
          });
        }
        const fragInfo = redactFragment(parsed.hash);
        if (fragInfo.sensitiveKeys.length > 0) {
          sensitiveFound.push(...fragInfo.sensitiveKeys);
        }
        for (const fe of fragInfo.entries) {
          params.push(fe);
        }

        const hasCredsInAuthority = Boolean(parsed.username || parsed.password);
        const safeDisplayed = redactUrlForDisplay(parsed);
        lastHasSensitive = sensitiveFound.length > 0 || hasCredsInAuthority;
        lastCleanUrl = parsed.href;

        const schemeWarnings = [];
        if (hasCredsInAuthority) schemeWarnings.push('URL chứa thông tin đăng nhập / ký tự "@" trước máy chủ — tên đăng nhập đã được che.');
        if (sensitiveFound.length > 0) {
          schemeWarnings.push(`Phát hiện ${sensitiveFound.length} tham số nghi nhạy cảm (${sensitiveFound.join(', ')}). Giá trị đã được che trong bản hiển thị và báo cáo.`);
        }

        lastReportText = [
          `Loại: ${info.name}`,
          `Mô tả: ${info.desc}`,
          `Giá trị (đã che dữ liệu nhạy cảm): ${safeDisplayed}`,
          sensitiveFound.length ? `Tham số nhạy cảm (đã ẩn giá trị): ${sensitiveFound.join(', ')}` : 'Không phát hiện tham số nhạy cảm phổ biến.',
          schemeWarnings.length ? `Lưu ý:\n- ${schemeWarnings.join('\n- ')}` : 'Lưu ý: Phân tích cấu trúc tĩnh không khẳng định liên kết an toàn tuyệt đối.'
        ].join('\n');

        btnCopyClean.disabled = false;
        btnCopyReport.disabled = false;

        const schemeWarnHtml = schemeWarnings.length
          ? `<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-1">
               <div class="text-xs font-bold text-amber-800">Cảnh báo dữ liệu nhạy cảm</div>
               <ul class="list-disc pl-5 text-xs text-amber-800 space-y-0.5">${schemeWarnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>
             </div>`
          : '';
        const schemeParamsHtml = params.length
          ? `<div class="rounded-xl border border-sky-200 bg-white p-2.5 space-y-1">
               <div class="text-[11px] font-bold text-slate-700">Tham số (${params.length})</div>
               ${params.map((p) => `<div class="text-[11px] font-mono flex flex-wrap gap-1.5 items-center bg-slate-50 border ${p.sensitive ? 'border-rose-200' : 'border-slate-200'} rounded-lg px-2 py-1">
                 <span class="font-bold text-slate-800">${escapeHtml(p.key)}</span>
                 <span class="text-slate-400">=</span>
                 <span class="${p.sensitive ? 'text-rose-700 font-bold' : 'text-slate-600'} break-all">${escapeHtml(p.displayValue)}</span>
                 ${p.sensitive ? '<span class="ml-auto px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-sans font-bold">nhạy cảm</span>' : ''}
               </div>`).join('')}
             </div>`
          : '';

        elResult.innerHTML = `
          <div class="rounded-2xl border border-sky-200 bg-sky-50 p-4 space-y-2">
            <div class="text-sm font-bold text-sky-900">${escapeHtml(info.name)}</div>
            <div class="text-xs text-sky-800">${escapeHtml(info.desc)}</div>
            <div class="text-xs font-mono bg-white border border-sky-200 rounded-lg px-3 py-2 break-all text-slate-800">${escapeHtml(safeDisplayed)}</div>
            ${schemeParamsHtml}
            ${schemeWarnHtml}
          </div>
        `;
        return;
      }

      const host = (parsed.hostname || '').toLowerCase();
      if ((proto === 'http:' || proto === 'https:') && !host) {
        renderErrorCard(
          'Đây không phải đường dẫn (URL) hợp lệ',
          'Thiếu tên miền (hostname) sau giao thức ' + proto + '//.'
        );
        return;
      }
      if ((proto === 'http:' || proto === 'https:') && host !== 'localhost' && !host.includes('.') && !/^\[.*\]$/.test(host)) {
        renderErrorCard(
          'Đường dẫn thiếu phần mở rộng tên miền',
          `"${host}" không có dấu chấm tên miền (như .com, .vn, .pages.dev). Nếu đây không phải địa chỉ mạng nội bộ thì chưa phải URL website chuẩn.`
        );
        return;
      }

      const plat = PLATFORMS.find((p) => p.match.test(host));
      const platformName = plat ? plat.name : (proto === 'http:' || proto === 'https:' ? 'Website / Ứng dụng web khác' : `Liên kết giao thức tùy chỉnh (${proto})`);
      const platformType = plat ? plat.type : (proto === 'http:' || proto === 'https:' ? 'Trang web thông thường' : 'Có thể là deep-link mở ứng dụng cài trên máy');

      const lastSegment = parsed.pathname.split('/').pop() || '';
      const extMatch = lastSegment.match(/\.([a-zA-Z0-9]{1,8})$/);
      let resourceType = 'Trang web / Đường dẫn động';
      let extWarning = null;
      if (extMatch) {
        const ext = extMatch[1].toLowerCase();
        const found = FILE_EXT_TYPES.find((g) => g.exts.includes(ext));
        if (found) {
          resourceType = `${found.label} (.${ext})`;
          if (found.risky) extWarning = `Đường dẫn trỏ tới tệp thực thi/cài đặt (.${ext}). Chỉ tải khi hoàn toàn tin tưởng nguồn gốc.`;
        } else {
          resourceType = `Tệp/Đường dẫn kết thúc bằng .${ext}`;
        }
      }

      // Query params, tracking cleanup (NOT removing 'ref'), and sensitive data redaction
      const params = [];
      const removedTracking = [];
      const sensitiveFound = [];
      const cleanUrlObj = new URL(parsed.href);
      for (const [k, v] of parsed.searchParams.entries()) {
        const kl = k.toLowerCase();
        const isTrack = kl.startsWith('utm_') || TRACKING_PARAMS.includes(kl);
        const isSens = isSensitiveParam(k);
        if (isSens) sensitiveFound.push(k);
        params.push({
          key: k,
          displayValue: isSens ? maskValue(v) : v,
          tracking: isTrack,
          sensitive: isSens
        });
        if (isTrack && !isSens) {
          removedTracking.push(k);
          cleanUrlObj.searchParams.delete(k);
        }
      }

      // Fragment (#key=value) sensitive data detection & redaction
      const fragInfo = redactFragment(parsed.hash);
      if (fragInfo.sensitiveKeys.length > 0) {
        sensitiveFound.push(...fragInfo.sensitiveKeys);
      }
      for (const fe of fragInfo.entries) {
        params.push(fe);
      }

      const hasCredsInAuthority = Boolean(parsed.username || parsed.password);
      lastHasSensitive = sensitiveFound.length > 0 || hasCredsInAuthority;
      lastCleanUrl = cleanUrlObj.href;

      const safeDisplayedOriginal = redactUrlForDisplay(parsed);
      const safeDisplayedClean = redactUrlForDisplay(cleanUrlObj);
      const safeDisplayedHash = fragInfo.safeHash || 'không';

      // Static heuristic warnings — NEVER claim guaranteed safety
      const warnings = [];
      if (autoAddedScheme) warnings.push('Chuỗi gốc thiếu giao thức — đã tạm thêm https:// để phân tích cấu trúc.');
      if (proto === 'http:') warnings.push('Dùng HTTP không mã hóa (dữ liệu truyền đi có thể bị xem trộm).');
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) warnings.push('Tên miền là địa chỉ IP trần — thường ít gặp ở dịch vụ chính thống.');
      if (hasCredsInAuthority) warnings.push('URL chứa thông tin đăng nhập / ký tự "@" trước tên miền — tên đăng nhập đã được che trong bản hiển thị và báo cáo.');
      if (sensitiveFound.length) warnings.push(`Phát hiện ${sensitiveFound.length} tham số nghi nhạy cảm (${sensitiveFound.join(', ')}). Giá trị đã được che trong bản hiển thị và báo cáo.`);
      if (host.includes('xn--')) warnings.push('Tên miền dùng mã Punycode (xn--) — có thể là ký tự quốc tế hoặc giả mạo ký tự giống nhau.');
      if (SHORTENERS.some((s) => host === s || host.endsWith('.' + s))) warnings.push('Đây là liên kết rút gọn — không thể biết trang đích thực sự chỉ từ URL này.');
      if (host.split('.').length >= 5) warnings.push('Có quá nhiều cấp tên miền phụ (subdomain) — nên kiểm tra kỹ tên miền gốc.');
      if (extWarning) warnings.push(extWarning);

      lastReportText = [
        `URL (đã che dữ liệu nhạy cảm): ${safeDisplayedOriginal}`,
        `Nền tảng / Ứng dụng: ${platformName} (${platformType})`,
        `Loại tài nguyên: ${resourceType}`,
        `Giao thức: ${proto}`,
        `Tên miền (Hostname): ${host || '(không có)'}`,
        `Cổng: ${parsed.port || '(mặc định)'}`,
        `Đường dẫn con: ${parsed.pathname || '/'}`,
        `Mỏ neo (#): ${safeDisplayedHash}`,
        removedTracking.length ? `Đã bỏ ${removedTracking.length} tham số theo dõi: ${removedTracking.join(', ')}` : 'Không phát hiện tham số theo dõi phổ biến.',
        sensitiveFound.length ? `Tham số nhạy cảm (đã ẩn giá trị): ${sensitiveFound.join(', ')}` : 'Không phát hiện tham số nhạy cảm phổ biến.',
        warnings.length ? `Lưu ý:\n- ${warnings.join('\n- ')}` : 'Không thấy dấu hiệu cảnh báo tĩnh phổ biến. Lưu ý: phân tích cấu trúc tĩnh không chứng minh liên kết an toàn tuyệt đối.'
      ].join('\n');

      btnCopyClean.disabled = false;
      btnCopyReport.disabled = false;

      const warnHtml = warnings.length
        ? `<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-1">
             <div class="text-xs font-bold text-amber-800">Lưu ý &amp; cảnh báo kiểm tra tĩnh (${warnings.length})</div>
             <ul class="list-disc pl-5 text-xs text-amber-800 space-y-0.5">${warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>
             <div class="text-[11px] text-amber-700 pt-1">Lưu ý: Kiểm tra cấu trúc tĩnh không đảm bảo URL an toàn tuyệt đối.</div>
           </div>`
        : `<div class="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">Không phát hiện dấu hiệu cảnh báo tĩnh phổ biến (chỉ kiểm tra cấu trúc cục bộ — không khẳng định liên kết an toàn tuyệt đối).</div>`;

      const paramsHtml = params.length
        ? `<div class="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
             <div class="text-xs font-bold text-slate-700">Tham số truy vấn / mỏ neo (${params.length})</div>
             <div class="space-y-1 max-h-40 overflow-auto">
               ${params.map((p) => `<div class="text-[11px] font-mono flex flex-wrap gap-1.5 items-center bg-white border ${p.sensitive ? 'border-rose-200' : 'border-slate-200'} rounded-lg px-2 py-1">
                 <span class="font-bold text-slate-800">${escapeHtml(p.key)}</span>
                 <span class="text-slate-400">=</span>
                 <span class="${p.sensitive ? 'text-rose-700 font-bold' : 'text-slate-600'} break-all">${escapeHtml(p.displayValue)}</span>
                 ${p.sensitive ? '<span class="ml-auto px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-sans font-bold">nhạy cảm</span>' : ''}
                 ${p.tracking && !p.sensitive ? '<span class="ml-auto px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-sans font-bold">theo dõi</span>' : ''}
               </div>`).join('')}
             </div>
           </div>`
        : '';

      elResult.innerHTML = `
        <div class="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div class="text-xs font-semibold text-slate-500">Nhận diện nền tảng / ứng dụng</div>
              <div class="text-base font-bold text-slate-900">${escapeHtml(platformName)}</div>
              <div class="text-xs text-indigo-600 font-semibold">${escapeHtml(platformType)}</div>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${proto === 'https:' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${escapeHtml(proto.replace(':', '').toUpperCase())}</span>
          </div>

          <div class="text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 break-all text-slate-800">${escapeHtml(safeDisplayedOriginal)}</div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div class="text-[11px] font-semibold text-slate-500">Tên miền (Hostname)</div>
              <div class="font-mono font-bold text-slate-900 break-all mt-0.5">${escapeHtml(host || '(không có)')}</div>
            </div>
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div class="text-[11px] font-semibold text-slate-500">Loại tài nguyên</div>
              <div class="font-bold text-slate-900 mt-0.5">${escapeHtml(resourceType)}</div>
            </div>
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div class="text-[11px] font-semibold text-slate-500">Đường dẫn con (Path)</div>
              <div class="font-mono text-slate-800 break-all mt-0.5">${escapeHtml(parsed.pathname || '/')}</div>
            </div>
            <div class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div class="text-[11px] font-semibold text-slate-500">Cổng (Port) / Mỏ neo (#)</div>
              <div class="font-mono text-slate-800 break-all mt-0.5">${escapeHtml(parsed.port || 'mặc định')} / ${escapeHtml(safeDisplayedHash)}</div>
            </div>
          </div>

          ${removedTracking.length ? `<div class="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-1">
            <div class="text-[11px] font-bold text-indigo-800">URL sạch (đã bỏ ${removedTracking.length} tham số theo dõi: ${escapeHtml(removedTracking.join(', '))})</div>
            <div class="text-[11px] font-mono text-indigo-900 break-all">${escapeHtml(safeDisplayedClean)}</div>
          </div>` : ''}

          ${paramsHtml}
          ${warnHtml}
        </div>
      `;
    } catch (err) {
      renderErrorCard(
        'Đã xảy ra lỗi khi phân tích đường dẫn',
        `Chi tiết lỗi: ${err && err.message ? err.message : String(err)}. Hãy kiểm tra lại chuỗi đầu vào.`
      );
    }
  }

  btnAnalyze.addEventListener('click', analyzeUrl);
  elInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      analyzeUrl();
    }
  });
  if (btnClear) btnClear.addEventListener('click', () => {
    elInput.value = '';
    elResult.innerHTML = '';
    lastCleanUrl = '';
    lastReportText = '';
    lastHasSensitive = false;
    btnCopyClean.disabled = true;
    btnCopyReport.disabled = true;
  });
  if (btnCopyClean) btnCopyClean.addEventListener('click', () => {
    if (!lastCleanUrl) return;
    if (lastHasSensitive) {
      const ok = window.confirm(
        'URL này chứa dữ liệu nhạy cảm (token, password, secret, apiKey, auth, session, signature, code hoặc thông tin đăng nhập).\n\nBạn có chắc chắn muốn sao chép URL đầy đủ vào clipboard?'
      );
      if (!ok) return;
    }
    if (typeof copyText === 'function') copyText(lastCleanUrl);
    else navigator.clipboard?.writeText(lastCleanUrl);
    notify('Đã sao chép URL');
  });
  if (btnCopyReport) btnCopyReport.addEventListener('click', () => {
    if (!lastReportText) return;
    if (typeof copyText === 'function') copyText(lastReportText);
    else navigator.clipboard?.writeText(lastReportText);
    notify('Đã sao chép báo cáo (đã che thông tin nhạy cảm)');
  });

  document.querySelectorAll('.ui-sample-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      elInput.value = btn.dataset.sample || '';
      analyzeUrl();
    });
  });
};
