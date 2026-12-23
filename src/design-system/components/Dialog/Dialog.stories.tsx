import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../Button/Button";
import { Dialog, type DialogProps } from "./Dialog";

/** Opens the dialog from a trigger button and closes it on every action or dismissal. */
function WithTrigger(props: DialogProps) {
  const [open, setOpen] = useState(false);
  const close = (callback?: () => void) => () => {
    callback?.();
    setOpen(false);
  };
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Dialog öffnen
      </Button>
      <Dialog
        {...props}
        open={open}
        primaryAction={{ ...props.primaryAction, onClick: close(props.primaryAction.onClick) }}
        {...(props.secondaryAction
          ? {
              secondaryAction: {
                ...props.secondaryAction,
                onClick: close(props.secondaryAction.onClick),
              },
            }
          : {})}
        onDismiss={close(props.onDismiss)}
      />
    </>
  );
}

const meta = {
  title: "Komponenten/Dialog",
  component: Dialog,
  args: {
    open: false,
    title: "Spiel wirklich beenden?",
    children: "Der aktuelle Spielstand geht verloren.",
    primaryAction: { label: "Beenden", onClick: fn() },
    secondaryAction: { label: "Abbrechen", onClick: fn() },
    onDismiss: fn(),
  },
  render: (args) => <WithTrigger {...args} />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

async function openDialog(canvasElement: HTMLElement) {
  const trigger = within(canvasElement).getByRole("button", { name: "Dialog öffnen" });
  await userEvent.click(trigger);
  const dialog = await within(document.body).findByRole("dialog");
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  return { trigger, dialog };
}

export const Schliessbar: Story = {
  name: "Schliessbar",
  play: async ({ args, canvasElement }) => {
    const { trigger, dialog } = await openDialog(canvasElement);
    await expect(dialog).toHaveAccessibleName("Spiel wirklich beenden?");

    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const NichtSchliessbar: Story = {
  name: "Nicht schliessbar",
  args: { dismissible: false },
  play: async ({ args, canvasElement }) => {
    const { dialog } = await openDialog(canvasElement);
    await userEvent.keyboard("{Escape}");
    await expect(args.onDismiss).not.toHaveBeenCalled();
    await expect(dialog).toBeVisible();

    await userEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }));
    await expect(args.secondaryAction?.onClick).toHaveBeenCalledTimes(1);
  },
};

export const EineAktion: Story = {
  name: "Eine Aktion",
  args: {
    title: "Kartenset fehlt",
    children: "Es sind keine Karten vorhanden.",
    primaryAction: { label: "Verstanden", onClick: fn() },
    secondaryAction: undefined,
  },
  play: async ({ args, canvasElement }) => {
    const { trigger, dialog } = await openDialog(canvasElement);
    await expect(within(dialog).getAllByRole("button")).toHaveLength(1);
    await userEvent.click(within(dialog).getByRole("button", { name: "Verstanden" }));
    await expect(args.primaryAction.onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const ZweiAktionen: Story = {
  name: "Zwei Aktionen",
  play: async ({ args, canvasElement }) => {
    const { trigger, dialog } = await openDialog(canvasElement);
    const primary = within(dialog).getByRole("button", { name: "Beenden" });
    const secondary = within(dialog).getByRole("button", { name: "Abbrechen" });

    // Tab cycles within the dialog only.
    for (let step = 0; step < 4; step += 1) {
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
    }
    await expect([primary, secondary]).toContain(document.activeElement);

    await userEvent.click(secondary);
    await expect(args.secondaryAction?.onClick).toHaveBeenCalledTimes(1);
    await expect(args.primaryAction.onClick).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const LangerInhalt: Story = {
  name: "Langer Inhalt",
  args: {
    title: "Spielregeln",
    children: Array.from({ length: 30 }, (_, index) => (
      <p key={index}>
        Regel {index + 1}: Wer vorliest, hält das Gerät und bewertet die Antwort laut und fair.
      </p>
    )),
    primaryAction: { label: "Verstanden", onClick: fn() },
    secondaryAction: undefined,
  },
  play: async ({ canvasElement }) => {
    const { dialog } = await openDialog(canvasElement);
    const action = within(dialog).getByRole("button", { name: "Verstanden" });
    const box = dialog.getBoundingClientRect();
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    const actionBox = action.getBoundingClientRect();
    await expect(actionBox.bottom).toBeLessThanOrEqual(window.innerHeight);
    const body = dialog.querySelector("[data-dialog-body]");
    if (!(body instanceof HTMLElement)) throw new Error("Dialog body missing");
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
  },
};
