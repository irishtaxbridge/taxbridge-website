/**
 * TaxBridge – Form 12 refund check → Google Sheet + email alert + client thank-you email
 *
 * Setup (one time):
 *  1. Create a Google Sheet (e.g. "TaxBridge Form 12 Leads").
 *  2. In the sheet: Extensions > Apps Script. Delete any code there and paste this whole file. Save.
 *  3. Click Deploy > New deployment > type "Web app".
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     Click Deploy, allow the permissions, and copy the Web app URL (ends in /exec).
 *  4. Put that URL in script.js (SHEET_ENDPOINT) on the website.
 *
 * If you edit this code later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
 * (That keeps the same URL.)
 *
 * Client emails are sent from info@taxbridge.ie when that address is set up in Gmail under
 * Settings > Accounts and Import > "Send mail as". Otherwise they come from this Gmail account
 * with the name "Tax Bridge", and replies still go to info@taxbridge.ie.
 */

var NOTIFY_EMAIL = 'irishtaxbridge@gmail.com';
var CLIENT_FROM = 'info@taxbridge.ie';
var CLIENT_FROM_NAME = 'Tax Bridge';
var SHEET_NAME = 'Form 12';
var HEADERS = ['Submitted', 'Name', 'Phone', 'Email', 'Which tax year(s) would you like us to review?', 'Additional information', 'Page', 'Status', 'Client email'];

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Spam trap: real visitors never fill this hidden field.
  if (p.website) return reply_({ ok: true });

  var name = clean_(p.name, 200);
  var phone = clean_(p.phone, 40);
  if (!name || !phone) return reply_({ ok: false, error: 'missing' });

  var firstName = clean_(p.firstName, 100) || name.split(' ')[0];
  var email = clean_(p.email, 200);
  var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  var years = clean_(p.years, 100);
  var info = clean_(p.info, 5000);
  var page = clean_(p.page, 300);

  // 1. Thank-you email to the client.
  var clientEmailStatus = 'No email given';
  if (validEmail) {
    try {
      sendClientEmail_(email, firstName);
      clientEmailStatus = 'Sent';
    } catch (err) {
      clientEmailStatus = 'Failed: ' + String(err).slice(0, 150);
      console.error('Client email failed', err);
    }
  }

  // 2. Save to the sheet.
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = getSheet_();
    sheet.appendRow([new Date(), safe_(name), safe_(phone), safe_(email), safe_(years), safe_(info), safe_(page), 'New', clientEmailStatus]);
  } finally {
    lock.releaseLock();
  }

  // 3. Alert email to the TaxBridge team.
  var body = [
    'New Form 12 refund check from the TaxBridge website',
    '',
    'Name:   ' + name,
    'Phone:  ' + phone,
    'Email:  ' + (email || '-'),
    'Years:  ' + (years || '-'),
    '',
    'Additional information:',
    info || '-',
    '',
    'Page: ' + (page || '-'),
    'Thank-you email to client: ' + clientEmailStatus,
    '',
    'Open the sheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  ].join('\n');

  var mail = {
    to: NOTIFY_EMAIL,
    subject: 'New Form 12 refund check: ' + name,
    body: body,
    name: 'TaxBridge Website'
  };
  if (validEmail) mail.replyTo = email;
  MailApp.sendEmail(mail);

  return reply_({ ok: true });
}

function sendClientEmail_(to, firstName) {
  // Kept calm on purpose: no "!" or "Thank you for choosing us" in the subject, which spam filters dislike.
  var subject = 'Welcome to Tax Bridge - what happens next with your tax refund';
  var greetingName = firstName || 'there';

  var text = [
    'Hi ' + greetingName + ',',
    '',
    'Welcome to Tax Bridge.',
    '',
    'Thank you for choosing us to assist with your tax refund. We\'re here to make the process simple, smooth and hassle-free.',
    '',
    'WHAT HAPPENS NEXT',
    '',
    'Step 1: We\'ll send you a secure online form via WhatsApp or email to collect the details and documents needed to assess your eligibility and prepare your tax return.',
    '',
    'Step 2: Our team will carefully review your information and prepare your tax return.',
    '',
    'Step 3: We\'ll submit your claim to Revenue and keep you updated on its progress.',
    '',
    'YOUR DATA, YOUR PRIVACY',
    '',
    'Your personal information and documents will be treated confidentially and handled securely. They will only be used for processing your tax return and related services.',
    '',
    'NEED HELP? We\'re just a message away.',
    'WhatsApp: +353 89 977 7898',
    'Email: info@taxbridge.ie',
    'Website: www.taxbridge.ie',
    '',
    'Thank you for trusting Tax Bridge.',
    '',
    'Team Tax Bridge',
    'Your Trusted Tax Refund Partner in Ireland',
    '',
    '--',
    'You are receiving this email because you requested a Form 12 refund check on www.taxbridge.ie. If this wasn\'t you, just reply and let us know.'
  ].join('\n');

  var green = '#13402F';
  var muted = '#5b6660';
  var step = function (n, txt) {
    return '<tr>' +
      '<td valign="top" style="padding:0 12px 12px 0;width:28px;">' +
        '<div style="width:26px;height:26px;line-height:26px;border-radius:13px;background:' + green + ';color:#ffffff;font-weight:bold;font-size:13px;text-align:center;">' + n + '</div>' +
      '</td>' +
      '<td valign="top" style="padding:3px 0 12px 0;">' + txt + '</td>' +
    '</tr>';
  };

  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#1f2a25;max-width:600px;">' +
      '<p>Hi ' + esc_(greetingName) + ',</p>' +
      '<p><strong>Welcome to Tax Bridge.</strong></p>' +
      '<p>Thank you for choosing us to assist with your tax refund. We\'re here to make the process simple, smooth and hassle-free.</p>' +

      '<p style="margin:24px 0 10px;font-size:16px;color:' + green + ';"><strong>What happens next?</strong></p>' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">' +
        step(1, 'We\'ll send you a <strong>secure online form via WhatsApp or email</strong> to collect the details and documents needed to assess your eligibility and prepare your tax return.') +
        step(2, 'Our team will carefully review your information and prepare your tax return.') +
        step(3, 'We\'ll submit your claim to Revenue and keep you updated on its progress.') +
      '</table>' +

      '<p style="margin:18px 0 6px;font-size:16px;color:' + green + ';"><strong>Your data, your privacy</strong></p>' +
      '<p style="margin:0 0 18px;">Your personal information and documents will be treated confidentially and handled securely. They will only be used for processing your tax return and related services.</p>' +

      '<p style="margin:0 0 6px;font-size:16px;color:' + green + ';"><strong>Need help? We\'re just a message away.</strong></p>' +
      '<p style="margin:0 0 18px;">' +
        'WhatsApp: <a href="https://wa.me/353899777898" style="color:' + green + ';">+353 89 977 7898</a><br>' +
        'Email: <a href="mailto:info@taxbridge.ie" style="color:' + green + ';">info@taxbridge.ie</a><br>' +
        'Website: <a href="https://www.taxbridge.ie" style="color:' + green + ';">www.taxbridge.ie</a>' +
      '</p>' +

      '<p>Thank you for trusting Tax Bridge.</p>' +
      '<p style="margin:24px 0 0;">' +
        '<strong>Team Tax Bridge</strong><br>' +
        '<span style="color:' + muted + ';">Your Trusted Tax Refund Partner in Ireland</span>' +
      '</p>' +

      '<p style="margin:28px 0 0;padding-top:12px;border-top:1px solid #e3e7e5;font-size:12px;color:' + muted + ';">' +
        'You are receiving this email because you requested a Form 12 refund check on www.taxbridge.ie. ' +
        'If this wasn\'t you, just reply and let us know.' +
      '</p>' +
    '</div>';

  var options = { htmlBody: html, name: CLIENT_FROM_NAME, replyTo: CLIENT_FROM };
  // Send from info@taxbridge.ie if it is set up in Gmail as a "Send mail as" address.
  if (GmailApp.getAliases().indexOf(CLIENT_FROM) !== -1) options.from = CLIENT_FROM;
  GmailApp.sendEmail(to, subject, text, options);
}

// Visiting the URL in a browser just confirms it is running.
function doGet() {
  return reply_({ ok: true, service: 'TaxBridge Form 12' });
}

// Run this once from the Apps Script editor (select "testClientEmail" > Run)
// to send yourself a sample of the client email.
function testClientEmail() {
  sendClientEmail_(NOTIFY_EMAIL, 'Test');
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  } else {
    // Keep the header row up to date if the sheet was created by an older version.
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return sheet;
}

function clean_(v, max) {
  return String(v || '').trim().slice(0, max);
}

function esc_(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Stop values like "=..." or "+353..." being treated as spreadsheet formulas.
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
