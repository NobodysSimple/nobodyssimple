import { renderSupport } from './referrals.mjs';

const dialog = document.createElement('dialog');
dialog.className = 'support-dialog';
dialog.setAttribute('aria-label', 'Get help');
dialog.innerHTML =
  '<div class="support-dialog-bar"><strong>Get help</strong>' +
  '<button type="button" class="button secondary" data-close-support>Close ×</button></div>' +
  '<div data-support-content></div>';
document.body.append(dialog);

const close = dialog.querySelector('[data-close-support]');
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (document.activeElement === document.body) {
    const trigger = document.querySelector('.life-support') ||
      document.querySelector('main a[href="#support"]') || document.querySelector('.app-help-pill');
    trigger?.focus();
  }
});

function openSupport() {
  if (dialog.open) return;
  renderSupport(dialog.querySelector('[data-support-content]'));
  dialog.showModal();
  close.focus();
}

function openSupportFromAddress() {
  if (location.hash !== '#support') return;
  history.replaceState(history.state, '', '#home');
  openSupport();
}

document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href="#support"]');
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openSupport();
});

window.addEventListener('hashchange', openSupportFromAddress);
openSupportFromAddress();
