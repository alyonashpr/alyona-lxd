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
