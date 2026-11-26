// Runs before the unit tests.
// Since Node 25, Node has its own localStorage, which is undefined unless started with
// --localstorage-file, and it hides the one from jsdom (the browser environment of the tests).
declare const jsdom: { window: Window };

Object.defineProperty(globalThis, 'localStorage', {
  value: jsdom.window.localStorage,
  configurable: true,
});
