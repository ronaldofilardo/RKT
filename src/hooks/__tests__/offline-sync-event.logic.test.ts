/** @jest-environment jsdom */

import { shouldResyncMatchOnOfflineComplete } from "@/hooks/offline-sync-event.logic";

describe("shouldResyncMatchOnOfflineComplete", () => {
  it("ignora evento quando há ponto em envio (isProcessing=true)", () => {
    const event = new CustomEvent("offline-sync-complete", {
      detail: { type: "point", matchIds: ["m1"] },
    });
    expect(shouldResyncMatchOnOfflineComplete(event, "m1", true)).toBe(false);
  });

  it("ignora evento de sincronização de comentário", () => {
    const event = new CustomEvent("offline-sync-complete", {
      detail: { type: "comment", matchId: "m1" },
    });
    expect(shouldResyncMatchOnOfflineComplete(event, "m1", false)).toBe(false);
  });

  it("ignora evento de outra partida (matchIds)", () => {
    const event = new CustomEvent("offline-sync-complete", {
      detail: { type: "point", matchIds: ["m2", "m3"] },
    });
    expect(shouldResyncMatchOnOfflineComplete(event, "m1", false)).toBe(false);
  });

  it("aceita evento quando matchIds contém a partida atual", () => {
    const event = new CustomEvent("offline-sync-complete", {
      detail: { type: "point", matchIds: ["m1", "m2"] },
    });
    expect(shouldResyncMatchOnOfflineComplete(event, "m1", false)).toBe(true);
  });

  it("ignora finish de outra partida e aceita finish da mesma partida", () => {
    const other = new CustomEvent("offline-sync-complete", {
      detail: { type: "finish", matchId: "m2" },
    });
    const same = new CustomEvent("offline-sync-complete", {
      detail: { type: "finish", matchId: "m1" },
    });
    expect(shouldResyncMatchOnOfflineComplete(other, "m1", false)).toBe(false);
    expect(shouldResyncMatchOnOfflineComplete(same, "m1", false)).toBe(true);
  });

  it("aceita evento legado sem detail quando não está processando", () => {
    const event = new Event("offline-sync-complete");
    expect(shouldResyncMatchOnOfflineComplete(event, "m1", false)).toBe(true);
    expect(shouldResyncMatchOnOfflineComplete(event, "m1", true)).toBe(false);
  });
});
