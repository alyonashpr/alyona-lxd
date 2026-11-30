const sections = [...document.querySelectorAll('main > .section')];
const sectionNames = ['About', 'Projects', 'Resume'];
const controls = document.querySelector('#section-controls');
const previous = document.querySelector('#previous-section');
const next = document.querySelector('#next-section');
const progress = document.querySelector('#section-progress');
const stepName = document.querySelector('#step-name');
const stepNumber = document.querySelector('#step-number');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let active = -1;
let requestedSection = 0;
let fadeOut;

function updateSection() {
  const readingLine = 55;
  requestedSection = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= readingLine) requestedSection = index;
  });

  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (atEnd) requestedSection = sections.length - 1;
  if (requestedSection === active || fadeOut) return;

  if (active === -1 || reducedMotion.matches) {
    placeControls(requestedSection);
    return;
  }

  const opacity = getComputedStyle(controls).opacity;
  controls.getAnimations().forEach(animation => animation.cancel());
  fadeOut = controls.animate([{ opacity }, { opacity: 0 }], {
    duration: 160,
    easing: 'ease-in',
    fill: 'forwards'
  });

  fadeOut.onfinish = () => {
    placeControls(requestedSection);
    fadeOut.cancel();
    fadeOut = null;
    controls.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 240,
      easing: 'ease-out'
    });
  };
}

function placeControls(index) {
  if (active === index) return;
  active = index;
  const focusedArrow = document.activeElement;
  sections[active].append(controls);

  if (active > 0) {
    previous.href = '#' + sections[active - 1].id;
    previous.removeAttribute('aria-disabled');
  } else {
    previous.setAttribute('aria-disabled', 'true');
  }

  const last = active === sections.length - 1;
  next.href = '#' + sections[last ? 0 : active + 1].id;
  next.textContent = last ? '↑' : '↓';
  next.setAttribute('aria-label', last ? 'Back to About' : 'Next section');
  stepName.textContent = sectionNames[active];
  stepNumber.textContent = (active + 1) + ' / ' + sections.length;
  progress.value = active + 1;
  if (focusedArrow === next || (focusedArrow === previous && active > 0)) {
    focusedArrow.focus({ preventScroll: true });
  }
}

controls.hidden = false;
window.addEventListener('scroll', updateSection, { passive: true });
window.addEventListener('resize', updateSection);
updateSection();

const dialog = document.querySelector('#case-dialog');
const caseContent = document.querySelector('#case-content');
const caseLibrary = document.querySelector('#case-library');
const caseLinks = [...document.querySelectorAll('.case-link')];
const viewCount = document.querySelector('#view-count');
const viewed = new Set();
const previousCase = document.querySelector('#case-previous');
const nextCase = document.querySelector('#case-next');
let openedBy;
let currentCase;

function neighbor(offset) {
  return caseLinks[(caseLinks.indexOf(currentCase) + offset + caseLinks.length) % caseLinks.length];
}

function describeNeighbor(button, link, direction) {
  const title = link.closest('.project').querySelector('h3').textContent;
  button.querySelector('.neighbor-title').textContent = title;
  button.setAttribute('aria-label', direction + ': ' + title);
}

function markViewed(link) {
  if (!link) return;
  viewed.add(link.hash);
  showViewed();
}

function showViewed() {
  caseLinks.forEach(link => {
    link.closest('.project').querySelector('.viewed').hidden = !viewed.has(link.hash);
  });
  viewCount.textContent = viewed.size;
}

if (typeof dialog.showModal === 'function') {
  caseLibrary.hidden = true;
  viewCount.parentElement.hidden = false;
  showViewed();
  updateSection();

  caseLinks.forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openedBy = link;
      openCase(link);
    });
  });

  function openCase(link) {
    currentCase = link;
    const article = document.getElementById(link.hash.slice(1)).cloneNode(true);
    article.removeAttribute('id');
    article.querySelector('h2').id = 'open-case-title';
    article.setAttribute('aria-labelledby', 'open-case-title');
    dialog.setAttribute('aria-labelledby', 'open-case-title');
    caseContent.replaceChildren(article);
    describeNeighbor(previousCase, neighbor(-1), 'Previous project');
    describeNeighbor(nextCase, neighbor(1), 'Next project');
    if (!dialog.open) dialog.showModal();
    caseContent.scrollTop = 0;
  }

  function openLinkedCase() {
    const link = caseLinks.find(candidate => candidate.hash === location.hash);
    if (link) {
      openedBy = link;
      openCase(link);
    }
  }

  function moveCase(offset) {
    markViewed(currentCase);
    openCase(neighbor(offset));
  }

  previousCase.addEventListener('click', () => moveCase(-1));
  nextCase.addEventListener('click', () => moveCase(1));

  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveCase(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    markViewed(currentCase);
    if (openedBy && location.hash === openedBy.hash) {
      history.replaceState(null, '', '#projects');
    }
    openedBy?.focus();
  });

  window.addEventListener('hashchange', openLinkedCase);
  openLinkedCase();
}
