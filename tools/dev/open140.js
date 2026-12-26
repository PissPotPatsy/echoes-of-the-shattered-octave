// tools/dev/open140.js — Phase 140: open the game and start a play, for the four hash tools and the wheel test.
// It waits on the boot only (EAVES78, Engine.canvas, the title): G.maps does not exist at the title, and the
// old guard Engine.sprites.proctor does not exist in this build (Engine.sprites holds textures). Then it starts
// a game the way the game does — the title's Begin, the name, out into the game — waiting for each panel, and
// returns after G.maps is up, so a tool reads the maps only once they exist.
module.exports = async (p) => {
  const wait = (ms) => p.waitForTimeout(ms);
  const hit = (sel) => p.locator(sel).first().dispatchEvent('click');
  await p.waitForFunction(() => typeof EAVES78 !== 'undefined' && typeof Engine !== 'undefined' && !!Engine.canvas && G.state === 'title', null, { polling: 250 });
  await p.waitForSelector('#btn-new');
  await hit('#btn-new'); await p.waitForSelector('#cname'); await wait(150);
  await p.locator('#cname').fill('Wren Ashby'); await wait(100);
  await p.waitForSelector('#c-next'); await hit('#c-next');
  await p.waitForSelector('.classlist button'); await hit('.classlist button'); await wait(200);
  await p.waitForSelector('#c-next'); await hit('#c-next'); await wait(150);
  await hit('#c-next'); await wait(300);
  for (let i = 0; i < 20 && !(await p.locator('#c-go').count()); i++) {
    const c = p.locator('#create-panel .list button').first();
    if (await c.count()) await c.dispatchEvent('click'); else await hit('#c-next');
    await wait(250);
  }
  await p.waitForSelector('#c-go'); await hit('#c-go'); await wait(900);
  const skip = p.locator('#btn-intro-skip');
  if (await skip.count()) { try { if (await skip.isVisible()) await skip.click(); } catch (e) { /* no intro */ } }
  await p.waitForFunction(() => G.state === 'play' && !!G.maps, null, { timeout: 120000 });
};
