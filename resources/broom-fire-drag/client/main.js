// Watches whether the player rides this broom, gets them on and off it, and opens its settings page.
const ID = "fire-drag";
const RESOURCE = "broom-fire-drag";
const KEY = "";                                         // to get on and off, empty for none
const LOOK_MS = 100;
const PROP = "bm:fire-drag";
let look = null;                                             // what is held: settings.fresh, or settings.plain on a House Broom of their own
let settings = null;                                         // { item, name, recharge, mine, fresh, plain }
let last = { riding: false, turbo: false, here: false };
let meter = null;
let sinceDrop = 99;                                          // looks since the boost meter last went down
let sentAt = 0;

const tell = (name, payload = {}) => Events.emitServer(`${ID}:${name}`, payload);
const inHand = () => Broom.inventory()?.equippedId ?? null;
const onCreature = () => {
  const mounts = [];
  if (typeof FlyingMount !== "undefined") mounts.push(FlyingMount);
  if (typeof GroundMount !== "undefined") mounts.push(GroundMount);
  for (const mount of mounts) {
    try { if (mount?.isMounted?.() === true || mount?.summoning?.() === true) return true; } catch (_) {}
  }
  return false;
};

Events.on(`${ID}:settings`, (data) => {
  if (!data) return;
  settings = data;
  if (held && held === wanted()) {
    if (settings[held].model !== look.model) { letGo(false); tried = 0; }   // another colour: the watch below brings it
    else look = settings[held];
  }
  if (held && !moving) LocalPlayer.setPropOffset(PROP, place({}));   // an admin moved it
});
Events.on(`${ID}:quiet`, () => LocalPlayer.muteNotifications(10000));

// How a new broom comes out. t runs from 0 to 1. What comes back says where the broom is, seen from its place under the rider:
// x to the left, y ahead, z up, in centimetres; pitch (nose up), yaw and roll (round its own handle) in degrees; size.
const ease = (t) => 1 - (1 - t) ** 3;
const spring = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const MOVES = {
  none: { title: "Just there", seconds: 0, at: () => ({}) },
  grow: { title: "Snaps open", seconds: .45, at: (t) => ({ size: Math.max(.02, spring(t)) }) },
  spin: { title: "Spins in", seconds: .8, at: (t) => ({ size: Math.max(.02, ease(Math.min(1, t * 1.6))), roll: 900 * (1 - ease(t)) }) },
  race: { title: "Races in from behind", seconds: .6, at: (t) => ({ y: -1500 * (1 - ease(t)), z: 60 * (1 - ease(t)), roll: 200 * (1 - ease(t)) }) },
  rise: { title: "Shoots up from below", seconds: .6, at: (t) => ({ z: -450 * (1 - ease(t)), y: -120 * (1 - ease(t)), pitch: 85 * (1 - ease(t)) }) },
  circle: { title: "Circles you first", seconds: 1.2, at: (t) => { const left = 1 - ease(t), a = left * Math.PI * 3; return { x: Math.sin(a) * 260 * left, y: (Math.cos(a) - 1) * 130 * left, z: 40 * left, yaw: a * 57.3, roll: -35 * Math.sin(Math.PI * Math.min(1, t * 1.2)) }; } },
  flip: { title: "Flips over", seconds: .7, at: (t) => ({ size: Math.max(.02, ease(Math.min(1, t * 2))), pitch: -540 * (1 - ease(t)), z: 60 * Math.sin(Math.PI * t) }) },
};
const times = ([a, b, c, d], [x, y, z, w]) => [d * x + a * w + b * z - c * y, d * y - a * z + b * w + c * x, d * z + a * y - b * x + c * w, d * w - a * x - b * y - c * z];
const about = (axis, degrees) => { const h = (degrees * Math.PI) / 360, q = [0, 0, 0, Math.cos(h)]; q[axis] = Math.sin(h); return q; };
const turned = (q, v) => times(times(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]).slice(0, 3);
const turnOf = ({ pitch = 0, yaw = 0, roll = 0 }) => times(times(about(2, yaw), about(0, pitch)), about(1, roll));

// ---- a new broom under its rider. The game flies its House Broom, of which nothing can be seen, and the model is held to the rider where that one is
let held = null;                                             // "fresh" or "plain"
const wanted = () => (settings.mine ? settings.fresh && "fresh" : settings.plain && "plain") || null;
let moving = null;
let refused = false;

// Where to hold it, for the game: the rider's bone lies on its back, so what is up for us is ahead for it.
function place(move) {
  const fresh = look, size = (move.size ?? 1) * fresh.size;
  const turn = times(turnOf(move), about(0, fresh.tilt)), at = turned(turn, [0, fresh.seat[0] * size, fresh.seat[1] * size]);
  const x = at[0] + (move.x ?? 0), y = at[1] + (move.y ?? 0) + fresh.along, z = at[2] + (move.z ?? 0) + fresh.up;
  const [a, b, c, d] = times([Math.SQRT1_2, 0, 0, Math.SQRT1_2], turn), steep = c * a - d * b, deg = 180 / Math.PI;
  const yaw = Math.atan2(2 * (d * c + a * b), 1 - 2 * (b * b + c * c)) * deg;
  if (Math.abs(steep) > 0.4999995) return { x, y: -z, z: y, pitch: Math.sign(steep) * 90, yaw, roll: Math.sign(steep) * yaw - 2 * Math.atan2(a, d) * deg, scale: size };
  return { x, y: -z, z: y, pitch: Math.asin(2 * steep) * deg, yaw, roll: Math.atan2(-2 * (d * a + b * c), 1 - 2 * (a * a + b * b)) * deg, scale: size };
}

function run(seconds, at, done) {
  clearInterval(moving);
  const from = Date.now();
  moving = setInterval(() => {
    const t = seconds > 0 ? Math.min(1, (Date.now() - from) / (seconds * 1000)) : 1;
    LocalPlayer.setPropOffset(PROP, place(at(t)));
    if (t < 1) return;
    clearInterval(moving);
    moving = null;
    done?.();
  }, 16);
}

function hold(kind) {
  look = settings[kind];
  const fresh = look, { name } = settings, move = Object.hasOwn(MOVES, fresh.move) ? MOVES[fresh.move] : MOVES.none;
  held = LocalPlayer.equipProp(fresh.model, { key: PROP, socket: fresh.socket, offset: place(move.at(0)), ...(fresh.materials && { materials: fresh.materials }) }) ? kind : null;
  if (held) return run(move.seconds, move.at);
  if (!refused && kind === "fresh") Game.notify(`${name} cannot be shown yet. Restart your game once: it reads new files when it starts.`);
  refused = true;
}

function letGo(slowly) {
  held = null;
  if (slowly) return run(0.2, (t) => ({ size: Math.max(0.02, 1 - t) }), () => LocalPlayer.clearProp(PROP));
  clearInterval(moving);
  moving = null;
  LocalPlayer.clearProp(PROP);
}

let sat = false;                                             // they were in the saddle, so what comes next is getting off
let tried = 0;

const watch = setInterval(() => {
  if (!settings) return;
  const broom = Broom.state(), creatureMounted = onCreature();
  const mounted = inHand() === settings.item, riding = !creatureMounted && mounted && Boolean(broom.mountSettled), around = !creatureMounted && (riding || (mounted && broom.mountedOrTransitioning === true));
  if (riding) sat = true;
  else if (!around) sat = false;
  const on = riding || (around && !sat), here = settings.mine && on, kind = on ? wanted() : null;
  if (kind && !held && Date.now() - tried > 1000) { tried = Date.now(); hold(kind); }
  else if (held && held !== kind) { tried = 0; letGo(held === "fresh" && !kind); }
  // The game's own word for a boost, or the meter being spent when the game does not say.
  sinceDrop = riding && meter !== null && broom.boost !== null && broom.boost < meter ? 0 : sinceDrop + 1;
  meter = riding ? broom.boost : null;
  const turbo = riding && (broom.turbo === true || sinceDrop < 4);
  if (riding && settings.mine && !turbo && settings.recharge > 0) Broom.addBoost((settings.recharge * LOOK_MS) / 1000);
  const now = Date.now();
  if (riding === last.riding && turbo === last.turbo && here === last.here && !(riding && now - sentAt > 2000)) return;
  tell("ride", { riding, turbo, here });
  last = { riding, turbo, here };
  sentAt = now;
}, LOOK_MS);

// ---- getting on and off
let job = null;

function finish() {
  clearInterval(job);
  job = null;
}

function toggle() {
  if (!settings) return;
  const { item, name } = settings;
  if (Broom.state().mountSettled && inHand() === item) {
    finish();
    if (!Broom.dismount(true)) Game.notify("You cannot land here. Fly lower and try again.");
    return;
  }
  finish();
  let tries = 0;
  job = setInterval(() => {
    if (Broom.state().mountSettled && inHand() === item) return finish();
    if (++tries > 40) {
      finish();
      Game.notify(Broom.canMount() === false ? "Brooms are not allowed here. Go outside." : `${name} did not come. Try again.`);
      return;
    }
    if (inHand() !== item) {                                 // the game only changes brooms on foot
      if (!Broom.isMounted()) Broom.equip(item);
      else if (tries % 8 === 1) Broom.dismount(true);
    } else if (tries % 2 === 1 && !Broom.isMounted()) Broom.mount();
  }, 250);
}

Events.on(`${ID}:toggle`, toggle);
if (KEY) {
  Keybinds.define("ride", { label: "fire drag: on and off", category: "Brooms", key: KEY });
  Events.on("keybindPressed", (id) => { if (id === "ride") tell("call"); });
}

// ---- the settings page
let page = null;
let heard = false;

function close() {
  if (page !== null) Web.destroyView(page);
  page = null;
  heard = false;
}

Events.on(`${ID}:page`, () => {
  if (page !== null) return close();
  const mine = Web.createView(`fw://resources/${RESOURCE}/ui/index.html`, { focus: true, zIndex: 40 });
  page = mine;
  Web.on(mine, "ready", () => { heard = true; tell("admin", { act: "open" }); });
  Web.on(mine, "admin", (data) => tell("admin", data ?? {}));
  Web.on(mine, "close", close);
  setTimeout(() => { if (page === mine && !heard) close(); }, 8000);   // a page that never answers would keep the player's controls
});
Events.on(`${ID}:state`, (state) => { if (page !== null && heard) Web.emit(page, "state", state); });
Events.on(`${ID}:say`, (data) => Game.notify(data.text));
Events.on("browserLoadingFailed", (event) => { if (event.viewId === page) close(); });

Events.on("resourceStop", (resource) => {
  if (resource !== RESOURCE) return;
  clearInterval(watch);
  if (held) letGo(false);
  finish();
  close();
});

tell("hello");
