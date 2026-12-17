import { escapeHTML as e } from './core.mjs';
import { NAV_THEMES } from './ns-needs-themes.mjs';
import { findLoadoutTool, loadoutCatalogue, loadoutSlots, readLoadout, saveLoadout, starterLoadouts } from './ns-loadout-catalogue.mjs';

function slotCards(equipped, canChange) {
  return loadoutSlots.map(slot => {
    const tool = findLoadoutTool(slot.id, equipped[slot.id]);
    return `<article class="ns-loadout-slot" data-slot="${slot.id}">
      <a class="ns-loadout-launch" href="${e(tool.href)}">
        <span class="ns-loadout-icon" aria-hidden="true">${slot.icon}</span>
        <span><strong>${slot.title}</strong><span>${e(tool.title)}</span></span>
      </a>
      ${canChange ? `<button type="button" data-change-slot="${slot.id}" aria-label="Change ${slot.title} tool" aria-haspopup="dialog">Change</button>` : ''}
    </article>`;
  }).join('');
}

function pickerRows(entries, current) {
  return entries.map(tool => `<li><button type="button" data-equip-tool="${e(tool.id)}"
    aria-label="${tool.id === current ? 'Equipped' : 'Equip'} ${e(tool.title)}" aria-pressed="${tool.id === current}">
    <span><strong>${e(tool.title)}</strong><small>${e(tool.short)}</small></span>
    <span aria-hidden="true">${tool.id === current ? 'Equipped' : 'Equip'}</span>
  </button></li>`).join('');
}

export function mountCharacterLoadout(host, { storage, getAccount, signal }) {
  const scope = getAccount();
  const owner = scope.uid || null;
  const canChange = !scope.locked;
  let equipped = readLoadout(canChange ? storage : null);
  let activeSlot;

  host.innerHTML = `<section class="ns-loadout" aria-labelledby="ns-loadout-title">
    <header class="ns-loadout-heading"><h2 id="ns-loadout-title">Your loadout</h2>
      ${canChange ? `<details class="ns-loadout-presets"><summary>Starter sets</summary><div>${starterLoadouts.map((set, index) =>
        `<button type="button" data-loadout-preset="${index}">${e(set.title)}</button>`).join('')}</div></details>` : ''}
    </header>
    <div class="ns-loadout-slots" data-loadout-slots>${slotCards(equipped, canChange)}</div>
    <p class="life-sr" data-loadout-status role="status"></p>
    ${canChange ? '' : '<p class="ns-loadout-locked">Unlock your private workspace to change your tools.</p>'}
  </section>
  <dialog class="ns-loadout-picker" data-loadout-picker aria-labelledby="ns-loadout-picker-title" aria-describedby="ns-loadout-picker-cue">
    <header><div><h2 id="ns-loadout-picker-title"></h2><p id="ns-loadout-picker-cue"></p></div>
      <button type="button" data-close-picker>Close</button>
    </header>
    <div class="ns-loadout-filters">
      <label>Search by tool or situation<input type="search" data-loadout-search autocomplete="off" placeholder="e.g. noise, starting, relationships"></label>
      <label>Life area<select data-loadout-theme><option value="">All areas</option>${NAV_THEMES.map(theme =>
        `<option value="${theme.id}">${e(theme.title)}</option>`).join('')}</select></label>
      <p data-loadout-count role="status"></p>
    </div>
    <div class="ns-loadout-results" data-loadout-results></div>
  </dialog>`;

  const slots = host.querySelector('[data-loadout-slots]');
  const status = host.querySelector('[data-loadout-status]');
  const dialog = host.querySelector('[data-loadout-picker]');
  const search = dialog.querySelector('[data-loadout-search]');
  const theme = dialog.querySelector('[data-loadout-theme]');
  const results = dialog.querySelector('[data-loadout-results]');
  const count = dialog.querySelector('[data-loadout-count]');

  const stillEditable = () => {
    const account = getAccount();
    return canChange && !account.locked && (account.uid || null) === owner;
  };

  function renderResults() {
    const { tools, practices } = loadoutCatalogue(activeSlot.id, search.value, theme.value);
    const size = tools.length + practices.length;
    const current = equipped[activeSlot.id];
    count.textContent = `${size} ${size === 1 ? 'option' : 'options'}`;
    results.innerHTML = [
      tools.length ? `<h3>Tools</h3><ul>${pickerRows(tools, current)}</ul>` : '',
      practices.length ? `<h3>Practice for a specific situation</h3><ul>${pickerRows(practices, current)}</ul>` : '',
      size ? '' : '<p>Try a different word or choose All areas.</p>'
    ].join('');
    results.scrollTop = 0;
  }

  function apply(next, message) {
    if (!stillEditable()) return;
    equipped = next;
    try {
      saveLoadout(storage, equipped);
      status.classList.add('life-sr');
      status.textContent = message;
    } catch {
      status.classList.remove('life-sr');
      status.textContent = 'Your selection is available for this visit. This browser could not save it.';
    }
    slots.innerHTML = slotCards(equipped, canChange);
  }

  host.addEventListener('click', event => {
    const open = event.target.closest('[data-change-slot]');
    const equip = event.target.closest('[data-equip-tool]');
    const preset = event.target.closest('[data-loadout-preset]');
    if (open && stillEditable()) {
      activeSlot = loadoutSlots.find(slot => slot.id === open.dataset.changeSlot);
      dialog.querySelector('h2').textContent = `${activeSlot.title} tools`;
      dialog.querySelector('#ns-loadout-picker-cue').textContent = activeSlot.cue;
      search.value = '';
      theme.value = '';
      renderResults();
      dialog.showModal();
      search.focus();
    } else if (equip && activeSlot && stillEditable()) {
      const tool = findLoadoutTool(activeSlot.id, equip.dataset.equipTool);
      if (!tool) return;
      apply({ ...equipped, [activeSlot.id]: tool.id }, `${tool.title} equipped.`);
      dialog.close();
    } else if (preset && stillEditable()) {
      const set = starterLoadouts[Number(preset.dataset.loadoutPreset)];
      apply({ ...set.slots }, `${set.title} equipped.`);
      const menu = preset.closest('details');
      menu.open = false;
      menu.querySelector('summary').focus();
    } else if (event.target === dialog || event.target.closest('[data-close-picker]')) {
      dialog.close();
    }
  }, { signal });
  search.addEventListener('input', renderResults, { signal });
  theme.addEventListener('change', renderResults, { signal });
  dialog.addEventListener('close', () => {
    if (activeSlot) slots.querySelector(`[data-change-slot="${activeSlot.id}"]`)?.focus();
    activeSlot = undefined;
  }, { signal });
  signal.addEventListener('abort', () => { if (dialog.open) dialog.close(); }, { once: true });
}
