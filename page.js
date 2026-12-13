// Print the branching chains seen in the cube as a small, stippled title ornament.
function drawCulture(canvas) {
  const g = canvas.getContext('2d');
  let seed = 163;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  const chains = [
    [[68, 306], [127, 308], [174, 267], [234, 249], [297, 247], [355, 216], [397, 174], [425, 120], [481, 94], [540, 103]],
    [[287, 398], [310, 342], [299, 286], [262, 236], [243, 174], [201, 124], [141, 105]],
    [[128, 385], [177, 339], [173, 278], [152, 223]],
    [[354, 217], [407, 248], [454, 292], [510, 309]]
  ];
  g.fillStyle = '#163def';
  for (const chain of chains) {
    for (const [x, y] of chain) {
      const radius = 34 + random()*8;
      for (let i=0; i<910; i++) {
        const angle = random() * Math.PI * 2;
        const depth = random()*2 - 1;
        const length = radius * Math.sqrt(1-depth*depth) * (.89 + .19*random());
        const size = 1.2 + 2.2*random();
        const px = x+Math.cos(angle)*length;
        const py = y+Math.sin(angle)*length;
        if (px+py < x+y-12 && random() < .5) continue;
        g.fillRect(px,py,size,size);
      }
    }
  }
}

drawCulture(document.querySelector('.culture'));

const film = document.querySelector('#film');
const controls = document.querySelector('.controls');
const play = controls.querySelector('.play');
const sound = controls.querySelector('.sound');
const expand = controls.querySelector('.expand');
const seek = controls.querySelector('input');
const duration = controls.querySelector('.duration');

function updateFilm() {
  play.textContent = film.paused ? 'Play' : 'Pause';
  sound.textContent = film.muted ? 'Sound off' : 'Sound on';
  if (!Number.isFinite(film.duration)) return;
  seek.max = film.duration;
  seek.value = film.currentTime;
  seek.style.setProperty('--position', (100*film.currentTime/film.duration) + '%');
  seek.setAttribute('aria-valuetext', film.currentTime.toFixed(1) + ' seconds');
  duration.textContent = '0:' + String(Math.round(film.duration)).padStart(2, '0');
}
function showNativePlayer() {
  film.controls = true;
  controls.hidden = true;
}
function toggleFilm() {
  if (film.controls) return;
  if (film.paused) film.play().catch(showNativePlayer);
  else film.pause();
}

film.controls = false;
controls.hidden = false;
for (const type of ['loadedmetadata','timeupdate','play','pause','volumechange']) {
  film.addEventListener(type, updateFilm);
}
film.addEventListener('click', toggleFilm);
play.addEventListener('click', toggleFilm);
sound.addEventListener('click', () => {
  film.muted = !film.muted;
  if (film.paused && !film.muted) toggleFilm();
});
seek.addEventListener('input', () => {film.currentTime = Number(seek.value)});
expand.hidden = !film.requestFullscreen && !film.webkitEnterFullscreen;
expand.addEventListener('click', async () => {
  try {
    if (film.requestFullscreen) await film.requestFullscreen();
    else film.webkitEnterFullscreen();
  } catch {
    showNativePlayer();
  }
});
document.addEventListener('fullscreenchange', () => {
  film.controls = document.fullscreenElement === film;
});
updateFilm();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  film.play().catch(updateFilm);
}

// Keep the two groups independent so that browsing process photographs stays in the installation.
const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('img');
const caption = viewer.querySelector('.modal-nav span');
let collection = [];
let selected = 0;
function display(index) {
  selected = (index + collection.length) % collection.length;
  const figure = collection[selected];
  const source = figure.querySelector('img');
  photo.src = source.src;
  photo.alt = source.alt;
  caption.textContent = figure.querySelector('figcaption').textContent;
}
for (const gallery of document.querySelectorAll('.gallery')) {
  const figures = [...gallery.querySelectorAll('figure')];
  figures.forEach((figure, index) => {
    figure.querySelector('button').addEventListener('click', () => {
      collection = figures;
      display(index);
      viewer.showModal();
    });
  });
}
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.querySelector('.previous').addEventListener('click', () => display(selected-1));
viewer.querySelector('.next').addEventListener('click', () => display(selected+1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') display(selected+1);
  if (event.key === 'ArrowLeft') display(selected-1);
});
photo.addEventListener('click', () => viewer.close());
