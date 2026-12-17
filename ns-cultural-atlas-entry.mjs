export function mountCultureAtlas(root) {
  let active = true;
  let unmount;
  root.innerHTML = '<p role="status">Opening the cultural atlas…</p>';
  import('./ns-cultural-atlas.mjs').then(({renderCultureAtlas}) => {
    if (active && root.isConnected) unmount = renderCultureAtlas(root);
  }).catch(() => {
    if (active && root.isConnected) {
      root.innerHTML = '<p role="status">The cultural atlas could not open. Refresh the page to try again.</p>';
    }
  });
  return () => {
    active = false;
    unmount?.();
  };
}
