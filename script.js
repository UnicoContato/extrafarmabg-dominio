const header = document.querySelector('#header');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
let previousScroll = window.scrollY;
let scrollScheduled = false;

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
  navigation.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Fechar menu' : 'Abrir menu');
  navigation.classList.toggle('is-open', expanded);
  header.classList.remove('header-hidden');
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    closeMenu();
    menuToggle.focus();
  }
});

document.addEventListener('click', event => {
  if (!header.contains(event.target)) closeMenu();
});

window.addEventListener('scroll', () => {
  if (scrollScheduled) return;
  scrollScheduled = true;
  window.requestAnimationFrame(() => {
    const currentScroll = window.scrollY;
    const hasFocus = header.contains(document.activeElement);
    const openMenu = navigation.classList.contains('is-open');
    if (currentScroll < 120 || currentScroll < previousScroll || openMenu || hasFocus) {
      header.classList.remove('header-hidden');
    } else if (currentScroll - previousScroll > 3) {
      header.classList.add('header-hidden');
    }
    previousScroll = currentScroll;
    scrollScheduled = false;
  });
}, { passive: true });

header.addEventListener('focusin', () => header.classList.remove('header-hidden'));
window.matchMedia('(min-width: 951px)').addEventListener('change', closeMenu);

const dialogOpeners = new WeakMap();
function openDialog(dialog, opener) {
  dialogOpeners.set(dialog, opener);
  dialog.showModal();
  document.body.classList.add('modal-open');
}

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    dialogOpeners.get(dialog)?.focus({ preventScroll: true });
  });
});

document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  const dialog = document.getElementById(button.dataset.open);
  if (dialog) openDialog(dialog, button);
}));

const photoDialog = document.querySelector('#photo-dialog');
const enlargedPhoto = document.querySelector('#enlarged-photo');
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  enlargedPhoto.src = button.dataset.photo;
  enlargedPhoto.alt = button.querySelector('img').alt;
  document.querySelector('#photo-caption').textContent = button.dataset.caption;
  openDialog(photoDialog, button);
}));

document.querySelector('#load-map').addEventListener('click', () => {
  const iframe = document.querySelector('#location-map');
  iframe.src = iframe.dataset.src;
  iframe.hidden = false;
  document.querySelector('.map-consent').hidden = true;
});

document.querySelector('#year').textContent = new Date().getFullYear();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('animate-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
