// @vitest-environment jsdom
import { samples } from "../src/lib/sampleData";
import { expect, it, vi, afterEach } from "vitest";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import App from "../src/app/Workbench";
import { hqEvent } from "../src/app/HqControls";
vi.mock("../src/app/HqControls", () => ({ hqEvent: vi.fn() }));
const root = createRoot(
  document.body.appendChild(document.createElement("div")),
);
vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
async function click(text: string) {
  const button = Array.from(document.querySelectorAll("button")).find(
    (b) => b.textContent?.trim() === text,
  )!;
  await act(async () => {
    button.click();
    await vi.dynamicImportSettled();
  });
}
it("records one displayed preview independently of repeated downloads", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  URL.createObjectURL = () => "blob:fixture";
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  await act(async () => root.render(createElement(App)));
  await click("Load Sample Dataset");
  expect(vi.mocked(hqEvent).mock.calls.flat()).toEqual(["sample", "result"]);
  await click("Download Pick List CSV");
  await click("Download Pick List CSV");
  expect(vi.mocked(hqEvent).mock.calls.flat()).toEqual([
    "sample",
    "result",
    "export",
    "export",
  ]);
  vi.mocked(hqEvent).mockClear();
  const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
  async function load(content: string) {
    const file = new File([content], "orders.csv");
    Object.defineProperty(input, "files", {
      configurable: true,
      value: [file],
    });
    await act(async () => {
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise<void>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve();
        reader.readAsText(file);
      });
    });
  }
  await load("invalid");
  expect(document.body.textContent).toContain("Invalid file");
  expect(hqEvent).not.toHaveBeenCalled();
  await load(samples[0]);
  expect(vi.mocked(hqEvent).mock.calls.flat()).toEqual(["import", "result"]);
});
