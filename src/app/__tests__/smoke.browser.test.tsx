import { describe, it } from "vite-plus/test";
import { Screen } from "../../design-system";
import { expectNoA11yViolations, expectNoHorizontalOverflow, expectTapTargets } from "./checks";
import { render } from "./render";

describe("app browser test setup", () => {
  it("renders a design-system screen that passes all checks", async () => {
    render(
      <Screen>
        <h1>Run-IQ</h1>
      </Screen>,
    );
    await expectNoA11yViolations();
    expectNoHorizontalOverflow();
    expectTapTargets();
  });
});
