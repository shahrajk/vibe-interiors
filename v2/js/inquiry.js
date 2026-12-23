(function (root) {
  const WHATSAPP_NUMBER = '916351087937';

  const text = (value) => (Array.isArray(value) ? value.join(', ') : String(value || '')).trim();

  // Indian mobiles start 6-9; any other country must be typed with a leading "+".
  function isPhone(value) {
    const compact = text(value).replace(/[\s().-]/g, '');
    return /^(?:\+?91|0)?[6-9]\d{9}$/.test(compact) || /^\+(?!91)\d{8,15}$/.test(compact);
  }

  function validate(data) {
    const errors = {};
    if (!text(data.name)) errors.name = 'Please enter your name.';
    if (!isPhone(data.phone)) errors.phone = 'Enter a 10-digit mobile number, or start with + for other countries.';
    if (!text(data.purpose)) errors.purpose = 'Choose what the inquiry is for.';
    if (!text(data.size)) errors.size = 'Choose the closest size.';
    if (!text(data.budget)) errors.budget = 'Choose a budget range, or "Not sure yet".';
    return errors;
  }

  function buildMessage(data) {
    const area = text(data.area);
    const lines = [
      ['Name', data.name],
      ['Phone', data.phone],
      ['Project name', data.project],
      ['Location', data.location],
      ['Inquiry for', data.purpose],
      ['Size', data.size],
      ['Area', area && `${area} sq ft`],
      ['Budget', data.budget],
      ['Start', data.start],
      ['Styles', data.styles],
      ['Rooms', data.rooms],
      ['References', data.references],
      ['Notes', data.notes],
    ].filter(([, value]) => text(value)).map(([label, value]) => `*${label}:* ${text(value)}`);
    return ['Hello Vibe Interiors, I have a project inquiry.', '', ...lines].join('\n');
  }

  const buildUrl = (data) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(data))}`;

  const api = { validate, buildMessage, buildUrl };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Inquiry = api;
})(this);
