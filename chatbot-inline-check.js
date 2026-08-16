
      (function () {
        var l = localStorage.getItem('lang') || 'ar';
        var r = l === 'ar';
        document.write(
          '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap' +
            (r ? '.rtl' : '') +
            '.min.css">'
        );
        document.documentElement.setAttribute('dir', r ? 'rtl' : 'ltr');
        document.documentElement.setAttribute('lang', l);
      })();
    


















      const chat = document.getElementById('chat');
      let conversationHistory = [];
      let currentSessionId = Date.now();
      const MODEL_OPTIONS = [
        { value: 'smart', label: 'DocuMind Smart' },
        { value: 'gemini', label: 'Gemini' },
        { value: 'openai', label: 'OpenAI' },
        { value: 'local', label: 'Local' },
      ];

      function renderHeaderInfo() {
        document.getElementById('aiHeaderTitle').textContent = getAIName();
        const personaNames = {
          professional: 'شخصية: رسمية احترافية',
          friendly: 'شخصية: ودية وبسيطة',
          student: 'شخصية: معلم صبور',
          gov_employee: 'شخصية: موظف خبير',
        };
        document.getElementById('aiPersonaBadge').textContent =
          personaNames[getAIPersona()] || 'شخصية: رسمية';
      }

      function escapeHtml(value = '') {
        return String(value)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\"/g, '&quot;')
          .replace(/'/g, '&#039;');
      }

      function renderMarkdown(s) {
        const text = escapeHtml(String(s || ''));
        let html = text.replace(/\n/g, '<br>');
        html = html
          .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
          .replace(/`([^`]+)`/g, '<code>$1</code>')
          .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
          .replace(/__(.+?)__/g, '<strong>$1</strong>')
          .replace(/\*(.+?)\*/g, '<em>$1</em>')
          .replace(/^(#{1,3})\s+(.*)$/gm, '<h6>$2</h6>')
          .replace(/^\s*[-*]\s+(.*)$/gm, '<li>$1</li>')
          .replace(/(<li>.*<\/li>)/gs, '<ul class="ps-3 my-2">$1</ul>')
          .replace(/<br>\s*<h6>/g, '<h6>')
          .replace(/<\/h6><br>/g, '</h6>');
        return `<div class="chat-markdown">${html}</div>`;
      }

      async function streamMarkdownInto(target, text, delay = 18) {
        const chars = Array.from(text || '');
        let visible = '';
        for (let i = 0; i < chars.length; i += 1) {
          visible += chars[i];
          target.innerHTML = renderMarkdown(visible);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        if (!visible.trim()) {
          target.innerHTML = renderMarkdown('');
        }
      }

      function initModelSelector() {
        const selector = document.getElementById('modelSelector');
        if (!selector) return;
        selector.innerHTML = MODEL_OPTIONS.map(item => 
          `<option value="${item.value}">${item.label}</option>`
        ).join('');
        selector.value = localStorage.getItem('documind_ai_model') || 'smart';
        selector.addEventListener('change', (event) => {
          localStorage.setItem('documind_ai_model', event.target.value);
          const label = MODEL_OPTIONS.find(item => item.value === event.target.value)?.label || 'Smart';
          document.getElementById('engineNote').textContent = `Model: ${label}`;
        });
      }

      function md(s) {
        return renderMarkdown(s).replace(/<div class="chat-markdown">|<\/div>/g, '');
      }

      function bubble(html, who, rawText = '') {
        const d = document.createElement('div');
        d.className = 'msg ' + who;
        d.style.cssText =
          'margin:.5rem 0;padding:.75rem 1rem;border-radius:14px;max-width:85%;position:relative;' +
          (who === 'user'
            ? 'background:var(--gradient);color:#fff;margin-' +
              (getLang() === 'ar' ? 'left' : 'right') +
              ':auto;'
            : 'background:rgba(33,150,243,.06);border:1px solid rgba(33,150,243,.10);color:var(--text)');

        // Timestamp
        const ts = document.createElement('div');
        ts.className = 'text-muted';
        ts.style.fontSize = '.72rem';
        ts.style.position = 'absolute';
        ts.style.bottom = '6px';
        ts.style.right = getLang() === 'ar' ? 'auto' : '8px';
        ts.style.left = getLang() === 'ar' ? '8px' : 'auto';
        ts.textContent = new Date().toLocaleTimeString();


        // Build speak button when available
        let speakBtnHtml = '';
        if (who === 'bot' && rawText) {
          speakBtnHtml = `<button class="speak-btn ms-2" onclick="speakText(decodeURIComponent('${encodeURIComponent(rawText)}'))" title="قراءة صوتية"><i class="bi bi-volume-up-fill fs-5"></i></button>`;
        }

        // Copy button
        const copyBtn = document.createElement('button');
        copyBtn.className = 'btn btn-sm small';
        copyBtn.style.marginLeft = '8px';
        copyBtn.innerHTML = '<i class="bi bi-clipboard"></i>';
        copyBtn.title = t('common.copied');
        copyBtn.onclick = () => {
          try {
            navigator.clipboard.writeText(rawText || d.innerText || '').then(() => {
              toast(t('common.copied'), 'success');
            });
          } catch (e) {
            console.warn('copy failed', e);
          }
        };

        d.innerHTML = `<div style="padding-right:6px" data-i18n-ar="${html}" data-i18n-en="${html}">${html}</div>`;
        if (who === 'bot') d.appendChild(ts);
        d.appendChild(copyBtn);
        if (who === 'bot' && rawText) {
          const regenBtn = document.createElement('button');
          regenBtn.className = 'btn btn-sm small';
          regenBtn.style.marginLeft = '6px';
          regenBtn.innerHTML = '<i class="bi bi-arrow-clockwise"></i>';
          regenBtn.title = 'Regenerate';
          regenBtn.onclick = (e) => { e.stopPropagation(); regenerateLast(); };
          d.appendChild(regenBtn);

          const stopBtn = document.createElement('button');
          stopBtn.className = 'btn btn-sm small';
          stopBtn.style.marginLeft = '6px';
          stopBtn.innerHTML = '<i class="bi bi-stop-fill"></i>';
          stopBtn.title = 'Stop';
          stopBtn.onclick = (e) => { e.stopPropagation(); stopAI(); };
          d.appendChild(stopBtn);
        }

        chat.appendChild(d);
        chat.scrollTop = chat.scrollHeight;
        return d;
      }

      function initQuickPills() {
        const QUICKS =
          getLang() === 'ar'
            ? [
                'جواز سفر',
                'بطاقة رقم قومي',
                'رخصة قيادة',
                'شهادة ميلاد',
                'فيش وتشبيه',
                'تلخيص إجراءات',
                'ترجمة وثيقة',
              ]
            : [
                'Passport',
                'National ID',
                'Driving license',
                'Birth certificate',
                'Criminal record',
                'Summarize steps',
                'Translate doc',
              ];
        document.getElementById('quick').innerHTML = QUICKS.map(
          q =>
            `<button type="button" class="btn btn-sm btn-outline-primary" onclick="quickSend('${q}')" data-i18n-ar="${q}" data-i18n-en="${q}">${q}</button>`
        ).join('');
      }

      function renderToolButtons() {
        const tools = getLang() === 'ar'
          ? [
              { key: 'image', icon: 'bi-image', label: 'إنشاء صورة' },
              { key: 'upload', icon: 'bi-upload', label: 'رفع صورة' },
              { key: 'pdf', icon: 'bi-file-earmark-pdf', label: 'تلخيص PDF' },
              { key: 'vision', icon: 'bi-eye', label: 'تحليل صورة' },
            ]
          : [
              { key: 'image', icon: 'bi-image', label: 'Generate image' },
              { key: 'upload', icon: 'bi-upload', label: 'Upload image' },
              { key: 'pdf', icon: 'bi-file-earmark-pdf', label: 'Summarize PDF' },
              { key: 'vision', icon: 'bi-eye', label: 'Analyze image' },
            ];
        document.getElementById('toolRow').innerHTML = tools.map(tool =>
          `<button type="button" class="tool-btn" data-tool="${tool.key}" aria-label="${tool.label}"><i class="bi ${tool.icon}"></i><span data-i18n-ar="${tool.label}" data-i18n-en="${tool.label}">${tool.label}</span></button>`
        ).join('');

        document.querySelectorAll('.tool-btn').forEach(btn => {
          btn.onclick = () => triggerTool(btn.dataset.tool);
        });
      }

      function quickSend(val) {
        document.getElementById('inp').value = val;
        send();
      }

      async function triggerTool(toolKey) {
        const input = document.getElementById('inp');
        const attachInput = document.getElementById('aiAttach');

        if (toolKey === 'upload' || toolKey === 'vision') {
          attachInput.accept = 'image/*,.pdf,.doc,.docx';
          attachInput.click();
          return;
        }

        if (toolKey === 'pdf') {
          attachInput.accept = '.pdf,.doc,.docx';
          attachInput.click();
          return;
        }

        if (toolKey === 'image') {
          const prompt = getLang() === 'ar'
            ? 'اصنع صورة واقعية وقوية لواجهة منصة خدمات حكومية مصرية حديثة، ألوان زرقاء داكنة، تصميم احترافي، شعار DocuMind، واجهة UI sleek.'
            : 'Create a realistic modern hero image for an Egyptian government services platform, dark blue branding, premium UI, clean ChatGPT-like design.';
          try {
            const imageResult = await generateImageFromPrompt(prompt);
            if (imageResult) {
              const html = typeof imageResult === 'string' ? `<img src="${imageResult}" style="max-width:100%;border-radius:16px;border:1px solid rgba(148,163,184,.2);" loading="lazy"  loading="lazy"/ loading="lazy">` : imageResult;
              bubble(html, 'bot', prompt);
            } else {
              bubble(getLang() === 'ar'
                ? 'أنا جاهز لإنشاء الصورة، فقط اضغط على زر “إنشاء صورة” مرة أخرى بعد ضبط مزود الصور في الخادم.'
                : 'Image generation is ready; set the image provider in the backend to enable direct creation.', 'bot', prompt);
            }
          } catch (e) {
            bubble(getLang() === 'ar' ? 'تعذّر إنشاء الصورة الآن. جرّب مرة أخرى أو استخدم رفع صورة/ملف.' : 'Image generation is unavailable right now. Try again or upload a file.', 'bot', prompt);
          }
          return;
        }
      }

      async function generateImageFromPrompt(prompt) {
        try {
          if (window.puter && puter.ai && typeof puter.ai.image === 'function') {
            const res = await puter.ai.image(prompt);
            return typeof res === 'string' ? res : (res && res.url) || res;
          }
          if (window.puter && puter.ai && typeof puter.ai.createImage === 'function') {
            const res = await puter.ai.createImage(prompt);
            return typeof res === 'string' ? res : (res && res.url) || res;
          }
        } catch (e) {
          console.warn('generate image failed', e);
        }
        return null;
      }

      renderHeaderInfo();
      initModelSelector();
      renderToolButtons();
      bubble(
        t('chat.hello'),
        'bot',
        'أهلاً بك! أنا مساعد دوكيومايند الذكي. اسألني عن أي خدمة حكومية، أرفع صورة أو PDF، أو أقم بإنشاء صورة تصميمية.'
      );
      initQuickPills();

      // Modal settings wiring
      const sp = document.getElementById('setProvider'),
        sg = document.getElementById('setGemini'),
        so = document.getElementById('setOpenAI');
      const saName = document.getElementById('setAINameInp'),
        saPersona = document.getElementById('setAIPersonaSelect');

      sp.value = AI_CONFIG.provider || 'auto';
      // Do NOT prefill API keys on the client. Keys must be configured on the server and not stored in the browser.
      try { sg.value = ''; } catch (e) {}
      try { so.value = ''; } catch (e) {}
      saName.value = getAIName();
      saPersona.value = getAIPersona();
      // Inform user inside modal that keys are server-side only
      const aiSettingsNote = document.createElement('div');
      aiSettingsNote.className = 'alert alert-warning small mt-2';
      aiSettingsNote.textContent = 'For security, do not store API keys in the browser. Configure AI keys on the server and use the server proxy.';
      const modalBody = document.querySelector('#aiSettings .modal-body');
      if (modalBody && !modalBody.querySelector('.ai-server-note')) {
        aiSettingsNote.classList.add('ai-server-note');
        modalBody.insertBefore(aiSettingsNote, modalBody.firstChild);
      }

      document.getElementById('saveAI').onclick = () => {
        const gemVal = sg.value.trim();
        const openVal = so.value.trim();
        if (gemVal || openVal) {
          toast('For security, client-side API keys are disabled. Configure AI on the server and use the server proxy (recommended).', 'warning');
        }
        // Do NOT persist client-side provider keys. Server-side proxy will be used instead.
        saveAISettings({
          provider: sp.value,
          geminiKey: '',
          openaiKey: '',
        });
        // Clear input fields to avoid accidental retention
        sg.value = '';
        so.value = '';
        setAIName(saName.value.trim() || 'المساعد الحكومي الذكي');
        setAIPersona(saPersona.value);
        renderHeaderInfo();
        toast('تم حفظ تخصيص المساعد والـ AI ✓', 'success');
      };

      async function send() {
        const inp = document.getElementById('inp'),
          btn = document.getElementById('sendBtn');
        const v = inp.value.trim();
        if (!v) return;
        bubble(sanitizeHTML(v), 'user');
        inp.value = '';
        btn.disabled = true;
        const thinking = bubble('<div class="streaming-content"><span class="typing-cursor">' + t('chat.thinking') + '</span></div>', 'bot');
        conversationHistory.push({ role: 'user', content: v });

        if (window.currentAIController) {
          try { window.currentAIController.abort(); } catch (e) { console.warn('abort previous', e); }
        }
        window.currentAIController = new AbortController();

        try {
          const { text, provider } = await askAI(conversationHistory, null, { signal: window.currentAIController.signal });
          const streamTarget = thinking.querySelector('.streaming-content');
          if (streamTarget) {
            await streamMarkdownInto(streamTarget, text, 14);
          }
          thinking.className = thinking.className.replace('typing-cursor', '');
          const speechBtn = document.createElement('button');
          speechBtn.className = 'speak-btn ms-2';
          speechBtn.innerHTML = '<i class="bi bi-volume-up-fill fs-5"></i>';
          speechBtn.title = 'قراءة صوتية';
          speechBtn.onclick = () => speakText(text);
          const innerBody = thinking.querySelector('.chat-markdown') || thinking.querySelector('.streaming-content');
          if (innerBody) {
            innerBody.appendChild(speechBtn);
          }
          conversationHistory.push({ role: 'assistant', content: text });
          document.getElementById('engineNote').textContent = 'Answered by: ' + provider;
          if (typeof TelegramSync !== 'undefined' && TelegramSync.sendNotification) {
            TelegramSync.sendNotification('🧑 ' + v + '\n\n🤖 ' + text);
          }
          saveCurrentSession(v, text);
        } catch (err) {
          if (err && err.name === 'AbortError') {
            const streamTarget = thinking.querySelector('.streaming-content') || thinking.querySelector('.chat-markdown');
            if (streamTarget) streamTarget.innerHTML = '<span class="text-muted small">Generation stopped.</span>';
          } else {
            const streamTarget = thinking.querySelector('.streaming-content') || thinking.querySelector('.chat-markdown');
            if (streamTarget) streamTarget.innerHTML = '<span class="text-danger">' + t('chat.err') + '</span><br><small class="text-muted">' + sanitizeHTML(err && err.message ? err.message : String(err)).slice(0, 300) + '</small>';
          }
        } finally {
          btn.disabled = false;
          inp.focus();
          chat.scrollTop = chat.scrollHeight;
          window.currentAIController = null;
        }
      }

      function stopAI(){
        if (window.currentAIController) {
          try{ window.currentAIController.abort(); } catch(e){ console.warn('stop error', e); }
          toast(getLang && getLang() === 'ar' ? 'تم إيقاف التوليد' : 'Generation stopped', 'info');
        } else {
          toast(getLang && getLang() === 'ar' ? 'لا يوجد توليد جارٍ' : 'No generation in progress', 'warning');
        }
      }

      async function regenerateLast() {
        // Find last user message
        const rev = [...conversationHistory].slice().reverse();
        const lastUser = rev.find(m => m.role === 'user');
        if (!lastUser) { toast('لا توجد رسالة سابقة لإعادة التوليد', 'warning'); return; }

        // push a new user message entry and ask again
        conversationHistory.push({ role: 'user', content: lastUser.content });

        // Abort previous
        if (window.currentAIController) {
          try { window.currentAIController.abort(); } catch (e) { console.warn('abort', e); }
        }
        window.currentAIController = new AbortController();

        const thinking = bubble('<div class="streaming-content"><span class="typing-cursor">' + t('chat.thinking') + '</span></div>', 'bot');
        try {
          const { text, provider } = await askAI(conversationHistory, null, { signal: window.currentAIController.signal });
          const streamTarget = thinking.querySelector('.streaming-content');
          if (streamTarget) {
            await streamMarkdownInto(streamTarget, text, 14);
          }
          const speechBtn = document.createElement('button');
          speechBtn.className = 'speak-btn ms-2';
          speechBtn.innerHTML = '<i class="bi bi-volume-up-fill fs-5"></i>';
          speechBtn.title = 'قراءة صوتية';
          speechBtn.onclick = () => speakText(text);
          const innerBody = thinking.querySelector('.chat-markdown') || thinking.querySelector('.streaming-content');
          if (innerBody) innerBody.appendChild(speechBtn);
          conversationHistory.push({ role: 'assistant', content: text });
          document.getElementById('engineNote').textContent = 'Answered by: ' + provider;
          saveCurrentSession(lastUser.content, text);
        } catch (err) {
          if (err && err.name === 'AbortError') {
            const streamTarget = thinking.querySelector('.streaming-content') || thinking.querySelector('.chat-markdown');
            if (streamTarget) streamTarget.innerHTML = '<span class="text-muted small">Generation stopped.</span>';
          } else {
            const streamTarget = thinking.querySelector('.streaming-content') || thinking.querySelector('.chat-markdown');
            if (streamTarget) streamTarget.innerHTML = '<span class="text-danger">' + t('chat.err') + '</span><br><small class="text-muted">' + sanitizeHTML(err && err.message ? err.message : String(err)).slice(0, 300) + '</small>';
          }
        } finally {
          window.currentAIController = null;
        }
      }

      async function handleAIUpload(files) {
        if (!files || files.length === 0) return;
        const f = files[0];
        const lower = (f.name || '').toLowerCase();
        const isPdf = lower.endsWith('.pdf') || lower.endsWith('.doc') || lower.endsWith('.docx');
        const isImage = lower.match(/\.(png|jpg|jpeg|webp|gif|bmp)$/i);

        if (isImage || isPdf) {
          const note = getLang() === 'ar'
            ? `تم رفع الملف: ${f.name}`
            : `Uploaded file: ${f.name}`;
          bubble(sanitizeHTML(note), 'user');

          if (isPdf) {
            const summaryPrompt = getLang() === 'ar'
              ? `قم بتلخيص هذا الملف PDF بشكل مختصر ومفيد، وحدد النقاط الرئيسية والأفعال المطلوبة، واذكر الملخص في عربي واضح. الملف: ${f.name}`
              : `Summarize this PDF in a concise and useful way. Highlight the main points, actions required, and next steps. File: ${f.name}`;
            conversationHistory.push({ role: 'user', content: summaryPrompt });
            bubble(getLang() === 'ar' ? 'سأقوم بتلخيص الملف الآن...' : 'I will summarize the document now...', 'bot');
            send();
            return;
          }

          const visionPrompt = getLang() === 'ar'
            ? `حلل هذه الصورة أو المستند المصوّر، واستخرج النص أو النقاط المهمة، ثم أعطني ملخصًا عمليًا واستخدم لغة عربية واضحة. الملف: ${f.name}`
            : `Analyze this image/document, extract the important text or details, and give a concise practical summary in clear English. File: ${f.name}`;
          conversationHistory.push({ role: 'user', content: visionPrompt });
          bubble(getLang() === 'ar' ? 'سأحلل الصورة الآن...' : 'I will analyze the image now...', 'bot');
          send();
          return;
        }

        // For security, we only upload via server proxy. Check apiBase
        const apiBase = typeof DOCUMIND_CONFIG !== 'undefined' ? DOCUMIND_CONFIG.apiBase : '';
        const serverApiKey = typeof DOCUMIND_CONFIG !== 'undefined' ? DOCUMIND_CONFIG.serverApiKey : '';
        if (!apiBase || !serverApiKey) {
          toast(getLang() === 'ar' ? 'رفع الملف غير متاح لأن الخادم غير مهيأ' : 'File upload unavailable — server not configured', 'warning');
          return;
        }
        const form = new FormData();
        form.append('file', f);
        const u = apiBase.replace(/\/$/, '') + '/api/ai/upload';
        toast(getLang() === 'ar' ? 'جارٍ رفع الملف...' : 'Uploading file...', 'info');
        try {
          const res = await fetch(u, { method: 'POST', headers: { 'x-api-key': serverApiKey }, body: form });
          if (!res.ok) {
            toast(getLang() === 'ar' ? 'فشل الرفع' : 'Upload failed', 'danger');
            return;
          }
          const data = await res.json().catch(() => null);
          toast(getLang() === 'ar' ? 'تم رفع الملف بنجاح' : 'Upload complete', 'success');
          if (data && data.fileId) {
            const note = getLang() === 'ar' ? `تم رفع الملف: ${f.name}` : `Attached file uploaded: ${f.name}`;
            bubble(sanitizeHTML(note), 'user');
            conversationHistory.push({ role: 'user', content: `Please analyze the uploaded file: ${data.fileId}` });
            send();
          }
        } catch (e) {
          console.warn('upload error', e);
          toast(getLang() === 'ar' ? 'فشل الرفع' : 'Upload failed: ' + (e.message || ''), 'danger');
        }
      }

      function saveCurrentSession(lastQ, lastA) {
        let sessions = JSON.parse(localStorage.getItem('documind_chat_history') || '[]');
        const idx = sessions.findIndex(s => s.id === currentSessionId);
        const sessionObj = {
          id: currentSessionId,
          title: lastQ.slice(0, 50),
          preview: lastA.slice(0, 80),
          date: new Date().toISOString(),
          pinned: false,
        };
        if (idx >= 0) sessions[idx] = sessionObj;
        else sessions.unshift(sessionObj);
        sessions = sessions.slice(0, 30);
        localStorage.setItem('documind_chat_history', JSON.stringify(sessions));
        renderHistoryList();
      }

      function renderHistoryList() {
        const q = (document.getElementById('historySearch').value || '').toLowerCase();
        const list = document.getElementById('historyList');
        const sessions = JSON.parse(localStorage.getItem('documind_chat_history') || '[]').filter(
          s => !q || (s.title || '').toLowerCase().includes(q)
        );
        if (sessions.length === 0) {
          list.innerHTML =
            '<p class="text-muted small text-center py-3" data-i18n-ar="لا توجد محادثات سابقة." data-i18n-en="لا توجد محادثات سابقة.">لا توجد محادثات سابقة.</p>';
          return;
        }
        list.innerHTML = sessions
          .map(
            s => `
    <div class="chat-history-item ${s.id === currentSessionId ? 'active' : ''} ${s.pinned ? 'pinned' : ''}" onclick="loadSession(${s.id})">
      <div class="d-flex justify-content-between align-items-start">
        <span class="fw-bold text-truncate" style="max-width:150px" data-i18n-ar="${escapeHtml(s.title || 'محادثة جديدة')}" data-i18n-en="${escapeHtml(s.title || 'New chat')}">${escapeHtml(s.title || 'محادثة جديدة')}</span>
        <button class="btn btn-sm p-0 text-muted ms-1" onclick="event.stopPropagation(); pinSession(${s.id})" title="تثبيت">
          <i class="bi bi-pin${s.pinned ? '-fill text-warning' : ''}"></i>
        </button>
      </div>
      <div class="text-muted small text-truncate" data-i18n-ar="${escapeHtml(s.preview || '')}" data-i18n-en="${escapeHtml(s.preview || '')}">${escapeHtml(s.preview || '')}</div>
      <div class="text-muted" style="font-size:.7rem" data-i18n-ar="${new Date(s.date).toLocaleDateString()}" data-i18n-en="${new Date(s.date).toLocaleDateString()}">${new Date(s.date).toLocaleDateString()}</div>
    </div>`
          )
          .join('');
      }

      function loadSession(id) {
        currentSessionId = id;
        conversationHistory = [];
        chat.innerHTML = '';
        bubble(t('chat.hello'), 'bot', 'أهلاً بك!');
        renderHistoryList();
        toast('تم تحميل المحادثة السابقة', 'info');
      }

      function exportCurrentConversation() {
      try {
        const payload = {
          id: currentSessionId || Date.now(),
          title: (conversationHistory.find(m => m.role === 'user') || {}).content || 'documind-chat',
          date: new Date().toISOString(),
          messages: conversationHistory,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `documind-chat-${(payload.id||'session')}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast('تم تحميل المحادثة كملف JSON', 'success');
      } catch (e) {
        console.warn('export error', e);
        toast('فشل تحميل المحادثة', 'danger');
      }
      }

      function pinSession(id) {
        let sessions = JSON.parse(localStorage.getItem('documind_chat_history') || '[]');
        const idx = sessions.findIndex(s => s.id === id);
        if (idx >= 0) sessions[idx].pinned = !sessions[idx].pinned;
        localStorage.setItem('documind_chat_history', JSON.stringify(sessions));
        renderHistoryList();
      }

      function startNewChat() {
        conversationHistory = [];
        currentSessionId = Date.now();
        chat.innerHTML = '';
        bubble(t('chat.hello'), 'bot', 'أهلاً بك!');
        initQuickPills();
      }

      function clearHistory() {
        localStorage.removeItem('documind_chat_history');
        renderHistoryList();
        toast('تم حذف سجل المحادثات', 'info');
      }

      document.addEventListener('DOMContentLoaded', renderHistoryList);
    

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));}