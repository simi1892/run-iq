import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PassDeviceScreen } from "./PassDeviceScreen";

const meta = {
  title: "Komponenten/PassDeviceScreen",
  component: PassDeviceScreen,
  parameters: { layout: "fullscreen" },
  args: { playerName: "Anna", onConfirm: fn() },
} satisfies Meta<typeof PassDeviceScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Gib das Gerät an Anna weiter" }),
    ).toBeInTheDocument();

    const button = canvas.getByRole("button", { name: "Ich bin Anna – los geht's" });
    await userEvent.click(button);
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);

    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onConfirm).toHaveBeenCalledTimes(2);

    // Only the prompt and the button: no card content of any kind.
    await expect(canvasElement.querySelector("article")).toBeNull();
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
  },
};

export const MitRundenhinweis: Story = {
  name: "Mit Rundenhinweis",
  args: { message: "Die Gedächtnisrunde beginnt" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const message = canvas.getByText("Die Gedächtnisrunde beginnt");
    const prompt = canvas.getByRole("heading", { name: "Gib das Gerät an Anna weiter" });
    await expect(
      message.compareDocumentPosition(prompt) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    await expect(message.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      prompt.getBoundingClientRect().top,
    );
  },
};

export const LangerName: Story = {
  name: "Langer Name",
  args: { playerName: "Annemarie Gutknecht" },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", {
        name: "Ich bin Annemarie Gutknecht – los geht's",
      }),
    ).toBeInTheDocument();
  },
};
