// tools/dev/open140.js — Phase 140: open the game and start a play, for the four hash tools.
// It waits on the boot only (EAVES78, Engine.canvas, the title): G.maps does not exist at the title, and the
// old guard Engine.sprites.proctor does not exist in this build (Engine.sprites holds textures). Then it starts
// a game the way the game does — the title's Begin, the name, out into the game — and returns after G.maps is
// up, so a tool reads the maps only once they exist.
module.exports = async (p) => {
  await p.waitForFunction(() => typeof EAVES78 !== 'undefined' && typeof Engine !== 'undefined' && !!Engine.canvas && G.state === 'title', null, { polling: 250 });
  const hit = (sel) => p.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await p.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await p.locator('#c-go').count()); i++) { const c = p.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await hit('#c-next'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await p.waitForFunction(() => G.state === 'play' && !!G.maps);
};
