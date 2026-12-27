/**
 * @jest-environment jsdom
 *
 * Characterization tests — Design Pattern (tokens telemetry-*)
 * Widgets: LiveCountersBar, SetSummaryModal
 */
import React from "react";
import { render } from "@testing-library/react";
import {
  hasSlateOrGrayClass,
  mockLiveCounters,
  mockSetSummaryPoints,
} from "./designPatternTestKit";

describe("LiveCountersBar - Design Pattern (telemetry tokens)", () => {
  it("NAO usa classes slate-* ou gray-*", () => {
    const { LiveCountersBar } = jest.requireActual("@/components/scoring/LiveCountersBar");
    const { container } = render(
      React.createElement(LiveCountersBar, {
        counters: mockLiveCounters,
        player1Name: "Carlos Alcaraz",
        player2Name: "Jannik Sinner",
      }),
    );
    expect(hasSlateOrGrayClass(container)).toBe(false);
  });

  it("usa tokens bg-telemetry-card e text-telemetry-*", () => {
    const { LiveCountersBar } = jest.requireActual("@/components/scoring/LiveCountersBar");
    const { container } = render(
      React.createElement(LiveCountersBar, {
        counters: mockLiveCounters,
        player1Name: "Carlos Alcaraz",
        player2Name: "Jannik Sinner",
      }),
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain("bg-telemetry-card");
    expect(container.querySelector(".text-telemetry-text-primary")).toBeTruthy();
    expect(container.querySelector(".text-telemetry-text-muted")).toBeTruthy();
  });
});

describe("SetSummaryModal - Design Pattern (telemetry tokens)", () => {
  it("NAO usa classes slate-* ou gray-*", () => {
    const { SetSummaryModal } = jest.requireActual("@/components/scoring/SetSummaryModal");
    const { container } = render(
      React.createElement(SetSummaryModal, {
        isOpen: true,
        onClose: jest.fn(),
        timelinePoints: mockSetSummaryPoints,
        player1Name: "Carlos Alcaraz",
        player2Name: "Jannik Sinner",
        completedSetsCount: 1,
      }),
    );
    expect(hasSlateOrGrayClass(container)).toBe(false);
  });

  it("usa tokens bg-telemetry-elevated e bg-telemetry-card", () => {
    const { SetSummaryModal } = jest.requireActual("@/components/scoring/SetSummaryModal");
    const { container } = render(
      React.createElement(SetSummaryModal, {
        isOpen: true,
        onClose: jest.fn(),
        timelinePoints: mockSetSummaryPoints,
        player1Name: "Carlos Alcaraz",
        player2Name: "Jannik Sinner",
        completedSetsCount: 1,
      }),
    );
    expect(container.querySelector(".bg-telemetry-elevated")).toBeTruthy();
    expect(container.querySelector(".bg-telemetry-card")).toBeTruthy();
    expect(container.querySelector(".text-telemetry-text-primary")).toBeTruthy();
    expect(container.querySelector(".text-telemetry-text-muted")).toBeTruthy();
  });
});
