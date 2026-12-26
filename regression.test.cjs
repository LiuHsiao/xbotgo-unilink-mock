// Run with node --test regression.test.cjs. No network, account or payment services.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function fixture(route, account) {
  const location = new URL(route, 'http://localhost/');
  const window = { location, localStorage: { getItem: () => null, setItem() {} } };
  const document = { body: { dataset: {} }, querySelector: () => null, querySelectorAll: () => [] };
  const ctx = vm.createContext({ window, document, location, URL, URLSearchParams, console, account });
  const run = source => vm.runInContext(source, ctx);
  for (const name of ['data.js', 'app.js']) {
    run(fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\ninit\(\);\s*$/, ''));
  }
  run(`prepareMatch(); loadPersonal(); applySeedClaims();
       showToast = () => {};
       if (account) personal.session = { ...resolveAccountIdentity(account + "@example.com"), channel: "email" };`);
  return run;
}

test('U14 links share one identity and never grant membership to another account', () => {
  for (const id of ['team-falcons-7360', 'team-falcons-u14']) {
    const route = '/team/' + id + '/';
    const owner = fixture(route, 'owner.falcons7360');
    assert.equal(owner('teamInfo.shortCode'), '7360');
    assert.equal(owner('teamAccessState(routeId).allowed'), true);
    assert.equal(fixture(route, 'viewer.falcons')('teamAccessState(routeId).allowed'), false);
  }
  assert.equal(fixture('/team/team-lions/')('teamInfo.shortCode'), '2031');
  assert.equal(fixture('/team/unknown/')('linkUnavailable'), true);
});

test('changing a contact preserves one receipt per parent and one roster entry', () => {
  const run = fixture('/game/a41f2c7b/');
  run(`finishCheckinForm = () => {}; saveState = () => {};
       const register = (value, id) => applyRegistration(match.roster[0],
         { value, channel: "email", masked: "***" }, Boolean(id), id);
       const a = register("a@example.com"), b = register("b@example.com");
       register("a@example.com");`);
  assert.equal(run('register("b@example.com", a.id)'), null);
  assert.equal(run('register("c@example.com", a.id).id === a.id'), true);
  assert.equal(run('register("c@example.com").id === a.id'), true);
  assert.equal(run('Object.keys(state.receipts).length'), 2);
  assert.equal(run('Object.keys(state.checkedIn).length'), 1);
  assert.equal(run('b.contact'), 'b@example.com');
  assert.equal(run('register("a@example.com").id === a.id'), false);
});

test('family starts with authorized players only and can browse others', () => {
  const run = fixture('/game/edb8da05/', 'parent.family');
  const html = run('const host = {}; renderPersonalHost(host, false); host.innerHTML');
  assert.match(html, /Leo/);
  assert.match(html, /Noah/);
  assert.doesNotMatch(html, /Ryan/);
  assert.match(run('personalUI.browsing = true; renderPersonalHost(host, false); host.innerHTML'), /Ryan/);
});

test('a free preview does not unlock the second clip', () => {
  const run = fixture('/game/edb8da05/', 'parent.leo');
  assert.match(run('const host = {}; renderPersonalHost(host, false); host.innerHTML'), /trial-confirm/);
  run('handleTrialConfirm()');
  assert.equal(run('clipAccessState("edb8-leo-1", match.code).allowed'), true);
  assert.equal(run('clipAccessState("edb8-leo-2", match.code).allowed'), false);
});

test('personal-only access does not imply replay access and disappears on revocation', () => {
  const run = fixture('/game/7f3a9c21/', 'sam.guardian');
  assert.equal(run('hasRecapAccess(match)'), false);
  assert.equal(run('hasPersonalOnlyContent(currentAccount())'), true);
  run('personal.claims.forEach(claim => { claim.status = "revoked"; })');
  assert.equal(run('hasPersonalOnlyContent(currentAccount())'), false);
});

test('schedule access does not imply live video access', () => {
  const run = fixture('/team/team-falcons/', 'viewer.falcons');
  const card = run('teamLiveCard(teamGames(teamInfo.id).live[0])');
  assert.doesNotMatch(card, /Reconnecting|Watch live|href=/);
  assert.match(card, /switch-account/);
  const route = '/game/c72e9b41/';
  assert.equal(fixture(route, 'viewer.falcons')('liveStreamState()'), 'restricted');
  assert.equal(fixture(route, 'live.viewer')('liveStreamState()'), 'down');
});
