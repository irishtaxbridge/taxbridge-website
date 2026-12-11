/* TaxBridge: thank-you pop-up after a Tally form is submitted.
   Tally's embedded form sends a "Tally.FormSubmitted" message to this page when the
   visitor presses Submit. We read their name from the answers and show a pop-up.
   Nothing is stored or sent anywhere by this script. */
(function () {
    var shown = false;

    function answerText(field) {
        var v = field && field.answer ? field.answer.value : null;
        if (Array.isArray(v)) v = v.join(' ');
        return typeof v === 'string' ? v.trim() : '';
    }

    // Find the visitor's first name in the submitted answers
    function findName(fields) {
        if (!Array.isArray(fields)) return '';
        var title = function (f) { return String(f.title || f.label || ''); };
        var tests = [
            function (f) { return /first\s*name/i.test(title(f)); },
            function (f) { return /name/i.test(title(f)) && !/last|sur|family|company|business|account|holder|employer|landlord/i.test(title(f)); }
        ];
        for (var t = 0; t < tests.length; t++) {
            for (var i = 0; i < fields.length; i++) {
                if (tests[t](fields[i])) {
                    var a = answerText(fields[i]);
                    if (a) {
                        var first = a.split(/\s+/)[0];
                        return first.charAt(0).toUpperCase() + first.slice(1);
                    }
                }
            }
        }
        return '';
    }

    function showThanks(name) {
        if (shown) return;
        shown = true;

        var overlay = document.createElement('div');
        overlay.className = 'tb-thanks';
        overlay.innerHTML =
            '<div class="tb-thanks__card" role="dialog" aria-modal="true" aria-labelledby="tbThanksTitle">' +
                '<button type="button" class="tb-thanks__close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>' +
                '<div class="tb-thanks__icon" aria-hidden="true"><i class="fa-solid fa-check"></i></div>' +
                '<p class="tb-thanks__eyebrow">Form received</p>' +
                '<h2 id="tbThanksTitle" class="tb-thanks__title"></h2>' +
                '<p class="tb-thanks__lead">Thank you for choosing TaxBridge and for taking the time to fill in our form. ' +
                    'We&rsquo;re glad you reached out.</p>' +
                '<div class="tb-thanks__next">' +
                    '<p class="tb-thanks__next-title">What happens next</p>' +
                    '<ul>' +
                        '<li><i class="fa-solid fa-magnifying-glass"></i><span>Our team reviews your details</span></li>' +
                        '<li><i class="fa-brands fa-whatsapp"></i><span>We will contact you via WhatsApp or email shortly</span></li>' +
                        '<li><i class="fa-solid fa-euro-sign"></i><span>We find every refund you&rsquo;re owed. No refund, no fee</span></li>' +
                    '</ul>' +
                '</div>' +
                '<p class="tb-thanks__regards">Warm regards,</p>' +
                '<p class="tb-thanks__sign">Tax Bridge</p>' +
                '<div class="tb-thanks__actions">' +
                    '<a href="index.html" class="btn btn-primary"><i class="fa-solid fa-house"></i> Back to home page</a>' +
                    '<a href="form12.html" class="btn tb-thanks__ghost">Read our tax guides</a>' +
                '</div>' +
            '</div>';

        // textContent keeps the visitor's typed name safe (no HTML is run)
        overlay.querySelector('.tb-thanks__title').textContent = name ? 'Hi ' + name + ',' : 'Hi there,';

        function close() {
            overlay.classList.remove('is-open');
            document.removeEventListener('keydown', onKey);
            setTimeout(function () { overlay.remove(); }, 250);
        }
        function onKey(e) { if (e.key === 'Escape') close(); }

        overlay.querySelector('.tb-thanks__close').addEventListener('click', close);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        document.addEventListener('keydown', onKey);

        document.body.appendChild(overlay);
        requestAnimationFrame(function () { overlay.classList.add('is-open'); });
        overlay.querySelector('.btn-primary').focus({ preventScroll: true });
    }

    window.addEventListener('message', function (e) {
        if (e.origin !== 'https://tally.so') return;      // only trust messages from Tally
        var data = e.data;
        if (typeof data === 'string') {
            if (data.indexOf('Tally.FormSubmitted') === -1) return;
            try { data = JSON.parse(data); } catch (err) { return; }
        }
        if (!data || data.event !== 'Tally.FormSubmitted') return;
        var payload = data.payload || {};
        showThanks(findName(payload.fields));
    });
})();
