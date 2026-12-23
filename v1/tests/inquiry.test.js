const test = require('node:test');
const assert = require('node:assert');
const { validate, buildMessage, buildUrl } = require('../js/inquiry.js');

const full = {
  name: 'Asha', phone: '98765 43210', project: 'Lake View', location: 'Bopal',
  purpose: 'New home', size: '3 BHK', area: '1450', budget: '₹10–20 lakh', start: 'Within 3 months',
  styles: ['Warm & wooden', 'Minimal'], rooms: ['Kitchen'],
  references: 'https://a.com/?x=1&y=2', notes: 'Pooja room\n+ study',
};

test('message carries every filled field', () => {
  const m = buildMessage(full);
  for (const v of ['Asha', '98765 43210', 'Lake View', 'Bopal', 'New home', '3 BHK', '1450 sq ft',
    '₹10–20 lakh', 'Within 3 months', 'Warm & wooden, Minimal', 'Kitchen', full.references, full.notes]) {
    assert.ok(m.includes(v), v);
  }
});

test('empty fields are left out', () => {
  const m = buildMessage({ name: 'Asha', phone: '9876543210', purpose: 'Office', size: 'Office', budget: 'Not sure yet', styles: [], notes: '  ' });
  assert.ok(!/Styles|Rooms|Notes|References|Project name|undefined/.test(m));
});

test('special characters survive the link', () => {
  const url = new URL(buildUrl(full));
  assert.equal(url.origin + url.pathname, 'https://wa.me/916351087937');
  assert.equal(url.searchParams.get('text'), buildMessage(full));
});

test('phone numbers', () => {
  const ok = (phone) => !validate({ ...full, phone }).phone;
  for (const p of ['9876543210', '+91 98765-43210', '09876543210', '+44 7700 900123']) assert.ok(ok(p), p);
  for (const p of ['', '12345', 'call me', '1234567890']) assert.ok(!ok(p), p);
});

test('required choices are reported', () => {
  assert.deepEqual(Object.keys(validate({ name: ' ', phone: '' })), ['name', 'phone', 'purpose', 'size', 'budget']);
  assert.deepEqual(validate(full), {});
});
