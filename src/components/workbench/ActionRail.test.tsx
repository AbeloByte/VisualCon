import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { browserChassis as figure } from "@/figures/browser/content";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { BenchProvider } from "@/store/BenchProvider";
import { useSettings } from "@/store/settings";
import { ActionRail } from "./ActionRail";
import { Hud } from "./Hud";
import { LensSwitch } from "./LensSwitch";

function renderBench() {
  const config = { stepIds: figure.steps.map((s) => s.id), openOnStep: figure.openOnStep, screenFromStep: figure.screenFromStep };
  return render(
    <TooltipProvider>
      <BenchProvider config={config}>
        <Hud steps={figure.steps} />
        <ActionRail steps={figure.steps} onScreenCaption={figure.onScreenCaption} />
        <LensSwitch />
      </BenchProvider>
    </TooltipProvider>,
  );
}

const reading = (label: string) => within(screen.getByText(label).parentElement!).getByRole("definition");

describe("build steps drive the readout and caption", () => {
  beforeEach(() => useSettings.setState({ lens: "code" }));

  it("opens fully built", () => {
    renderBench();
    expect(reading("Layers")).toHaveTextContent("5/5");
    expect(reading("Status")).toHaveTextContent("PAINTED");
  });

  it("rewinds the bench to the clicked step", async () => {
    renderBench();
    await userEvent.click(screen.getByRole("button", { name: /Parse to DOM/ }));

    expect(reading("Layers")).toHaveTextContent("2/5");
    expect(reading("Status")).toHaveTextContent("PARSING");
    // The old caption fades out before the new one fades in.
    expect(await screen.findByText(/every tag becomes a node/)).toBeInTheDocument();
  });

  it("disables the on-screen view until the page is painted again", async () => {
    renderBench();
    const onScreen = screen.getByRole("button", { name: "View on screen" });
    expect(onScreen).toHaveAttribute("aria-disabled", "false");

    await userEvent.click(screen.getByRole("button", { name: /Fetch HTML/ }));
    expect(onScreen).toHaveAttribute("aria-disabled", "true");

    // Still focusable (so its tooltip can explain why), but clicking does nothing.
    await userEvent.click(onScreen);
    expect(onScreen).toHaveAttribute("aria-pressed", "false");
  });

  it("moves between lens options with the arrow keys", async () => {
    renderBench();
    await userEvent.click(screen.getByRole("radio", { name: "code" }));
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "vibe" })).toHaveFocus();
  });

  it("retells the caption in the vibe lens", async () => {
    renderBench();
    await userEvent.click(screen.getByRole("radio", { name: "vibe" }));
    expect(await screen.findByText(/house is ready to show/)).toBeInTheDocument();
  });
});
