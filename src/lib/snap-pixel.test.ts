import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";
import { REJUVERA_SNAP_PIXEL_ID } from "./snap-integration.ts";
import { buildSnapSignUpEvent } from "./snap-capi.ts";
function harness({ ready = true, optOut = false, userAgent = "" } = {}) {
  const calls: unknown[][] = [];
  const timers: Array<() => void> = [];
  const listeners = new Map<string, () => void>();
  const window: {
    snaptr: ((...args: unknown[]) => void) | undefined;
    setTimeout: (fn: () => void) => number;
    clearTimeout: (id: number) => void;
    location: { pathname: string };
  } = {
    snaptr: ready
      ? (...args: unknown[]) => {
          calls.push(args);
        }
      : undefined,
    setTimeout: (fn: () => void) => timers.push(fn),
    clearTimeout: () => {},
    location: { pathname: "/doctors" },
  };
  const exports = {} as {
    fireSnapSignUp: (id: string) => void;
    fireSnapRoutePageView: (path: string) => () => void;
  };
  const source = readFileSync(
    new URL("./snap-pixel.ts", import.meta.url),
    "utf8",
  );
  vm.runInNewContext(
    ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS },
    }).outputText,
    {
      exports,
      window,
      document: {
        addEventListener: (type: string, fn: () => void) =>
          listeners.set(type, fn),
        removeEventListener: (type: string) => listeners.delete(type),
      },
      navigator: { globalPrivacyControl: optOut, userAgent },
      require: () => ({ REJUVERA_SNAP_PIXEL_ID }),
    },
  );
  return {
    calls,
    timers,
    listeners,
    window,
    fire: exports.fireSnapSignUp,
    view: exports.fireSnapRoutePageView,
  };
}
test("a saved event targets this pixel once with generic form metadata", () => {
  const h = harness();
  h.fire("rv_snap_saved");
  h.fire("rv_snap_saved");
  h.fire("rv_snap_other");
  assert.equal(h.calls.length, 2);
  assert.equal(
    JSON.stringify(h.calls[0]),
    JSON.stringify([
      "track",
      REJUVERA_SNAP_PIXEL_ID,
      "SIGN_UP",
      {
        client_dedup_id: "rv_snap_saved",
        sign_up_method: "web_form",
        success: true,
      },
    ]),
  );
});
test("only reported mobile OS versions are sent, without the device model", () => {
  for (const [userAgent, version] of [
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_2_1 like Mac OS X)", "18.2.1"],
    ["Mozilla/5.0 (iPad; CPU OS 17_6) AppleWebKit/605.1.15", "17.6"],
    ["Mozilla/5.0 (iPhone; iPhone OS 18.3.1) Mobile", "18.3.1"],
    ["Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/TEST)", "14"],
    ["Mozilla/5.0 (Linux; Android 10; K) Chrome/130.0.0.0", undefined],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", undefined],
  ] as const) {
    const h = harness({ userAgent });
    h.fire("saved");
    const fields = h.calls[0]![3] as Record<string, unknown>;
    assert.equal(fields.os_version, version);
    assert.doesNotMatch(JSON.stringify(fields), /Mozilla|Pixel 7|Windows NT/);
  }
});
test("GTM startup retries cannot schedule duplicate lead events", () => {
  const h = harness({ ready: false });
  h.fire("saved");
  h.fire("saved");
  assert.equal(h.timers.length, 1);
  for (let i = 0; i < 25; i++) h.timers.shift()!();
  h.window.snaptr = (...args) => h.calls.push(args);
  h.timers.shift()!();
  h.fire("saved");
  assert.equal(h.calls.length, 1);
});
test("a fast exit after GTM starts dispatches before the first retry and never duplicates", () => {
  for (const event of ["load", "visibilitychange"]) {
    const h = harness({ ready: false });
    h.fire("rv_snap_saved");
    h.window.snaptr = (...args) => h.calls.push(args);
    h.listeners.get(event)?.();
    assert.equal(h.calls.length, 1);
    assert.equal(h.listeners.size, 0);
    h.timers.shift()?.();
    assert.equal(h.calls.length, 1);
  }
});
test("a slow tag load after polling still delivers once and leaves no active listeners", () => {
  const h = harness({ ready: false });
  h.fire("slow");
  for (let i = 0; i < 45; i++) h.timers.shift()!();
  h.window.snaptr = (...args) => h.calls.push(args);
  h.listeners.get("load")?.();
  h.timers.shift()?.();
  assert.equal(h.calls.length, 1);
  assert.equal(h.listeners.size, 0);
});

test("a permanently unavailable SDK releases the saved event after the final grace period", () => {
  const h = harness({ ready: false });
  h.fire("blocked");
  for (let i = 0; i < 50 && h.timers.length; i++) h.timers.shift()!();
  assert.equal(h.timers.length, 0);
  assert.equal(h.listeners.size, 0);
  assert.equal(h.calls.length, 0);
});

test("delayed Pixel and server signup share one event ID without forwarding the page", () => {
  const h = harness({ ready: false });
  const dedupId = "rv_snap_saved_1";
  const server = buildSnapSignUpEvent({ dedupId });
  h.fire(dedupId);
  h.window.snaptr = (...args) => h.calls.push(args);
  h.listeners.get("load")?.();
  h.timers.shift()?.();
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0]![2], server.event_name);
  assert.equal(
    (h.calls[0]![3] as Record<string, unknown>).client_dedup_id,
    server.event_id,
  );
  assert.doesNotMatch(JSON.stringify([h.calls, server]), /doctors/);
});

for (const [ticks, trigger] of [
  [0, "load"],
  [1, "timer"],
  [24, "visibilitychange"],
  [45, "load"],
] as const) {
  test(`navigation before SDK readiness cancels signup on ${trigger} after ${ticks} ticks`, () => {
    const h = harness({ ready: false });
    h.fire("slow-navigation");
    for (let i = 0; i < ticks; i++) h.timers.shift()!();
    h.window.location.pathname = "/services";
    h.window.snaptr = (...args) => h.calls.push(args);
    if (trigger === "timer") h.timers.shift()!();
    else h.listeners.get(trigger)?.();
    assert.equal(h.calls.length, 0);
    assert.equal(h.listeners.size, 0);
  });
}

test("a delayed signup cannot fire from a patient page", () => {
  const h = harness({ ready: false });
  h.fire("rv_snap_saved");
  h.window.location.pathname = "/portal/account";
  h.window.snaptr = (...args) => h.calls.push(args);
  h.timers.shift()?.();
  assert.equal(h.calls.length, 0);
  assert.equal(h.listeners.size, 0);
});
test("opt out and missing IDs never emit conversions", () => {
  const h = harness({ optOut: true });
  h.fire("saved");
  h.fire("");
  assert.equal(h.calls.length, 0);
});

test("public route view targets the configured asset without signup or medical fields", () => {
  const h = harness();
  h.view("/doctors");
  assert.equal(
    JSON.stringify(h.calls),
    JSON.stringify([["track", REJUVERA_SNAP_PIXEL_ID, "PAGE_VIEW"]]),
  );
});

test("outdated/canceled routes, private routes and opt-outs emit no page views", () => {
  const h = harness({ ready: false });
  const cancel = h.view("/doctors");
  cancel();
  h.window.snaptr = (...args) => h.calls.push(args);
  h.timers.shift()!();
  h.view("/services");
  for (const path of [
    "/admin",
    "/admin/settings",
    "/login",
    "/patient-login",
    "/portal",
    "/api/health",
  ]) {
    h.window.location.pathname = path;
    h.view(path);
  }
  assert.equal(h.calls.length, 0);
  const privateVisitor = harness({ optOut: true });
  privateVisitor.view("/doctors");
  assert.equal(privateVisitor.calls.length, 0);
});

test("SDK failure never escapes into a saved lead or navigation", () => {
  const h = harness();
  h.window.snaptr = () => {
    throw Error("SDK unavailable");
  };
  assert.doesNotThrow(() => h.fire("saved"));
  assert.doesNotThrow(() => h.view("/doctors"));
});
