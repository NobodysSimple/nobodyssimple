import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_LOADOUT_KEY, Workspace } from '../../account-storage.mjs';
import { NAV_THEMES } from '../../ns-needs-themes.mjs';
import { findLoadoutTool, loadoutCatalogue, loadoutSlots, readLoadout, saveLoadout, starterLoadouts } from '../../ns-loadout-catalogue.mjs';

const storage = () => {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key) };
};

test('all three slots have an option in every life area and classify by what the tool does', () => {
  for (const slot of loadoutSlots) {
    for (const theme of NAV_THEMES) {
      const { tools, practices } = loadoutCatalogue(slot.id, '', theme.id);
      assert.ok(tools.length || practices.length, `${slot.id} has an option for ${theme.id}`);
      assert.ok([...tools, ...practices].every(item => item.slot === slot.id));
    }
    assert.ok(starterLoadouts.every(preset => findLoadoutTool(slot.id, preset.slots[slot.id])));
  }
  assert.equal(findLoadoutTool('steady', 'sensory-profile'), undefined);
  assert.equal(findLoadoutTool('understand', 'sensory-profile').title, 'Sensory Profile');
  assert.equal(findLoadoutTool('act', 'sensory-recipe').slot, 'act');
  assert.equal(findLoadoutTool('understand', 'atlas-emotional-abuse'), undefined);
  assert.ok(loadoutCatalogue('act', 'loneliness').practices.some(tool => tool.id === 'atlas-loneliness'));
});

test('loadout choices use the private local workspace and fall back from invalid IDs', () => {
  const device = storage();
  const session = storage();
  const workspace = new Workspace(device, session);
  const local = { getItem: key => workspace.read(key), setItem: (key, value) => workspace.write(key, value) };

  saveLoadout(local, { steady: 'urge-pause', understand: 'https://example.invalid', act: 'atlas-loneliness' });
  assert.deepEqual(readLoadout(local), { steady: 'urge-pause', understand: 'emotion-compass', act: 'atlas-loneliness' });
  assert.equal(workspace.entries()[0][0], CHARACTER_LOADOUT_KEY);
  assert.deepEqual(workspace.guestEntries(), []);
  workspace.scope('member', true);
  assert.deepEqual(readLoadout(local), starterLoadouts[0].slots);
  saveLoadout(local, starterLoadouts[1].slots);
  assert.ok(session.getItem(`ns-work-v2:member:${CHARACTER_LOADOUT_KEY}`));
  assert.equal(device.getItem(`ns-work-v2:member:${CHARACTER_LOADOUT_KEY}`), null);
  workspace.locked = true;
  assert.deepEqual(readLoadout(local), starterLoadouts[0].slots);
  workspace.scope(null);
  assert.equal(readLoadout(local).steady, 'urge-pause');
});
