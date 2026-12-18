import { escapeHTML as e } from './core.mjs';
import { NAV_THEMES } from './ns-needs-themes.mjs';
import { findLoadoutTool, loadoutCatalogue, loadoutSlots, readLoadout, readLoadoutTrays, saveLoadout, starterLoadouts } from './ns-loadout-catalogue.mjs';

const artByTheme = {
  mood: 'compass', thinking: 'thinking', connection: 'message', family: 'helping',
  identity: 'drawing', culture: 'guide', health: 'plant', access: 'shield',
  work: 'checklist', society: 'mapping', changes: 'hiking'
};
const artByTool = {
  'game-anchor-scene': 'lantern', 'quiet-minute': 'sitting', 'quick-reset': 'shield',
  'urge-pause': 'waiting', 'emotion-compass': 'compass', 'small-step': 'hiking',
  'focus-session': 'checklist', 'reality-map': 'mapping', 'social-script-builder': 'message'
};
const artBySlot = {
  steady: ['meditate', 'sitting', 'moon', 'lantern', 'plant', 'watering'],
  understand: ['thinking', 'reading', 'compass', 'mapping', 'confused', 'drawing'],
  act: ['building', 'checklist', 'hiking', 'message', 'writing', 'solving']
};

function toolPicture(tool) {
  const number = [...tool.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const art = artByTool[tool.id] || artByTheme[tool.theme] || artBySlot[tool.slot][number % artBySlot[tool.slot].length];
  return '<img class="ns-loadout-art" src="ns-character-' + art + '.webp" alt="" width="46" height="46" loading="lazy">';
}

function slotCards(equipped, canChange) {
  return loadoutSlots.map(slot => {
    const tool = findLoadoutTool(slot.id, equipped[slot.id]);
    return `<article class="ns-loadout-slot" data-slot="${slot.id}">
      ${canChange ? `<div class="ns-loadout-ghost" aria-hidden="true">${'<i></i>'.repeat(9)}</div>` : ''}
      <div class="ns-loadout-equipped">
        ${tool ? `<a class="ns-loadout-launch" href="${e(tool.href)}" title="${e(tool.title)}">
          ${toolPicture(tool)}<span>${slot.title}</span><span class="ns-equipped-name">${e(tool.title)}</span>
        </a>` : `<div class="ns-loadout-launch ns-loadout-empty"><span class="ns-loadout-art" aria-hidden="true">＋</span><span>${slot.title}</span><span class="life-sr">Empty slot</span></div>`}
        ${canChange ? `<button type="button" data-change-slot="${slot.id}" aria-label="Change ${slot.title} tool" aria-expanded="false" aria-controls="ns-tray-${slot.id}">Change</button>` : ''}
      </div>
      ${canChange ? `<section class="ns-loadout-tray" id="ns-tray-${slot.id}" aria-label="${slot.title} quick tools" hidden></section>` : ''}
    </article>`;
  }).join('');
}

function pickerRows(entries, current, tray) {
  return entries.map(tool => {
    const isEquipped = tool.id === current;
    const inTray = tray.includes(tool.id);
    return `<li>${toolPicture(tool)}<span><strong>${e(tool.title)}</strong><small>${e(tool.short)}</small></span>
      <div class="ns-vault-actions">
        <button type="button" data-vault-equip="${e(tool.id)}" aria-label="${isEquipped ? 'Equipped' : 'Equip'} ${e(tool.title)}"${isEquipped ? ' disabled' : ''}>${isEquipped ? 'Equipped' : 'Equip'}</button>
        <button type="button" data-vault-tray="${e(tool.id)}" aria-label="${inTray ? 'Remove '+e(tool.title)+' from tray' : 'Add '+e(tool.title)+' to tray'}"${!inTray && tray.length >= 9 ? ' disabled' : ''}>${inTray ? 'Remove from tray' : 'Add to tray'}</button>
      </div></li>`;
  }).join('');
}

export function mountCharacterLoadout(host, { storage, getAccount, signal }) {
  const scope = getAccount();
  const owner = scope.uid || null;
  const canChange = !scope.locked;
  let equipped = readLoadout(canChange ? storage : null);
  let trays = readLoadoutTrays(canChange ? storage : null, equipped);
  let openSlot;
  let vaultSlot;

  host.innerHTML = `<section class="ns-loadout" aria-labelledby="ns-loadout-title">
    <h2 id="ns-loadout-title" class="life-sr">Your loadout</h2>
    <div class="ns-loadout-slots" data-loadout-slots>${slotCards(equipped, canChange)}</div>
    ${canChange ? `<details class="ns-loadout-presets"><summary>Starter sets</summary><div>${starterLoadouts.map((set, index) =>
      `<button type="button" data-loadout-preset="${index}">${e(set.title)}</button>`).join('')}</div></details>` : ''}
    <p class="life-sr" data-loadout-status role="status"></p>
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
  const changeButton = id => slots.querySelector(`[data-change-slot="${id}"]`);
  const trayNode = id => host.querySelector(`#ns-tray-${id}`);
  const stillEditable = () => {
    const account = getAccount();
    return canChange && !account.locked && (account.uid || null) === owner;
  };

  function setTray(id) {
    if (id === openSlot) return;
    if (openSlot) {
      trayNode(openSlot).hidden = true;
      changeButton(openSlot).setAttribute('aria-expanded', 'false');
    }
    openSlot = id;
    if (!id) return;
    const tray = trayNode(id);
    const cells = trays[id].map(toolId => {
      const tool = findLoadoutTool(id, toolId);
      return `<button type="button" data-tray-equip="${e(tool.id)}" aria-label="Equip ${e(tool.title)}"
        title="${e(tool.title)}" aria-pressed="${equipped[id] === tool.id}">${toolPicture(tool)}<span>${e(tool.title)}</span></button>`;
    });
    tray.innerHTML = `<div class="ns-tray-grid">${cells.join('')}${'<span class="ns-tray-empty" aria-hidden="true"></span>'.repeat(9 - cells.length)}</div>
      <div class="ns-tray-actions"><button type="button" data-open-vault>Open Vault</button>
      ${equipped[id] ? '<button type="button" data-unequip>Unequip</button>' : ''}</div>`;
    tray.hidden = false;
    changeButton(id).setAttribute('aria-expanded', 'true');
  }

  function renderResults(resetScroll = true) {
    const id = vaultSlot.id;
    const { tools, practices } = loadoutCatalogue(id, search.value, theme.value);
    const size = tools.length + practices.length;
    const current = equipped[id];
    const showTray = !search.value.trim() && !theme.value;
    const pinned = showTray ? trays[id].map(toolId => findLoadoutTool(id, toolId)) : [];
    const otherTools = showTray ? tools.filter(tool => !trays[id].includes(tool.id)) : tools;
    const otherPractices = showTray ? practices.filter(tool => !trays[id].includes(tool.id)) : practices;
    count.textContent = `${size} ${size === 1 ? 'option' : 'options'} · ${trays[id].length} of 9 in tray` +
      (trays[id].length >= 9 ? ' · Remove a tool to make room.' : '');
    results.innerHTML = [
      pinned.length ? `<h3>In this tray</h3><ul>${pickerRows(pinned, current, trays[id])}</ul>` : '',
      otherTools.length ? `<h3>Tools</h3><ul>${pickerRows(otherTools, current, trays[id])}</ul>` : '',
      otherPractices.length ? `<h3>Practice for a specific situation</h3><ul>${pickerRows(otherPractices, current, trays[id])}</ul>` : '',
      size ? '' : '<p>Try a different word or choose All areas.</p>'
    ].join('');
    if (resetScroll) results.scrollTop = 0;
  }

  function apply(message) {
    try {
      saveLoadout(storage, equipped, trays);
      status.classList.add('life-sr');
      status.textContent = message;
    } catch {
      status.classList.remove('life-sr');
      status.textContent = 'Your selection is available for this visit. This browser could not save it.';
    }
    openSlot = undefined;
    slots.innerHTML = slotCards(equipped, canChange);
  }

  function addToTray(slot, id) {
    if (trays[slot].length < 9 && !trays[slot].includes(id)) trays[slot] = [id, ...trays[slot]];
  }

  function equip(slot, id) {
    const tool = findLoadoutTool(slot, id);
    if (!tool) return;
    equipped[slot] = id;
    apply(`${tool.title} equipped.`);
  }

  host.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse' || dialog.open || !stillEditable()) return;
    const row = event.target.closest('[data-slot]');
    const target = event.target.closest('.ns-loadout-equipped, .ns-loadout-ghost');
    if (row && target) setTray(row.dataset.slot);
  }, { signal });
  host.addEventListener('pointerout', event => {
    const row = event.target.closest('[data-slot]');
    if (event.pointerType === 'mouse' && row && row.dataset.slot === openSlot &&
        !row.contains(event.relatedTarget) && !row.contains(document.activeElement)) setTray();
  }, { signal });
  document.addEventListener('pointerdown', event => {
    if (!dialog.open && !event.target.closest('[data-slot]')) setTray();
  }, { signal });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || dialog.open || !openSlot) return;
    const trigger = changeButton(openSlot);
    const restore = trigger.closest('[data-slot]').contains(document.activeElement);
    setTray();
    if (restore) trigger.focus();
    event.preventDefault();
  }, { signal });

  host.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (event.target === dialog || target?.hasAttribute('data-close-picker')) {
      dialog.close();
      return;
    }
    if (!target || !stillEditable()) return;
    if (target.dataset.changeSlot) {
      setTray(target.dataset.changeSlot);
    } else if (target.hasAttribute('data-open-vault') && openSlot) {
      vaultSlot = loadoutSlots.find(slot => slot.id === openSlot);
      dialog.querySelector('h2').textContent = `${vaultSlot.title} Vault`;
      dialog.querySelector('#ns-loadout-picker-cue').textContent = vaultSlot.cue;
      search.value = '';
      theme.value = '';
      renderResults();
      setTray();
      dialog.showModal();
      search.focus();
    } else if (target.dataset.vaultEquip && vaultSlot) {
      equip(vaultSlot.id, target.dataset.vaultEquip);
      dialog.close();
    } else if (target.dataset.vaultTray && vaultSlot) {
      const slot = vaultSlot.id, id = target.dataset.vaultTray;
      const tool = findLoadoutTool(slot, id);
      if (!tool) return;
      const removing = trays[slot].includes(id);
      if (removing) trays[slot] = trays[slot].filter(item => item !== id);
      else addToTray(slot, id);
      apply(`${tool.title} ${removing ? 'removed from' : 'added to'} your tray.`);
      renderResults(false);
      results.querySelector(`[data-vault-tray="${id}"]`)?.focus({ preventScroll: true });
    } else if (target.dataset.trayEquip && openSlot) {
      const slot = openSlot;
      equip(slot, target.dataset.trayEquip);
      changeButton(slot).focus();
    } else if (target.hasAttribute('data-unequip') && openSlot) {
      const slot = openSlot;
      equipped[slot] = null;
      apply('Slot cleared.');
      changeButton(slot).focus();
    } else if (target.dataset.loadoutPreset) {
      const set = starterLoadouts[Number(target.dataset.loadoutPreset)];
      equipped = { ...set.slots };
      apply(`${set.title} equipped.`);
      const menu = target.closest('details');
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  }, { signal });

  search.addEventListener('input', () => renderResults(), { signal });
  theme.addEventListener('change', () => renderResults(), { signal });
  dialog.addEventListener('close', () => {
    if (vaultSlot) changeButton(vaultSlot.id)?.focus();
    vaultSlot = undefined;
  }, { signal });
  signal.addEventListener('abort', () => { if (dialog.open) dialog.close(); }, { once: true });
}
