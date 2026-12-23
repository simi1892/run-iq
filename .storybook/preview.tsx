import type { Preview } from "@storybook/react-vite";
import "../src/design-system/global.css";
import { expectNoHorizontalOverflow, expectTapTargets } from "./checks";

const preview: Preview = {
  parameters: {
    layout: "padded",
    a11y: {
      test: "error",
      options: {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      },
    },
    viewport: {
      options: {
        phoneSmall: { name: "Telefon 320", styles: { width: "320px", height: "568px" } },
        phone: { name: "Telefon 390", styles: { width: "390px", height: "844px" } },
        tablet: { name: "Tablet 768", styles: { width: "768px", height: "1024px" } },
        desktop: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" } },
      },
    },
    controls: { expanded: true },
  },
  beforeEach: () => {
    document.documentElement.lang = "de-CH";
  },
  afterEach: ({ canvasElement }) => {
    expectNoHorizontalOverflow();
    expectTapTargets(canvasElement);
  },
};

export default preview;
