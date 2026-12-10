const dropdown = document.querySelector('.notes-dropdown');
const toggle = dropdown.querySelector('.notes-toggle');
const menu = dropdown.querySelector('.notes-menu');

function showMenu(show) {
  menu.hidden = !show;
  toggle.setAttribute('aria-expanded', String(show));
}

dropdown.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') showMenu(true);
});

dropdown.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse' && !menu.contains(document.activeElement)) showMenu(false);
});

dropdown.addEventListener('focusout', event => {
  if (!dropdown.contains(event.relatedTarget)) showMenu(false);
});

toggle.addEventListener('click', () => showMenu(menu.hidden));

document.addEventListener('pointerdown', event => {
  if (!dropdown.contains(event.target)) showMenu(false);
});

dropdown.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    showMenu(false);
    toggle.focus();
  }
});
