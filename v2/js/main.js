// To add a project: put its photos in images/projects and add a line here.
// type = 'home' or 'work'. The first photo is the one on the card.
const PROJECTS = [
  { title: 'Floral arch bedroom', note: 'Home', type: 'home', photos: ['floral-arch-1', 'floral-arch-2', 'floral-arch-3', 'floral-arch-4'] },
  { title: 'Teak and block reception', note: 'Commercial', type: 'work', photos: ['reception'] },
  { title: 'Floral headboard bedroom', note: 'Home', type: 'home', photos: ['headboard-1', 'headboard-2', 'headboard-3'] },
  { title: 'Soft blue and wood bedroom', note: 'Home', type: 'home', photos: ['blue-bedroom'] },
  { title: 'Backlit vanity', note: 'Home, design view', type: 'home', photos: ['bathroom'] },
  { title: 'Bedroom dressing corner', note: 'Home, design view', type: 'home', photos: ['bedroom'] },
  { title: 'Small kitchen, smart storage', note: 'Home', type: 'home', photos: ['small-kitchen'] },
];
// To add a video: put name.mp4 and a cover photo name.jpg in videos and add a line here.
const VIDEOS = [
  { file: 'salon', title: 'Salon and beauty studio' },
  { file: 'family-home', title: 'Upstairs in a family home' },
  { file: 'curved-bedroom', title: 'Curved, layered bedroom' },
  { file: 'balcony', title: 'Balcony reading corner' },
  { file: 'bedroom-workspace', title: 'Bedroom with a workspace' },
  { file: 'relief-artwork', title: 'Shatrunjay relief artwork, with Artify by Namrata' },
];
const OPTIONS = {
  purpose: ['New home', 'Renovation', 'Office or cabin', 'Shop, salon or clinic', 'Hospitality', 'Single room'],
  size: ['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5+ BHK', 'Bungalow', 'Commercial', 'One room'],
  styles: ['Modern', 'Minimal', 'Warm and wooden', 'Classic', 'Luxury', 'Traditional Indian', 'Colourful', 'Help me decide'],
  rooms: ['Full project', 'Living room', 'Kitchen', 'Bedroom', 'Kids’ room', 'Bathroom', 'Pooja room', 'Wardrobes', 'Furniture', 'Lighting'],
};
const $ = (selector) => document.querySelector(selector);

const make = (tag, props) => Object.assign(document.createElement(tag), props);
const photoPath = (name) => `images/projects/${name}.jpg`;

/* Projects carousel: the middle slide is large, its neighbours are smaller and faded */
const Slider = {
  current: 0,
  go(index) {
    const slides = [...$('#stage').children];
    const count = slides.length;
    this.current = (index + count) % count;
    slides.forEach((slide, i) => {
      const half = Math.floor(count / 2);
      const place = ((i - this.current + half + count) % count) - half;
      // Slides that jump from one end to the other do so without crossing the screen.
      slide.classList.toggle('jump', Math.abs(place - (slide.place ?? place)) > 1);
      slide.place = place;
      slide.style.setProperty('--place', place);
      slide.dataset.on = place === 0;
      slide.tabIndex = place === 0 ? 0 : -1;
      slide.setAttribute('aria-hidden', place !== 0);
    });
  },
};

/* Project cards and full-screen photos */
const viewer = $('#viewer');
let open = { project: PROJECTS[0], index: 0 };

function showPhoto(index) {
  const { title, photos } = open.project;
  open.index = (index + photos.length) % photos.length;
  Object.assign(viewer.querySelector('img'), { src: photoPath(photos[open.index]), alt: `${title}, photo ${open.index + 1}` });
  viewer.querySelector('p').textContent = photos.length > 1 ? `${title}, ${open.index + 1} of ${photos.length}` : title;
  $('#prev').hidden = $('#next').hidden = photos.length < 2;
}

const openProject = (project) => { open.project = project; showPhoto(0); viewer.showModal(); };
const chip = (text) => make('i', { textContent: text });

PROJECTS.forEach((project, index) => {
  const slide = make('button', { type: 'button', className: 'slide' });
  const text = make('span', { className: 'slide-text' });
  const tags = make('span', { className: 'tags' });
  tags.append(...project.note.split(', ').map(chip));
  text.append(make('strong', { textContent: project.title }), tags);
  slide.append(make('img', { src: photoPath(project.photos[0]), alt: '' }), text);
  // A side slide moves to the middle first; the middle one opens.
  slide.addEventListener('click', () => (index === Slider.current ? openProject(project) : Slider.go(index)));
  $('#stage').append(slide);
});
$('#hero-card').addEventListener('click', () => openProject(PROJECTS[0]));
$('#prev').addEventListener('click', () => showPhoto(open.index - 1));
$('#next').addEventListener('click', () => showPhoto(open.index + 1));
$('#close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(open.index - 1);
  if (event.key === 'ArrowRight') showPhoto(open.index + 1);
});

Slider.go(0);
$('#slide-prev').addEventListener('click', () => Slider.go(Slider.current - 1));
$('#slide-next').addEventListener('click', () => Slider.go(Slider.current + 1));

/* Videos: a cover photo until pressed, and only one plays at a time */
for (const { file, title } of VIDEOS) {
  const figure = make('figure', { className: 'reel' });
  figure.dataset.reveal = '';
  const video = make('video', { poster: `videos/${file}.jpg`, src: `videos/${file}.mp4`, preload: 'none', playsInline: true, loop: true });
  video.setAttribute('aria-label', title);
  const play = make('button', { type: 'button', className: 'play', innerHTML: '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0l10 6-10 6z"/></svg>' });
  play.setAttribute('aria-label', `Play video: ${title}`);
  play.addEventListener('click', () => { video.controls = true; video.play().catch(() => {}); video.focus(); });
  video.addEventListener('play', () => {
    play.hidden = true;
    document.querySelectorAll('video').forEach((other) => { if (other !== video) other.pause(); });
  });
  const frame = make('div', { className: 'reel-frame' });
  frame.append(video, play);
  figure.append(frame, make('figcaption', { textContent: title }));
  $('#reels').append(figure);
}

/* Inquiry form */
document.querySelectorAll('[data-options]').forEach((box) => {
  const { options: name, kind } = box.dataset;
  for (const value of OPTIONS[name]) {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: kind, name, value });
    label.append(input, Object.assign(document.createElement('span'), { textContent: value }));
    box.append(label);
  }
});

const form = $('#form');
const REQUIRED = ['name', 'phone', 'purpose', 'size', 'budget'];

function readForm() {
  const values = new FormData(form);
  return { ...Object.fromEntries(values), styles: values.getAll('styles'), rooms: values.getAll('rooms') };
}

function showErrors(errors) {
  for (const key of REQUIRED) {
    $(`#${key}-error`).textContent = errors[key] || '';
    form.querySelectorAll(`[name=${key}]`).forEach((control) => control.setAttribute('aria-invalid', Boolean(errors[key])));
  }
}

form.addEventListener('input', (event) => {
  $('#done').hidden = true;
  const key = event.target.name;
  if (REQUIRED.includes(key) && $(`#${key}-error`).textContent) showErrors(Inquiry.validate(readForm()));
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = readForm();
  const errors = Inquiry.validate(data);
  showErrors(errors);
  const [first] = Object.keys(errors);
  if (first) { form.querySelector(`[name=${first}]`).focus(); return; }
  const url = Inquiry.buildUrl(data);
  $('#retry').href = url;
  $('#copy').textContent = 'Copy inquiry text';
  $('#done').hidden = false;
  window.open(url, '_blank', 'noopener');
});

$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(Inquiry.buildMessage(readForm()));
    $('#copy').textContent = 'Copied';
  } catch {
    $('#copy').textContent = 'Couldn’t copy. Use the WhatsApp link.';
  }
});
