const sections = [...document.querySelectorAll('main > .section')];
const navLinks = [...document.querySelectorAll('nav a')];
const controls = document.querySelector('#section-controls');
const previous = document.querySelector('#previous-section');
const next = document.querySelector('#next-section');
const progress = document.querySelector('#section-progress');
const stepName = document.querySelector('#step-name');
const stepNumber = document.querySelector('#step-number');
const header = document.querySelector('.site-header');

function updateSection() {
  const readingLine = header.getBoundingClientRect().bottom + 55;
  let active = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= readingLine) active = index;
  });

  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (atEnd) active = sections.length - 1;

  navLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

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
  stepName.textContent = navLinks[active].textContent;
  stepNumber.textContent = (active + 1) + ' / ' + sections.length;
  progress.value = active + 1;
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
let openedBy;

function showViewed() {
  caseLinks.forEach(link => {
    link.closest('.project').querySelector('.viewed').hidden = !viewed.has(link.hash);
  });
  viewCount.textContent = viewed.size;
}

if (typeof dialog.showModal === 'function') {
  try {
    const saved = JSON.parse(sessionStorage.getItem('portfolio-viewed') || '[]');
    if (Array.isArray(saved)) {
      caseLinks.forEach(link => {
        if (saved.includes(link.hash)) viewed.add(link.hash);
      });
    }
  } catch {
    // Browsing still works when storage is unavailable.
  }

  caseLibrary.hidden = true;
  viewCount.parentElement.hidden = false;
  showViewed();
  updateSection();

  caseLinks.forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openCase(link);
    });
  });

  function openCase(link) {
    const article = document.getElementById(link.hash.slice(1)).cloneNode(true);
    article.removeAttribute('id');
    article.querySelector('h2').id = 'open-case-title';
    article.setAttribute('aria-labelledby', 'open-case-title');
    dialog.setAttribute('aria-labelledby', 'open-case-title');
    caseContent.replaceChildren(article);
    openedBy = link;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    viewed.add(link.hash);
    showViewed();
    try {
      sessionStorage.setItem('portfolio-viewed', JSON.stringify([...viewed]));
    } catch {
      // The current page keeps its viewed state without storage.
    }
  }

  function openLinkedCase() {
    const link = caseLinks.find(candidate => candidate.hash === location.hash);
    if (link) openCase(link);
  }

  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    if (openedBy && location.hash === openedBy.hash) {
      history.replaceState(null, '', '#projects');
    }
    openedBy?.focus();
  });

  window.addEventListener('hashchange', openLinkedCase);
  openLinkedCase();
}
