import { describe, expect, it } from "vitest";
import { canShowOnScreen, createBenchStore, hasReached } from "./bench";

const stepIds = ["clear", "fetch", "parse", "paint", "js"];
const make = () => createBenchStore({ stepIds, openOnStep: "paint", screenFromStep: "paint" });

describe("bench store", () => {
  it("opens on the configured step", () => {
    expect(make().getState().buildStep).toBe(3);
  });

  it("rejects step ids the figure doesn't have", () => {
    expect(() => createBenchStore({ stepIds, openOnStep: "nope" })).toThrow(/Unknown build step "nope"/);
  });

  it("only allows the on-screen view once the page is painted", () => {
    const store = make();
    store.getState().setBuildStep(1);
    store.getState().toggleOnScreen();
    expect(store.getState().onScreen).toBe(false);

    store.getState().setBuildStep(3);
    store.getState().toggleOnScreen();
    expect(store.getState().onScreen).toBe(true);
  });

  it("takes the page off screen when the build rewinds before paint", () => {
    const store = make();
    store.getState().toggleOnScreen();
    store.getState().setBuildStep(4);
    expect(store.getState().onScreen).toBe(true);

    store.getState().setBuildStep(2);
    expect(store.getState().onScreen).toBe(false);
  });

  it("treats exploded and on-screen as separate camera views", () => {
    const store = make();
    store.getState().toggleExploded();
    store.getState().toggleOnScreen();
    expect(store.getState()).toMatchObject({ onScreen: true, exploded: false });

    store.getState().toggleExploded();
    expect(store.getState()).toMatchObject({ onScreen: false, exploded: true });
  });

  it("closes the inspected layer when going on screen", () => {
    const store = make();
    store.getState().setActiveLayer("dom");
    store.getState().toggleOnScreen();
    expect(store.getState().activeLayerId).toBeNull();
  });

  it("restarts the flash on every edit but ignores empty ones", () => {
    const store = make();
    store.getState().flash(["dom"]);
    store.getState().flash(["dom"]);
    expect(store.getState().pulse).toEqual({ layers: ["dom"], n: 2 });

    store.getState().flash([]);
    expect(store.getState().pulse.n).toBe(2);
  });

  it("never offers the on-screen view to figures without one", () => {
    const store = createBenchStore({ stepIds, openOnStep: "js" });
    expect(canShowOnScreen(store.getState())).toBe(false);
  });

  it("knows which steps have run", () => {
    const state = make().getState();
    expect(hasReached(state, "parse")).toBe(true);
    expect(hasReached(state, "js")).toBe(false);
  });
});
