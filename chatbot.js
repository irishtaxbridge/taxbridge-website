/* TaxBridge chat assistant
   - Floating chat button on every page that includes this file.
   - Answers common questions automatically from the FAQ list below.
   - If it can't find a confident answer, it hands the visitor over to WhatsApp
     with their question pre-filled.
   To add or change answers, edit the FAQ array: "keys" are words/phrases to match,
   "a" is the reply (HTML allowed). */
(function () {
    'use strict';

    var WHATSAPP_NUMBER = '353899777898';
    var PHONE_DISPLAY = '+353 89 977 7898';
    var EMAIL = 'info@taxbridge.ie';

    function waLink(text) {
        return 'https://wa.me/' + WHATSAPP_NUMBER + (text ? '?text=' + encodeURIComponent(text) : '');
    }

    var FAQ = [
        {
            id: 'greet',
            keys: ['hi', 'hello', 'hey', 'hiya', 'good morning', 'good afternoon', 'good evening'],
            a: 'Hello! 👋 How can I help you today? You can ask about tax refunds, fees, rent credit, medical expenses, self-assessment, VAT, payroll and more.'
        },
        {
            id: 'thanks',
            keys: ['thank', 'thanks', 'cheers', 'great', 'perfect', 'brilliant'],
            a: 'You\'re welcome! If you have any other questions, just ask. 😊'
        },
        {
            id: 'form12',
            keys: ['form 12', 'form12', 'tax refund', 'refund', 'owed', 'money back', 'claim back', 'paye'],
            a: 'A <strong>Form 12</strong> is the annual tax return for PAYE employees and pensioners in Ireland. Most PAYE workers are owed money from credits they never claimed, like rent, medical bills, working from home and job expenses.<br><br>We check <strong>2023 to 2026</strong>, claim everything you missed and the refund goes straight to your bank. <strong>No refund, no fee.</strong><br><br><a href="form12.html#claim">Start your free refund check →</a>'
        },
        {
            id: 'fee',
            keys: ['fee', 'fees', 'cost', 'price', 'pricing', 'charge', 'how much do you', 'expensive', 'pay you', 'free'],
            a: 'For Form 12 tax refunds there is <strong>nothing to pay up front</strong>. We only charge a fee if we get you a refund, and we tell you the fee before we file anything. <strong>No refund, no fee.</strong><br><br>For other services (self-assessment, VAT, payroll, bookkeeping), fees are agreed up front with no hidden costs. Message us on WhatsApp for a quote.'
        },
        {
            id: 'rent',
            keys: ['rent', 'renting', 'landlord', 'tenant', 'rent tax credit', 'rtb', 'accommodation'],
            a: 'Yes, if you rented your home (or paid rent for your child\'s college accommodation) you can claim the <strong>Rent Tax Credit</strong>:<br>• €750 for 2023<br>• €1,000 each for 2024, 2025 and 2026<br>That\'s up to <strong>€3,750 per person</strong> (couples can claim double). Budget 2027 raises it to €1,150 per person.<br><br>You\'ll need your landlord\'s name and address, their RTB number (if registered) and how much rent you paid each year.'
        },
        {
            id: 'medical',
            keys: ['medical', 'doctor', 'gp', 'dentist', 'dental', 'hospital', 'prescription', 'pharmacy', 'physio', 'consultant', 'health'],
            a: 'You get <strong>20% back</strong> on most medical costs not covered by insurance: GP and consultant visits, prescriptions, physiotherapy, hospital stays and non-routine dental work (crowns, root canals, etc.).'
        },
        {
            id: 'wfh',
            keys: ['work from home', 'worked from home', 'working from home', 'home working', 'wfh', 'remote', 'home office', 'broadband', 'electricity', 'heating'],
            a: 'If you worked from home you can claim <strong>30% of your electricity, heating and broadband</strong> bills for the days you worked at home. Even a couple of days a week adds up over four years.'
        },
        {
            id: 'flat',
            keys: ['flat rate', 'flat-rate', 'job expense', 'uniform', 'nurse', 'teacher', 'retail', 'tradesperson', 'healthcare worker', 'cleaner'],
            a: 'Many jobs have a <strong>flat-rate expense</strong> that reduces your tax every year, with no receipts needed. This includes nurses, teachers, shop staff, healthcare workers, cleaners and tradespeople. We\'ll check if your job qualifies.'
        },
        {
            id: 'tuition',
            keys: ['tuition', 'college', 'university', 'course fees', 'student fees', 'third level'],
            a: 'You can get <strong>20% relief</strong> on qualifying third-level tuition fees, whether you paid for yourself, your child or someone else.'
        },
        {
            id: 'dependent',
            keys: ['dependent relative', 'dependant', 'relative', 'elderly parent', 'widowed parent', 'look after'],
            a: 'If you support a relative who can\'t look after themselves due to age or illness, or a widowed parent or in-law, you can claim the <strong>Dependent Relative Tax Credit</strong> for each relative you support.'
        },
        {
            id: 'years',
            keys: ['which years', 'how far back', 'years back', 'four years', '4 years', '2022', 'deadline', 'too late', 'time limit'],
            a: 'You can only go back <strong>four years</strong>. We check <strong>2023 to 2026</strong> together in one go.<br><br>⚠️ <strong>Last chance for 2022:</strong> claims close on <strong>31 December 2026</strong>. After that, any refund due for 2022 is lost for good. <a href="' + waLink('Hi TaxBridge, I would like to check my 2022 refund before the deadline.') + '" target="_blank" rel="noopener">Message us now</a> if you haven\'t reviewed 2022.'
        },
        {
            id: 'eligible',
            weight: 0.2,
            keys: ['who can', 'eligible', 'qualify', 'can i claim', 'pensioner', 'am i entitled'],
            a: 'PAYE employees and pensioners in Ireland can file a Form 12, including people with less than €5,000 a year of other income (such as a small rental income). If you have more non-PAYE income, you\'d need a Form 11 self-assessment, which we can also do.'
        },
        {
            id: 'how',
            weight: 0.2,
            keys: ['how does it work', 'how do i start', 'process', 'steps', 'get started', 'sign up', 'apply', 'how to claim', 'how do i claim'],
            a: 'It\'s three simple steps:<br><strong>1.</strong> Send us your details using the short form (it opens WhatsApp so you can send it in one tap).<br><strong>2.</strong> We check 2023 to 2026 and find every credit and relief you missed.<br><strong>3.</strong> We file your Form 12 and Revenue pays the refund straight into your bank.<br><br><a href="form12.html#claim">Start your free check →</a>'
        },
        {
            id: 'docs',
            keys: ['document', 'documents', 'paperwork', 'receipts', 'what do i need', 'information needed', 'pps'],
            a: 'No documents are needed to start, the free check takes about a minute. Once we begin your claim we\'ll tell you exactly what we need (for example, rent details or medical receipts) for the credits that apply to you.'
        },
        {
            id: 'howlong',
            keys: ['how long', 'how quickly', 'when will i get', 'timeline', 'reply', 'respond', 'wait'],
            a: 'We reply <strong>within one business day</strong>. Once your Form 12 is filed, Revenue pays the refund directly into your bank account. Timing depends on Revenue, and we\'ll keep you updated.'
        },
        {
            id: 'form11',
            keys: ['form 11', 'form11', 'self assessment', 'self-assessment', 'sole trader', 'freelancer', 'contractor', 'self employed', 'self-employed', 'director'],
            a: 'We prepare annual <strong>Form 11</strong> returns for sole traders, freelancers, contractors, landlords and company directors, with every allowable expense claimed.<br><br><a href="self-assessment.html">More about self-assessment →</a>'
        },
        {
            id: 'rental',
            keys: ['rental income', 'landlord income', 'renting out', 'rent out', 'side income', 'extra income'],
            a: 'Renting out a property or earning extra income outside your job? We declare it correctly to Revenue and claim the expenses you\'re allowed. Under €5,000 of other income can often go on a Form 12; above that you\'ll usually need a Form 11.'
        },
        {
            id: 'vat',
            keys: ['vat', 'vat3', 'vat registration', 'vat return'],
            a: 'We handle <strong>VAT registration, VAT3 returns and rates advice</strong>, including the new 9% categories. Most businesses file a VAT3 every two months.<br><br><a href="vat.html">More about VAT →</a>'
        },
        {
            id: 'payroll',
            keys: ['payroll', 'employees', 'staff', 'rpn', 'payslips for staff', 'minimum wage', 'prsi'],
            a: 'We run <strong>payroll</strong> for Irish employers: Revenue Payroll Notifications (RPNs), monthly returns, PRSI and more. From 1 January 2027 the minimum wage is €14.94 per hour.<br><br><a href="payroll.html">More about payroll →</a>'
        },
        {
            id: 'bookkeeping',
            keys: ['bookkeeping', 'accounts', 'accountant', 'records', 'books'],
            a: 'We offer reliable <strong>monthly bookkeeping</strong> that keeps your records tidy and your business Revenue-ready.<br><br><a href="bookkeeping.html">More about bookkeeping →</a>'
        },
        {
            id: 'startup',
            keys: ['startup', 'start up', 'new business', 'company formation', 'register a company', 'set up a business'],
            a: 'Starting a business? We help with setting up, registering for taxes and getting your finances organised from day one.<br><br><a href="startup.html">More about startup support →</a>'
        },
        {
            id: 'payslip',
            keys: ['payslip', 'pay slip', 'salary check', 'check my pay', 'wrong tax', 'emergency tax', 'overtaxed'],
            a: 'Think you\'re paying too much tax? Try our free <a href="payslip.html">Payslip Review</a> tool. If you\'re on emergency tax or something looks wrong, message us and we\'ll take a look.'
        },
        {
            id: 'budget',
            keys: ['budget 2027', 'budget', 'what changed', 'new tax credits'],
            a: 'Budget 2027 highlights: personal and PAYE credits rise to €2,125, the standard rate band rises to €46,500 (single), and the Rent Tax Credit rises to €1,150 per person.<br><br><a href="blog-budget-2027.html">Read the full Budget 2027 summary →</a>'
        },
        {
            id: 'contact',
            keys: ['contact', 'phone', 'call', 'email', 'talk to', 'speak to', 'human', 'person', 'agent', 'whatsapp', 'number'],
            a: 'You can reach our team here:<br>📱 WhatsApp: <a href="' + waLink('Hi TaxBridge, I have a question.') + '" target="_blank" rel="noopener">' + PHONE_DISPLAY + '</a><br>📞 Phone: <a href="tel:+' + WHATSAPP_NUMBER + '">' + PHONE_DISPLAY + '</a><br>✉️ Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a><br><br>We reply within one business day.'
        },
        {
            id: 'location',
            keys: ['where are you', 'location', 'address', 'office', 'based', 'ireland', 'online', 'remote service'],
            a: 'We\'re proudly based in Ireland and work with clients all over the country. Everything can be done online and over WhatsApp, so there\'s no need to visit an office.'
        },
        {
            id: 'safe',
            keys: ['safe', 'secure', 'privacy', 'data', 'gdpr', 'trust', 'legit', 'scam'],
            a: 'Your information is handled confidentially and only used to prepare your tax return. You can read our <a href="privacy.html">Privacy Policy</a> for full details.'
        }
    ];

    var QUICK = [
        { label: 'Am I owed a refund?', id: 'form12' },
        { label: 'What does it cost?', id: 'fee' },
        { label: 'Rent Tax Credit', id: 'rent' },
        { label: 'How does it work?', id: 'how' },
        { label: 'Other services', id: 'services' },
        { label: 'Talk to a person', id: 'contact' }
    ];

    var SERVICES_REPLY = 'Here\'s what we do:<br>• <a href="form12.html">Tax Refunds (Form 12)</a><br>• <a href="self-assessment.html">Self-Assessment (Form 11)</a><br>• <a href="vat.html">VAT</a><br>• <a href="payroll.html">Payroll</a><br>• <a href="bookkeeping.html">Bookkeeping</a><br>• <a href="startup.html">Startup support</a><br>• <a href="payslip.html">Free Payslip Review</a>';

    // ---------- matching ----------
    function normalise(s) {
        return ' ' + s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9€\s-]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    }

    function findAnswer(text) {
        var q = normalise(text);
        if (/\b(services|what do you do|what do you offer)\b/.test(q)) return { a: SERVICES_REPLY };
        var best = null, bestScore = 0;
        for (var i = 0; i < FAQ.length; i++) {
            var score = 0;
            for (var k = 0; k < FAQ[i].keys.length; k++) {
                var key = FAQ[i].keys[k];
                // whole-word / phrase match; longer phrases score higher
                if (q.indexOf(' ' + key + ' ') !== -1 || (key.length > 4 && q.indexOf(key) !== -1)) {
                    score += key.split(' ').length + (key.length > 6 ? 1 : 0);
                }
            }
            score *= FAQ[i].weight || 1;
            // greetings/thanks only win if the message is short and nothing else matched
            if ((FAQ[i].id === 'greet' || FAQ[i].id === 'thanks') && q.split(' ').length > 6) score = Math.min(score, 0.5);
            if (score > bestScore) { bestScore = score; best = FAQ[i]; }
        }
        return bestScore >= 0.4 ? best : null;
    }

    function byId(id) {
        if (id === 'services') return { a: SERVICES_REPLY };
        for (var i = 0; i < FAQ.length; i++) if (FAQ[i].id === id) return FAQ[i];
        return null;
    }

    // ---------- styles ----------
    var css = '' +
        '.tbc-launch{position:fixed;right:20px;bottom:20px;z-index:9998;width:60px;height:60px;border-radius:50%;border:0;cursor:pointer;background:var(--btn-bg,#0F3B2E);color:var(--btn-fg,#F7F4EE);box-shadow:0 10px 28px -8px rgba(6,22,16,.55);display:flex;align-items:center;justify-content:center;font-size:24px;transition:transform .2s ease,background .2s ease}' +
        '.tbc-launch:hover{transform:translateY(-2px);background:var(--btn-hover,#1A5A44)}' +
        '.tbc-launch:focus-visible{outline:3px solid var(--brass,#A87D36);outline-offset:3px}' +
        '.tbc-badge{position:absolute;top:-2px;right:-2px;width:18px;height:18px;border-radius:50%;background:var(--brass,#A87D36);color:#fff;font:700 11px/18px var(--font-main,sans-serif);text-align:center}' +
        '.tbc-hint{position:fixed;right:90px;bottom:32px;z-index:9998;background:var(--surface,#fff);color:var(--ink,#13201B);border:1px solid var(--line,#E3DCCE);padding:10px 14px;border-radius:12px;font:500 14px/1.3 var(--font-main,sans-serif);box-shadow:var(--shadow);max-width:220px;cursor:pointer}' +
        '.tbc-panel{position:fixed;right:20px;bottom:92px;z-index:9999;width:370px;max-width:calc(100vw - 24px);height:540px;max-height:calc(100vh - 120px);background:var(--surface,#fff);color:var(--body,#4A5550);border:1px solid var(--line,#E3DCCE);border-radius:16px;box-shadow:var(--shadow-lg);display:none;flex-direction:column;overflow:hidden;font-family:var(--font-main,sans-serif)}' +
        '.tbc-panel.open{display:flex;animation:tbcIn .22s ease}' +
        '@keyframes tbcIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
        '.tbc-head{background:var(--band,#0F3B2E);color:var(--band-ink,#F4EFE5);padding:14px 16px;display:flex;align-items:center;gap:12px}' +
        '.tbc-avatar{width:38px;height:38px;border-radius:50%;background:var(--band-accent,#D4B171);color:var(--band,#0F3B2E);display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}' +
        '.tbc-title{font-weight:700;font-size:15px;line-height:1.2}' +
        '.tbc-sub{font-size:12px;color:var(--band-body,rgba(244,239,229,.74))}' +
        '.tbc-sub:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#3ccf7d;margin-right:6px;vertical-align:1px}' +
        '.tbc-close{margin-left:auto;background:none;border:0;color:inherit;font-size:20px;cursor:pointer;padding:4px 6px;opacity:.8}' +
        '.tbc-close:hover{opacity:1}' +
        '.tbc-body{flex:1;overflow-y:auto;padding:16px 14px;background:var(--bg,#F7F4EE);display:flex;flex-direction:column;gap:10px}' +
        '.tbc-msg{max-width:86%;padding:10px 13px;border-radius:14px;font-size:14px;line-height:1.5;word-wrap:break-word}' +
        '.tbc-bot{align-self:flex-start;background:var(--surface,#fff);color:var(--ink,#13201B);border:1px solid var(--line,#E3DCCE);border-bottom-left-radius:4px}' +
        '.tbc-user{align-self:flex-end;background:var(--btn-bg,#0F3B2E);color:var(--btn-fg,#F7F4EE);border-bottom-right-radius:4px}' +
        '.tbc-bot a{color:var(--accent,#8A6427);font-weight:600}' +
        '.tbc-wa{display:inline-flex;align-items:center;gap:8px;margin-top:8px;background:#25D366;color:#fff !important;text-decoration:none;padding:8px 14px;border-radius:999px;font-weight:600}' +
        '.tbc-wa:hover{background:#1ebe5a}' +
        '.tbc-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}' +
        '.tbc-chip{background:transparent;border:1px solid var(--brass,#A87D36);color:var(--accent,#8A6427);border-radius:999px;padding:6px 11px;font:600 12.5px var(--font-main,sans-serif);cursor:pointer}' +
        '.tbc-chip:hover{background:var(--accent-soft,rgba(168,125,54,.12))}' +
        '.tbc-typing{align-self:flex-start;background:var(--surface,#fff);border:1px solid var(--line,#E3DCCE);border-radius:14px;padding:12px 14px;display:flex;gap:4px}' +
        '.tbc-typing span{width:6px;height:6px;border-radius:50%;background:var(--muted,#7A847E);animation:tbcDot 1s infinite}' +
        '.tbc-typing span:nth-child(2){animation-delay:.15s}.tbc-typing span:nth-child(3){animation-delay:.3s}' +
        '@keyframes tbcDot{0%,60%,100%{opacity:.3}30%{opacity:1}}' +
        '.tbc-form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line,#E3DCCE);background:var(--surface,#fff)}' +
        '.tbc-input{flex:1;border:1px solid var(--line-strong,#CEC4B0);border-radius:999px;padding:10px 14px;font:14px var(--font-main,sans-serif);background:var(--bg,#F7F4EE);color:var(--ink,#13201B);outline:none;min-width:0}' +
        '.tbc-input:focus{border-color:var(--brass,#A87D36)}' +
        '.tbc-send{width:42px;height:42px;border-radius:50%;border:0;background:var(--btn-bg,#0F3B2E);color:var(--btn-fg,#F7F4EE);cursor:pointer;font-size:16px;flex:none}' +
        '.tbc-send:hover{background:var(--btn-hover,#1A5A44)}' +
        '.tbc-foot{font-size:11px;text-align:center;color:var(--muted,#7A847E);padding:0 10px 8px;background:var(--surface,#fff)}' +
        '@media (max-width:480px){.tbc-panel{right:0;left:0;bottom:0;width:100%;max-width:100%;height:100%;max-height:100%;border-radius:0;border:0}.tbc-hint{display:none}.tbc-launch{right:16px;bottom:16px}}';

    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    }

    function escapeHtml(s) {
        return s.replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function init() {
        if (document.querySelector('.tbc-launch')) return;

        var style = el('style');
        style.textContent = css;
        document.head.appendChild(style);

        var launch = el('button', 'tbc-launch', '<i class="fa-solid fa-comments" aria-hidden="true"></i><span class="tbc-badge">1</span>');
        launch.type = 'button';
        launch.setAttribute('aria-label', 'Open chat with TaxBridge');

        var panel = el('div', 'tbc-panel');
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', 'TaxBridge chat');
        panel.innerHTML =
            '<div class="tbc-head">' +
            '<div class="tbc-avatar"><i class="fa-solid fa-user-tie" aria-hidden="true"></i></div>' +
            '<div><div class="tbc-title">TaxBridge Assistant</div><div class="tbc-sub">Online &middot; replies instantly</div></div>' +
            '<button class="tbc-close" type="button" aria-label="Close chat"><i class="fa-solid fa-xmark"></i></button>' +
            '</div>' +
            '<div class="tbc-body" aria-live="polite"></div>' +
            '<form class="tbc-form" autocomplete="off">' +
            '<input class="tbc-input" type="text" placeholder="Type your question..." aria-label="Type your question" maxlength="400">' +
            '<button class="tbc-send" type="submit" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>' +
            '</form>' +
            '<div class="tbc-foot">Automated answers. For personal advice, chat with us on WhatsApp.</div>';

        document.body.appendChild(launch);
        document.body.appendChild(panel);

        var body = panel.querySelector('.tbc-body');
        var form = panel.querySelector('.tbc-form');
        var input = panel.querySelector('.tbc-input');
        var started = false;
        var misses = 0;

        // Small hint bubble after a few seconds (once per session)
        var hint = null;
        try {
            if (!sessionStorage.getItem('tbcHintShown')) {
                setTimeout(function () {
                    if (panel.classList.contains('open')) return;
                    hint = el('div', 'tbc-hint', '👋 Got a tax question? Ask me!');
                    hint.addEventListener('click', open);
                    document.body.appendChild(hint);
                    sessionStorage.setItem('tbcHintShown', '1');
                    setTimeout(function () { if (hint) { hint.remove(); hint = null; } }, 9000);
                }, 6000);
            }
        } catch (e) { /* storage blocked: skip hint */ }

        function scroll() { body.scrollTop = body.scrollHeight; }

        function addMsg(html, who) {
            var m = el('div', 'tbc-msg ' + (who === 'user' ? 'tbc-user' : 'tbc-bot'), html);
            body.appendChild(m);
            scroll();
            return m;
        }

        function addChips(list) {
            var wrap = el('div', 'tbc-chips');
            list.forEach(function (c) {
                var b = el('button', 'tbc-chip', c.label);
                b.type = 'button';
                b.addEventListener('click', function () {
                    wrap.remove();
                    ask(c.label, c.id);
                });
                wrap.appendChild(b);
            });
            body.appendChild(wrap);
            scroll();
        }

        function botReply(html, after) {
            var t = el('div', 'tbc-typing', '<span></span><span></span><span></span>');
            body.appendChild(t);
            scroll();
            setTimeout(function () {
                t.remove();
                addMsg(html, 'bot');
                if (after) after();
            }, 550 + Math.min(html.length, 600));
        }

        function whatsappHandoff(question) {
            var text = 'Hi TaxBridge, I have a question from your website:\n\n' + question;
            return 'I\'m not sure about that one, but our tax team can help you directly. 🙂<br>' +
                '<a class="tbc-wa" href="' + waLink(text) + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Ask us on WhatsApp</a>' +
                '<br><small>Your question will be pre-filled. We reply within one business day.</small>';
        }

        function ask(text, forcedId) {
            addMsg(escapeHtml(text), 'user');
            if (forcedId === '_menu') {
                botReply('Sure, here are some common questions. Or just type your own below.', function () { addChips(QUICK); });
                return;
            }
            var hit = forcedId ? byId(forcedId) : findAnswer(text);
            if (hit) {
                misses = 0;
                botReply(hit.a, function () {
                    if (hit.id !== 'greet' && hit.id !== 'thanks') {
                        addChips([{ label: 'Something else', id: '_menu' }, { label: 'Talk to a person', id: 'contact' }]
                            .filter(function (c) { return c.id !== hit.id; }));
                    } else if (hit.id === 'greet') {
                        addChips(QUICK);
                    }
                });
            } else {
                misses++;
                botReply(whatsappHandoff(text), function () {
                    if (misses < 2) addChips([{ label: 'Show common questions', id: '_menu' }]);
                });
            }
        }

        function open() {
            if (hint) { hint.remove(); hint = null; }
            panel.classList.add('open');
            var badge = launch.querySelector('.tbc-badge');
            if (badge) badge.remove();
            launch.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
            launch.setAttribute('aria-label', 'Close chat');
            if (!started) {
                started = true;
                botReply('Hi there! 👋 I\'m the TaxBridge assistant. I can answer common questions about tax refunds, fees and our services.<br><br>What would you like to know?', function () { addChips(QUICK); });
            }
            setTimeout(function () { input.focus(); }, 250);
        }

        function close() {
            panel.classList.remove('open');
            launch.innerHTML = '<i class="fa-solid fa-comments" aria-hidden="true"></i>';
            launch.setAttribute('aria-label', 'Open chat with TaxBridge');
        }

        launch.addEventListener('click', function () {
            panel.classList.contains('open') ? close() : open();
        });
        panel.querySelector('.tbc-close').addEventListener('click', close);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && panel.classList.contains('open')) close();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var text = input.value.trim();
            if (!text) return;
            input.value = '';
            ask(text);
        });

        // Clicking an in-page link inside the chat (e.g. form12.html#claim on the same page) closes it on mobile
        body.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a');
            if (a && window.innerWidth <= 480 && !a.target) close();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
