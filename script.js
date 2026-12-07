document.addEventListener('DOMContentLoaded', () => {

    // Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                // Adjust scroll position to account for fixed header
                const headerOffset = 100;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Mobile Menu Toggle
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navList = document.querySelector('.nav-list');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            navList.classList.toggle('active');
        });
    }

    // Close menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (navList.classList.contains('active')) {
                navList.classList.remove('active');
            }
        });
    });

});

// ===== Google Sheet form submission (Form 12 refund check) =====
// Any <form data-sheet> is saved to the TaxBridge Google Sheet and emailed to the team
// via the Google Apps Script in google-apps-script/Form12ToSheet.gs.
(function () {
    // Paste the Apps Script "Web app" URL (ends in /exec) here.
    var SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbw2X5N6im_bEmPeBAS4rOdmRkJC0Sv5LxcNCAPsfZQpJkTFa78o5bsaU4rjao59m8Rl/exec';
    var WHATSAPP_NUMBER = '353899777898';

    function field(form, name) {
        var el = form.elements[name];
        return el ? (el.value || '').trim() : '';
    }

    function showMessage(form, text, type) {
        var msg = form.querySelector('.form-message');
        if (!msg) return;
        msg.textContent = text;
        msg.className = 'form-message ' + type;
    }

    // Thank-you popup shown after a successful submission.
    var thankYouDialog = null;
    var lastFocus = null;
    function closeThankYou() {
        if (!thankYouDialog) return;
        thankYouDialog.classList.remove('is-open');
        document.documentElement.classList.remove('modal-open');
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function showThankYou(firstName) {
        if (!thankYouDialog) {
            thankYouDialog = document.createElement('div');
            thankYouDialog.className = 'thanks-popup';
            thankYouDialog.innerHTML =
                '<div class="thanks-popup-box" role="dialog" aria-modal="true" aria-labelledby="thanksTitle" aria-describedby="thanksText">' +
                    '<div class="thanks-popup-icon" aria-hidden="true"><i class="fa-solid fa-check"></i></div>' +
                    '<h3 id="thanksTitle"></h3>' +
                    '<p id="thanksText">We’ve received your details and will contact you shortly by WhatsApp or email.</p>' +
                    '<button type="button" class="btn btn-primary thanks-popup-ok">OK</button>' +
                '</div>';
            document.body.appendChild(thankYouDialog);
            thankYouDialog.querySelector('.thanks-popup-ok').addEventListener('click', closeThankYou);
            thankYouDialog.addEventListener('click', function (e) { if (e.target === thankYouDialog) closeThankYou(); });
            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && thankYouDialog.classList.contains('is-open')) closeThankYou();
            });
        }
        thankYouDialog.querySelector('h3').textContent = firstName ? 'Thank you, ' + firstName + '!' : 'Thank you!';
        lastFocus = document.activeElement;
        thankYouDialog.classList.add('is-open');
        document.documentElement.classList.add('modal-open');
        thankYouDialog.querySelector('.thanks-popup-ok').focus();
    }

    // Clear the "choose a year" warning as soon as a year is ticked.
    document.addEventListener('change', function (e) {
        var group = e.target.closest && e.target.closest('form[data-sheet] fieldset.has-error');
        if (!group || !group.querySelector('input:checked')) return;
        group.classList.remove('has-error');
        showMessage(group.form || group.closest('form'), '', '');
    });

    document.addEventListener('submit', function (e) {
        var form = e.target;
        if (!form.hasAttribute || !form.hasAttribute('data-sheet')) return;
        e.preventDefault();

        var groups = form.querySelectorAll('fieldset[data-wa-required]');
        for (var g = 0; g < groups.length; g++) {
            if (!groups[g].querySelector('input:checked')) {
                showMessage(form, groups[g].getAttribute('data-wa-required'), 'error');
                groups[g].classList.add('has-error');
                groups[g].scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }
        }

        var name = [field(form, 'Name_First'), field(form, 'Name_Last')].filter(Boolean).join(' ');
        var years = Array.prototype.map.call(form.querySelectorAll('input[name="Years"]:checked'), function (i) { return i.value; }).join(', ');
        var data = new URLSearchParams();
        data.append('name', name);
        data.append('firstName', field(form, 'Name_First'));
        data.append('phone', field(form, 'PhoneNumber_countrycode'));
        data.append('email', field(form, 'Email'));
        data.append('years', years);
        data.append('info', field(form, 'MultiLine'));
        data.append('page', document.title + ' (' + location.pathname + ')');
        data.append('website', field(form, 'website'));

        var btn = form.querySelector('button[type="submit"]');
        var btnHtml = btn ? btn.innerHTML : '';
        function done() { if (btn) { btn.disabled = false; btn.innerHTML = btnHtml; } }
        function fail() {
            done();
            var msg = form.querySelector('.form-message');
            if (!msg) return;
            msg.className = 'form-message error';
            msg.textContent = 'Sorry, we couldn’t send your details. Please try again or ';
            var a = document.createElement('a');
            a.href = 'https://wa.me/' + WHATSAPP_NUMBER;
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = 'message us on WhatsApp';
            msg.appendChild(a);
            msg.appendChild(document.createTextNode('.'));
        }

        if (!SHEET_ENDPOINT) { fail(); return; }
        if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
        showMessage(form, '', '');

        // no-cors: Google Apps Script doesn't return CORS headers; a network error still rejects.
        fetch(SHEET_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data })
            .then(function () {
                done();
                var firstName = field(form, 'Name_First');
                form.reset();
                showThankYou(firstName);
            })
            .catch(fail);
    });
})();

// ===== WhatsApp form submission =====
// Any <form data-whatsapp="..."> is sent as a pre-filled WhatsApp message instead of posting to a server.
(function () {
    var WHATSAPP_NUMBER = '353899777898';

    function val(form, name) {
        var el = form.elements[name];
        if (!el || el.type === 'hidden') return '';
        if (el.tagName === 'SELECT') {
            return el.value ? el.options[el.selectedIndex].text.trim() : '';
        }
        return (el.value || '').trim();
    }

    document.addEventListener('submit', function (e) {
        var form = e.target;
        if (!form.hasAttribute || !form.hasAttribute('data-whatsapp')) return;
        e.preventDefault();

        var msgEl = form.querySelector('.form-message');

        // Checkbox groups that need at least one ticked (e.g. Form 12 years)
        var groups = form.querySelectorAll('fieldset[data-wa-required]');
        for (var g = 0; g < groups.length; g++) {
            if (!groups[g].querySelector('input:checked')) {
                if (msgEl) {
                    msgEl.innerText = groups[g].getAttribute('data-wa-required');
                    msgEl.className = 'form-message error';
                }
                return;
            }
        }

        var name = [val(form, 'Name_First'), val(form, 'Name_Middle'), val(form, 'Name_Last')].filter(Boolean).join(' ');
        var lines = ['*' + (form.getAttribute('data-whatsapp') || 'New enquiry from TaxBridge website') + '*', ''];
        if (name) lines.push('*Name:* ' + name);
        if (val(form, 'Email')) lines.push('*Email:* ' + val(form, 'Email'));
        if (val(form, 'PhoneNumber_countrycode')) lines.push('*Phone:* ' + val(form, 'PhoneNumber_countrycode'));
        if (val(form, 'Dropdown')) lines.push('*Service:* ' + val(form, 'Dropdown'));
        // Extra labelled fields (selects, inputs, checkbox groups) marked with data-wa-label
        form.querySelectorAll('[data-wa-label]').forEach(function (el) {
            var v;
            if (el.tagName === 'FIELDSET') {
                v = Array.prototype.map.call(el.querySelectorAll('input:checked'), function (i) { return i.value; }).join(', ');
            } else if (el.tagName === 'SELECT') {
                v = el.value ? el.options[el.selectedIndex].text.trim() : '';
            } else {
                v = (el.value || '').trim();
            }
            if (v) lines.push('*' + el.getAttribute('data-wa-label') + ':* ' + v);
        });
        if (val(form, 'MultiLine')) lines.push('*Message:* ' + val(form, 'MultiLine'));
        if (document.title) lines.push('', '_Sent from: ' + document.title + '_');

        var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
        var win = window.open(url, '_blank');
        if (!win) window.location.href = url;

        var msg = form.querySelector('.form-message');
        if (msg) {
            msg.innerText = 'Thank you! WhatsApp has opened with your details. Please press Send to complete your request.';
            msg.className = 'form-message success';
            setTimeout(function () { msg.innerText = ''; }, 8000);
        }
        var askMsg = form.querySelector('.ask-message');
        if (askMsg) {
            askMsg.textContent = 'Thanks! WhatsApp has opened with your question. Please press Send and our team will reply within 1 business day.';
            askMsg.style.display = 'block';
        }
        form.reset();
    });
})();
