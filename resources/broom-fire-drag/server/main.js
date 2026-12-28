// One custom broom, made with Broom Maker: hands it out, and gives its rider the speed, boost, trail and light it was made with.
// The numbers it was made with are in broom.js. What an admin changes in the game is kept in data/settings.json.
//
// A new broom (BROOM.fresh) stands next to the game's own ones: all new brooms ride on the same unseen carrier, the game's House Broom, and which of them a
// player gets on is written on the player, under SPOT, where the scripts of every new broom can read it. The model is put under the rider by client/main.js.
const fs = require("fs");
const path = require("path");
const BROOM = require("./broom.js");

const KINDS = BROOM.brooms, FIRST = Object.values(KINDS)[0];   // one for each house: item, model, trail and pull-out of its own
const ID = BROOM.id;                                         // also the name of the chat command
const KEPT = path.join(__dirname, "..", "data", "settings.json");
const SLIDERS = {
  speed: { title: "Speed", low: 0.25, high: 3, step: 0.05 },
  boostSpeed: { title: "Boost speed", low: 0.25, high: 3, step: 0.05 },
  linger: { title: "Glide after a boost (seconds)", low: 0, high: 10, step: 0.5 },
  recharge: { title: "Boost refill each second", low: 0, high: 1, step: 0.01 },
  trail: { title: "Size of the trail", low: 0, high: 3, step: 0.1 },
  ...(FIRST.pull && { pull: { title: "Size of the pull-out effect", low: 0, high: 3, step: 0.1 } }),
  ...(BROOM.fresh && {
    up: { title: "Broom higher or lower (cm)", low: -40, high: 40, step: 0.5 },
    along: { title: "Broom ahead or back (cm)", low: -60, high: 60, step: 1 },
    tilt: { title: "Nose up or down (degrees)", low: -30, high: 30, step: 1 },
    size: { title: "Size of the broom", low: 0.5, high: 1.5, step: 0.01 },
  }),
};
const OWN = { speed: BROOM.speed, boostSpeed: BROOM.boostSpeed, linger: BROOM.linger, recharge: BROOM.recharge, trail: 1, pull: 1, up: 0, along: 0, tilt: 0, size: 1 };
const SPOT = "broom-maker:broom";
const DRAW_CM = 30000;
const FADE_MS = 250;
const SILENCE_MS = 7000;                                     // a rider who stops reporting gets their normal speed back
const riders = new Map();
let changed = {};
try { changed = JSON.parse(fs.readFileSync(KEPT, "utf8")); } catch { /* nothing was changed yet */ }

const log = (text) => console.log(`[${BROOM.name}] ${text}`);
const now = () => ({ ...OWN, ...changed });
const send = (player, name, payload = {}) => player.emit(`${ID}:${name}`, JSON.stringify(payload));

// ---- the item in fh-inventory. With that script running, only who has the item in the broom slot rides this broom.
// Without it, or with a version whose broom slot takes no custom brooms, everybody may ride, and picks the colour with the command.
const picked = new Map();                                    // player id -> the colour they asked for
const worn = new Map();                                      // player id -> the custom broom in their slot
const lent = new Map();                                      // player id -> when the carrier was last given
let found;                                                   // looked up once: every look-up is a line in the server's log
const bag = () => {
  if (found === undefined) try { const it = Imports.get("fh-inventory").inventory; found = it?.wornBroom ? it : null; } catch { found = null; }
  return found;
};
const kindOf = (player) => (Object.hasOwn(KINDS, worn.get(player.id) ?? "") ? KINDS[worn.get(player.id)] : null);
const owns = (player) => !bag() || kindOf(player) !== null;
const theirs = (player) => kindOf(player) ?? (bag() ? null : picked.get(player.id)) ?? FIRST;
function register() {
  for (const { bag: item } of Object.values(KINDS)) {
    try { bag()?.registerItem({ ...item, broom: BROOM.item, usable: false, consumable: false }); }
    catch (error) { console.warn(`[${BROOM.name}] the item ${item.name} was not registered: ${error.message}`); }
  }
}
function wear(player, name) {
  if (name) worn.set(player.id, name); else worn.delete(player.id);
  if (!player.connected) return;
  if (owns(player)) { choose(player); give(player); }
  else {
    lent.delete(player.id);
    if (BROOM.fresh && player.state.get(SPOT) === ID) player.state.remove(SPOT);
    bag()?.returnBroom?.(player, BROOM.item).catch(() => {});   // a House Broom of their own is no loan, and stays
  }
  tell(player);
  settle(rider(player));
}
const look = (player) => bag()?.wornBroom?.(player).then((name) => wear(player, name)).catch(() => {});   // no character yet
Events.on("fh-inventory:broomChanged", (player, name) => { if (player) wear(player, name); });
const isAdmin = (player) => BROOM.admins.includes(player.accountId) || (BROOM.localAdmin && /^(127\.|::1$|::ffff:127\.)/.test(player.ip ?? ""));

function rider(player) {
  let state = riders.get(player.id);
  if (!state) riders.set(player.id, state = { player, riding: false, kind: null, turbo: false, on: false, here: false, fade: null, heard: 0, burst: 0, called: 0, light: null, fx: { flight: [], turbo: [] } });
  return state;
}

// ---- which of the new brooms a player rides
const mine = (player) => owns(player) && (!BROOM.fresh || player.state.get(SPOT) === ID);
function choose(player) {
  if (BROOM.fresh && owns(player) && !mine(player)) player.state.set(SPOT, ID, { scope: "server" });
}

// ---- owning it
function give(player) {
  if (!owns(player)) return;
  if (BROOM.fresh && !player.state.has(SPOT)) choose(player);
  if (player.inventory.has(BROOM.item) || Date.now() - (lent.get(player.id) ?? 0) < 5000) return;
  lent.set(player.id, Date.now());
  send(player, "quiet");
  if (bag()?.lendBroom) return void bag().lendBroom(player, BROOM.item).catch((error) => console.warn(`[${BROOM.name}] no broom to fly on for ${player.nickname}: ${error.message}`));
  player.inventory.give(BROOM.item, 1, {}, (error) => {
    if (error) console.warn(`[${BROOM.name}] could not give it to ${player.nickname}: ${error.code} ${error.message}`);
    else log(`${player.nickname} has it`);
  });
}

// Under a new broom flies the game's House Broom, unseen. Who rides a House Broom of their own gets its real look back, in the colours of their house.
const HOUSE = "/Game/RiggedObjects/Props/FlyingBroom/HouseBroom/";
const HOUSE_COLOURS = { Gryffindor: "Gryffindor", Hufflepuff: "HufflePuff", Ravenclaw: "Ravenclaw", Slytherin: "slytherin" };
function plain(player) {
  if (!BROOM.fresh || player.state.has(SPOT)) return null;   // they ride one of the new brooms
  const colours = `MI_HouseBroom_${HOUSE_COLOURS[player.house] ?? HOUSE_COLOURS.Gryffindor}`, paint = `${HOUSE}Materials/${colours}.${colours}`;
  return { model: `${HOUSE}SK_HouseBroom.SK_HouseBroom`, materials: { 0: paint, 2: paint }, socket: BROOM.fresh.socket, seat: BROOM.fresh.seat, move: "none", up: 0, along: 0, tilt: 0, size: 1 };
}

function tell(player) {
  const { recharge, up, along, tilt, size } = now();
  send(player, "settings", { item: BROOM.item, name: theirs(player).bag.label, recharge, mine: mine(player), plain: plain(player), fresh: BROOM.fresh ? { ...BROOM.fresh, model: theirs(player).model, up, along, tilt, size } : null });
}

// ---- trail and light, only while somebody rides it
function clear(state, group) {
  for (const effect of state.fx[group]) effect.destroy();
  state.fx[group] = [];
}

function lay(state, group) {
  const { player } = state, size = now().trail;
  clear(state, group);
  if (size <= 0) return;
  const { x, y, z, areaId } = player.location() ?? {}, here = [x, y, z].every(Number.isFinite) && { x, y, z };   // or a band of light would reach here from the middle of the map
  for (const [i, layer] of theirs(player)[group].entries()) {
    try {
      const effect = Fx.create(`${ID}:${group}:${i}:${player.id}`, layer.path, { ...here, scale: layer.scale * size, drawDistance: DRAW_CM });
      if (!effect) continue;
      effect.setVirtualWorld(player.virtualWorld, areaId);
      effect.attachTo(player, layer.at);
      state.fx[group].push(effect);
    } catch (error) {
      console.warn(`[${BROOM.name}] the game refused ${layer.path}: ${error.message}`);
    }
  }
}

function shine(state, share) {
  const { light } = BROOM;
  if (!light) return;
  const intensity = light.low + (light.high - light.low) * share;
  if (state.light) return void state.light.set({ intensity });
  try {
    state.light = Light.create(`${ID}:light:${state.player.id}`, "point", { color: light.color, intensity, radius: light.radius, drawDistance: 15000, fadeRange: 2000, shadows: false }) ?? null;
    state.light?.setVirtualWorld(state.player.virtualWorld, state.player.location()?.areaId);
    state.light?.attachTo(state.player, light.at);
  } catch (error) {
    console.warn(`[${BROOM.name}] no light: ${error.message}`);
  }
}

// ---- what it comes out of
function burst(state) {
  const { player } = state, { pull } = theirs(player), size = now().pull, { x, y, z, areaId } = player.location() ?? {};
  if (!pull || size <= 0 || Date.now() - state.burst < 900 || ![x, y, z].every(Number.isFinite)) return;
  state.burst = Date.now();
  try {
    Fx.create(`${ID}:pull:${player.id}`, pull.path, { x, y, z, scale: pull.scale * size, ttl: pull.seconds, drawDistance: DRAW_CM })?.setVirtualWorld(player.virtualWorld, areaId);
    if (pull.sound) Audio.playSoundOnPlayer(player, pull.sound, { range: 5000, duration: Math.max(2, pull.seconds) });
    const flash = Light.create(`${ID}:flash:${player.id}`, "point", { x, y, z, color: pull.light, intensity: 90 * size, radius: 900, drawDistance: 15000, fadeRange: 2000, shadows: false, ttl: 2 });
    flash?.setVirtualWorld(player.virtualWorld, areaId);
    let left = 1;
    const dim = setInterval(() => {
      left -= 0.17;
      if (left > 0) flash?.set({ intensity: 90 * size * left * left });
      else { clearInterval(dim); flash?.destroy(); }
    }, 80);
  } catch (error) {
    console.warn(`[${BROOM.name}] the game refused ${pull.path}: ${error.message}`);
  }
}

// ---- riding
function start(state) {
  state.riding = true;
  state.kind = theirs(state.player);
  state.player.setBroomUpgradeTier(3);
  state.player.setBroomSpeedMultiplier(now().speed);
  lay(state, "flight");
  shine(state, 0);
}

function boost(state) {
  const still = state.fade !== null;                         // the last boost has not faded yet, so its trail is still there
  clearInterval(state.fade);
  state.fade = null;
  state.turbo = true;
  state.player.setBroomSpeedMultiplier(now().boostSpeed);
  shine(state, 1);
  if (!still) lay(state, "turbo");
}

// After a boost, speed, trail and light fade together instead of stopping dead.
function calm(state) {
  state.turbo = false;
  const { speed, boostSpeed, linger } = now(), steps = Math.max(1, Math.round((linger * 1000) / FADE_MS));
  let step = 0;
  clearInterval(state.fade);
  state.fade = setInterval(() => {
    const left = ++step >= steps ? 0 : 1 - (step / steps) ** 2 * (3 - (2 * step) / steps);
    state.player.setBroomSpeedMultiplier(speed + (boostSpeed - speed) * left);
    shine(state, left);
    if (left > 0) return;
    clearInterval(state.fade);
    state.fade = null;
    clear(state, "turbo");
  }, FADE_MS);
}

function stop(state) {
  clearInterval(state.fade);
  state.fade = null;
  const passedOn = state.on && BROOM.fresh && ![undefined, null, ID].includes(state.player.state.get(SPOT));          // another new broom took over in the air, and its own speed must stay
  if (state.riding && state.player.connected && !passedOn) {
    state.player.setBroomUpgradeTier(null);
    state.player.setBroomSpeedMultiplier(null);
  }
  clear(state, "flight");
  clear(state, "turbo");
  state.light?.destroy();
  state.light = null;
  state.riding = state.turbo = false;
}

Events.onClient(`${ID}:hello`, (player) => {
  tell(player);
  if (owns(player)) player.sendChat(`${BROOM.name}: type /${ID} to get on and off${isAdmin(player) ? `, /${ID} settings to change it` : ""}.`);
});

Events.onClient(`${ID}:ride`, (player, payload) => {
  const state = rider(player);
  if (!payload || typeof payload.riding !== "boolean" || typeof payload.turbo !== "boolean" || Date.now() - state.heard < 40) return;
  state.heard = Date.now();
  const has = player.inventory.has(BROOM.item), here = has && payload.here === true;
  state.on = has && payload.riding;
  if (state.on && BROOM.fresh && !player.state.has(SPOT)) choose(player);
  if (here !== state.here && here) tell(player);              // their house may have changed since
  if (here !== state.here && mine(player) && (here || theirs(player).pull?.away)) burst(state);
  state.here = here;
  if (!settle(state)) return;
  if (payload.turbo && !state.turbo) boost(state);
  else if (!payload.turbo && state.turbo) calm(state);
});

// Starts and stops what belongs to a ride. True while this broom is the one being ridden.
function settle(state) {
  const ride = state.on && mine(state.player);
  if (ride && state.riding && state.kind !== theirs(state.player)) {   // from one colour to another in the air
    stop(state);
    start(state);
    burst(state);
  } else if (ride && !state.riding) start(state);
  else if (!ride && state.riding) stop(state);
  return ride;
}

// Somebody changed to another new broom, perhaps in the air.
if (BROOM.fresh) Events.on("entityStateChange", (entity, key, value) => {
  const player = key === SPOT ? PlayerManager.getAll().find((p) => p.id === entity.id) : null;
  if (!player) return;
  const state = rider(player);
  if (value === undefined && state.on) choose(player);       // the one they were on is gone
  tell(player);
  if (settle(state) && value === ID) burst(state);
});

// The command and the key. A new broom swaps under a rider who is on another one; everything else is up to the client.
function call(player) {
  const state = rider(player), swap = BROOM.fresh && state.on && !mine(player);
  if (Date.now() - state.called < 300) return;
  state.called = Date.now();
  if (!owns(player)) return player.sendChat(`You need a ${FIRST.bag.label} in your broom slot.`);
  choose(player);
  give(player);
  tell(player);
  if (!swap) send(player, "toggle");
}
Events.onClient(`${ID}:call`, call);

// Without the item: in the air the colour changes under the rider, on foot the broom comes in it.
function pick(player, kind) {
  const state = rider(player), flying = state.on && mine(player);
  picked.set(player.id, kind);
  if (!flying) return call(player);
  tell(player);
  settle(state);
}

setInterval(() => {
  for (const state of riders.values()) if (state.riding && Date.now() - state.heard > SILENCE_MS) stop(state);
  if (bag()) for (const player of PlayerManager.getAll()) if (owns(player)) give(player);   // a character's own things may come back after the broom
}, 2000);

// ---- the settings page, for admins
const show = (player) => send(player, "state", { name: BROOM.name, sliders: Object.entries(SLIDERS).map(([key, s]) => ({ key, ...s, value: now()[key], own: OWN[key] })) });

function keep() {
  try {
    fs.mkdirSync(path.dirname(KEPT), { recursive: true });
    fs.writeFileSync(KEPT, JSON.stringify(changed, null, 1));
  } catch (error) {
    console.warn(`[${BROOM.name}] could not save the settings: ${error.message}`);
  }
  for (const state of riders.values()) {
    if (!state.player.connected) continue;
    tell(state.player);
    if (!state.riding) continue;
    if (!state.fade) state.player.setBroomSpeedMultiplier(state.turbo ? now().boostSpeed : now().speed);
  }
}

function change(key, value) {
  const s = Object.hasOwn(SLIDERS, key) ? SLIDERS[key] : null;
  if (!s) return `There is: ${Object.keys(SLIDERS).join(", ")}.`;
  if (!Number.isFinite(value) || value < s.low || value > s.high) return `${key} goes from ${s.low} to ${s.high}.`;
  changed[key] = value;
  keep();
  if (key === "trail") for (const state of riders.values()) if (state.riding) { lay(state, "flight"); if (state.turbo || state.fade) lay(state, "turbo"); }
  return `${s.title}: ${value}`;
}

function reset() {
  changed = {};
  keep();
  for (const state of riders.values()) if (state.riding) lay(state, "flight");
  return `${BROOM.name} is back to how it was made.`;
}

const everyone = (act) => PlayerManager.getAll().forEach(act);
// With the item: one for the admin who asks, never for everyone.
function handOut(player, colour) {
  const kind = colour ? Object.values(KINDS).find((k) => k.colour === colour) : FIRST;
  if (!kind) return Promise.resolve(`There is: ${Object.values(KINDS).map((k) => k.colour).join(", ")}.`);
  if (!bag()) { everyone(give); return Promise.resolve("Everyone here has it now."); }
  return bag().addItem(player, kind.bag.name, 1).then(() => `The ${kind.bag.label} is in your bag.`, (error) => error.message);
}

Events.onClient(`${ID}:admin`, (player, payload) => {
  if (!payload || !isAdmin(player)) return;
  if (payload.act === "open") return show(player);
  if (payload.act === "set") return void change(String(payload.key), Number(payload.value));
  if (payload.act === "reset") send(player, "say", { text: reset() });
  if (payload.act === "give") handOut(player).then((text) => send(player, "say", { text }));
  show(player);
});

Events.on("chatCommand", (player, message, name, args) => {
  if (name.toLowerCase() !== ID) return;
  const [verb = "", key = "", value = ""] = args.map((a) => String(a).toLowerCase());
  if (!verb) return call(player);
  const kind = Object.values(KINDS).find((k) => k.colour === verb);
  if (kind) return bag() ? player.sendChat(`Put the ${kind.bag.label} in your broom slot to fly it.`) : pick(player, kind);
  if (!isAdmin(player)) { log(`${player.nickname} tried /${ID} ${verb}. To allow it, add "${player.accountId}" to admins in server/broom.js`); return player.sendChat("Only an admin can change this broom."); }
  if (verb === "settings") return send(player, "page");
  if (verb === "give") return void handOut(player, key).then((text) => player.sendChat(text));
  if (verb === "reset") return player.sendChat(reset());
  if (verb === "set") return player.sendChat(change(Object.keys(SLIDERS).find((k) => k.toLowerCase() === key) ?? key, Number(value)));
  player.sendChat(`/${ID}, /${ID} settings, /${ID} give <${Object.values(KINDS).map((k) => k.colour).join("|")}>, /${ID} reset, /${ID} set <${Object.keys(SLIDERS).join("|")}> <number>`);
});

// ---- coming and going
Events.on("loadingFinished", (player) => { if (BROOM.giveOnJoin) give(player); });
Events.on("playerDisconnected", (player) => {
  const state = riders.get(player.id);
  if (state) stop(state);
  riders.delete(player.id);
  worn.delete(player.id);
  lent.delete(player.id);
  picked.delete(player.id);
});
Events.on("resourceStart", (resource) => {
  if (resource === "fh-inventory") { found = undefined; register(); everyone(look); }
  if (resource !== BROOM.resource) return;
  if (BROOM.giveOnJoin) everyone(give);
  if (bag()) { register(); everyone(look); }
  log(`ready. In the game: /${ID}`);
});
Events.on("resourceStop", (resource) => {
  if (resource === "fh-inventory") found = undefined;
  if (resource !== BROOM.resource) return;
  for (const state of riders.values()) {
    stop(state);
    state.on = false;
    if (BROOM.fresh && state.player.connected && mine(state.player)) state.player.state.remove(SPOT);   // another new broom may take over
  }
});
