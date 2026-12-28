const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

class Target {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatch(type, event = {}) {
    event.type = type;
    for (const fn of this.listeners.get(type) || []) fn(event);
  }
}

function setup() {
  const canvas = new Target();
  canvas.setPointerCapture = () => {};
  const win = new Target();
  const calls = [];
  let pointerState = null;
  win.humanALEDesktop = {
    drag: (...args) => calls.push(["drag", ...args]),
    resize: (...args) => calls.push(["resize", ...args])
  };
  win.humanALEAvatar = {
    setPointer: (...args) => { pointerState = args; }
  };
  const source = fs.readFileSync(path.join(__dirname, "..", "public", "desktop-widget.js"), "utf8");
  vm.runInNewContext(source, { window: win, document: { querySelector: () => canvas } });
  return { canvas, win, calls, getPointerState: () => pointerState };
}

test("pointer-follow is neutralized after canvas pointer handling", () => {
  const { canvas, win, getPointerState } = setup();
  // Simulate avatar.js target listener, then bubbling to window.
  canvas.addEventListener("pointermove", () => win.humanALEAvatar.setPointer(0.8, -0.5, true, true));
  const event = { target: canvas, pointerId: 1, screenX: 40, screenY: 50 };
  canvas.dispatch("pointermove", event);
  win.dispatch("pointermove", event);
  assert.deepEqual(getPointerState(), [0, 0, false, false]);
});

test("left-button drag starts, moves, and stops", () => {
  const { canvas, win, calls } = setup();
  const down = { target: canvas, button: 0, isPrimary: true, pointerId: 7, screenX: 100, screenY: 200, preventDefault() {} };
  canvas.dispatch("pointerdown", down);
  win.dispatch("pointermove", { pointerId: 7, screenX: 130, screenY: 240, target: canvas });
  win.dispatch("pointerup", { pointerId: 7, screenX: 130, screenY: 240 });
  assert.deepEqual(calls, [
    ["drag", "start", 100, 200],
    ["drag", "move", 130, 240],
    ["drag", "stop", 130, 240]
  ]);
});

test("non-primary pointer is ignored and cancellation ends active drag", () => {
  const { canvas, win, calls } = setup();
  canvas.dispatch("pointerdown", { target: canvas, button: 2, isPrimary: true, pointerId: 1 });
  assert.equal(calls.length, 0);
  canvas.dispatch("pointerdown", { target: canvas, button: 0, isPrimary: true, pointerId: 2, screenX: 1, screenY: 2, preventDefault() {} });
  win.dispatch("pointercancel", { pointerId: 2 });
  assert.deepEqual(calls.at(-1), ["drag", "stop", 0, 0]);
});

test("Ctrl plus/minus resize shortcuts remain wired", () => {
  const { win, calls } = setup();
  let prevented = 0;
  win.dispatch("keydown", { ctrlKey: true, key: "+", preventDefault() { prevented++; } });
  win.dispatch("keydown", { ctrlKey: true, key: "-", preventDefault() { prevented++; } });
  assert.deepEqual(calls, [["resize", 1], ["resize", -1]]);
  assert.equal(prevented, 2);
});
