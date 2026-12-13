import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FormProvider, useForm } from "react-hook-form";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SelectControl } from "@/components/select-control";
import { SelectField, type SelectFieldProps } from "@/components/select-field";
import { Modal, ModalContent, type ModalContentProps, type ModalProps, ModalTitle } from "..";
import { finishAnimations, mockViewport, NARROW, WIDE } from "./render-modal";

// Unlike the other modal tests, these keep user-event's pointer-events check on: a list the pointer
// cannot reach is exactly what they are here to catch.

afterEach(() => vi.unstubAllGlobals());

const options = [
  { value: "a", label: "Uno" },
  { value: "b", label: "Dos" },
];

const modes = [
  ["dialog", WIDE],
  ["drawer", NARROW],
] as const;

const lists = ["listbox", "searchable"] as const;
type List = (typeof lists)[number];

const searchProps = (list: List) =>
  list === "searchable" ? ({ searchable: true, searchLabel: "Search" } as const) : {};

const multipleProps = {
  multiple: true,
  multipleDisplay: "chips",
  removeChipLabel: (option: { label: string }) => `Remove ${option.label}`,
} as const;

/** The field's button. The search box is a combobox too, so it is found by the field's label. */
const trigger = () => screen.getByRole("combobox", { name: /^Roles/, hidden: true });
const isListOpen = () => trigger().getAttribute("aria-expanded") === "true";
const option = (name: string) => screen.getByRole("option", { name, hidden: true });
// The combobox popup is a dialog too, so the panel is found by its title.
const panel = (name = "Test") => screen.queryByRole("dialog", { name, hidden: true });
const overlay = () => document.querySelector("[data-slot=modal-overlay]") as HTMLElement;

/**
 * A tap, with its compatibility mouse events but without moving the focus. user-event moves it and
 * sends everything in one go, so the timer Base UI starts when focus leaves a search box may not
 * run before the click, and the list then stays open (with or without a modal) when the machine is
 * loaded. A list without search closes on `mousedown`, a searchable one on `click`.
 */
function tap(target: Element) {
  const touch = { pointerType: "touch", pointerId: 1, button: 0, isPrimary: true };
  fireEvent.pointerDown(target, touch);
  fireEvent.pointerUp(target, touch);
  fireEvent.mouseDown(target, { button: 0, detail: 1 });
  fireEvent.mouseUp(target, { button: 0, detail: 1 });
  fireEvent.click(target, { button: 0, detail: 1 });
}

interface RenderOptions {
  modal?: Omit<ModalProps, "children">;
  content?: Partial<ModalContentProps>;
  list?: List;
  multiple?: boolean;
}

function RolesForm({ onSubmit }: { onSubmit: (values: { roles: string[] }) => void }) {
  const form = useForm<{ roles: string[] }>({ defaultValues: { roles: [] } });
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit((values) => onSubmit(values))}>
        <SelectControl name="roles" label="Roles" options={options} {...multipleProps} />
        <button type="submit">Save</button>
      </form>
    </FormProvider>
  );
}

function renderSelect({ modal, content, list = "listbox", multiple }: RenderOptions = {}) {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  const onOpenChange = vi.fn();
  const props = {
    label: "Roles",
    options,
    onValueChange,
    ...searchProps(list),
    ...(multiple ? multipleProps : {}),
  } as SelectFieldProps;
  render(
    <Modal defaultOpen onOpenChange={onOpenChange} {...modal}>
      <ModalContent {...(content as ModalContentProps)}>
        <ModalTitle>Test</ModalTitle>
        <SelectField {...props} />
      </ModalContent>
    </Modal>,
  );
  const openList = async () => {
    await user.click(trigger());
    await waitFor(() => expect(isListOpen()).toBe(true));
  };
  return { user, onValueChange, onOpenChange, openList };
}

describe.each(modes)("Select inside a modal (%s)", (_mode, width) => {
  describe.each(lists)("%s", (list) => {
    it.each([
      ["one", false, "b"],
      ["several", true, ["b"]],
    ] as const)("picks %s with the pointer", async (_name, multiple, expected) => {
      mockViewport(width);
      const { user, onValueChange, onOpenChange, openList } = renderSelect({ list, multiple });
      await openList();
      await user.click(option("Dos"));
      expect(onValueChange).toHaveBeenLastCalledWith(expected);
      expect(panel()).not.toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it.each([
      ["one", false, "b"],
      ["several", true, ["b"]],
    ] as const)("picks %s with the keyboard", async (_name, multiple, expected) => {
      mockViewport(width);
      const { user, onValueChange, onOpenChange } = renderSelect({ list, multiple });
      trigger().focus();
      await user.keyboard("{ArrowDown}");
      await waitFor(() => expect(isListOpen()).toBe(true));
      // The list takes the focus; a modal that does not know it would pull it back.
      await waitFor(() => expect(document.activeElement).not.toBe(trigger()));
      if (list === "searchable") {
        await user.keyboard("Dos");
        await user.keyboard("{ArrowDown}{Enter}");
      } else {
        await user.keyboard("{End}");
        await waitFor(() => expect(document.activeElement).toBe(option("Dos")));
        await user.keyboard("{Enter}");
      }
      expect(onValueChange).toHaveBeenLastCalledWith(expected);
      expect(panel()).not.toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("renders the list inside the panel, where dragging does not move a drawer", async () => {
      mockViewport(width);
      const { openList } = renderSelect({ list });
      await openList();
      expect(panel()?.contains(option("Uno"))).toBe(true);
      expect(option("Uno").closest("[data-vaul-no-drag]")).not.toBeNull();
    });
  });

  it("keeps a place for popups in the panel, which does not drag a drawer", () => {
    mockViewport(width);
    renderSelect();
    const container = panel()?.querySelector("[data-slot=modal-portal-container]");
    expect(container?.hasAttribute("data-vaul-no-drag")).toBe(true);
    // Out of the panel's flex layout, so it adds no gap.
    expect(container?.classList.contains("absolute")).toBe(true);
  });

  it("submits what was picked in a SelectControl", async () => {
    mockViewport(width);
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Modal defaultOpen>
        <ModalContent>
          <ModalTitle>Test</ModalTitle>
          <RolesForm onSubmit={onSubmit} />
        </ModalContent>
      </Modal>,
    );
    await user.click(trigger());
    await waitFor(() => expect(isListOpen()).toBe(true));
    await user.click(option("Uno"));
    await user.click(option("Dos"));
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Save", hidden: true }));
    expect(onSubmit).toHaveBeenCalledWith({ roles: ["a", "b"] });
  });
});

describe.each(modes)("Dismissal with an open select list (%s)", (_mode, width) => {
  describe.each(lists)("%s", (list) => {
    it("closes the list with the first Escape and the modal with the second", async () => {
      mockViewport(width);
      const { user, onOpenChange, openList } = renderSelect({ list });
      await openList();
      await user.keyboard("{Escape}");
      expect(isListOpen()).toBe(false);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(panel()).not.toBeNull();

      await user.keyboard("{Escape}");
      await finishAnimations();
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, expect.anything());
    });

    it.each(["mouse", "touch"])(
      "closes the list with the first overlay press and the modal with the second (%s)",
      async (pointer) => {
        mockViewport(width);
        const { user, onOpenChange, openList } = renderSelect({ list });
        const press = async () => {
          if (pointer === "touch") tap(overlay());
          else await user.click(overlay());
        };
        await openList();
        await press();
        await waitFor(() => expect(isListOpen()).toBe(false));
        expect(onOpenChange).not.toHaveBeenCalled();

        await press();
        await finishAnimations();
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, expect.anything());
      },
    );
  });

  it("closes the list even when Escape does not close the modal", async () => {
    mockViewport(width);
    const { user, onOpenChange, openList } = renderSelect({ modal: { closeOnEscape: false } });
    await openList();
    await user.keyboard("{Escape}");
    expect(isListOpen()).toBe(false);
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("keeps the modal open on overlay presses when they do not close it", async () => {
    mockViewport(width);
    const { user, onOpenChange, openList } = renderSelect({
      modal: { closeOnOutsidePress: false },
    });
    await openList();
    await user.click(overlay());
    await waitFor(() => expect(isListOpen()).toBe(false));
    await user.click(overlay());
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("closes the list first when the modal cannot be swiped closed", async () => {
    mockViewport(width);
    const { user, onOpenChange, openList } = renderSelect({ modal: { closeOnSwipe: false } });
    await openList();
    await user.keyboard("{Escape}");
    expect(isListOpen()).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("calls the consumer's handlers, whose preventDefault still wins", async () => {
    mockViewport(width);
    const onEscapeKeyDown = vi.fn((event: KeyboardEvent) => event.preventDefault());
    const onInteractOutside = vi.fn((event: Event) => event.preventDefault());
    const { user, onOpenChange, openList } = renderSelect({
      content: { onEscapeKeyDown, onInteractOutside },
    });
    await openList();
    await user.keyboard("{Escape}");
    await user.keyboard("{Escape}");
    await openList();
    await user.click(overlay());
    await user.click(overlay());
    expect(onEscapeKeyDown).toHaveBeenCalledTimes(2);
    expect(onInteractOutside).toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("dismisses only the list inside a nested modal", async () => {
    mockViewport(width);
    const user = userEvent.setup();
    const onParent = vi.fn();
    const onChild = vi.fn();
    render(
      <Modal defaultOpen onOpenChange={onParent}>
        <ModalContent>
          <ModalTitle>Parent</ModalTitle>
          <Modal defaultOpen onOpenChange={onChild}>
            <ModalContent>
              <ModalTitle>Child</ModalTitle>
              <SelectField label="Roles" options={options} />
            </ModalContent>
          </Modal>
        </ModalContent>
      </Modal>,
    );
    await user.click(trigger());
    await waitFor(() => expect(isListOpen()).toBe(true));
    expect(panel("Child")?.contains(option("Uno"))).toBe(true);
    await user.keyboard("{Escape}");
    expect(isListOpen()).toBe(false);
    expect(onChild).not.toHaveBeenCalled();
    expect(onParent).not.toHaveBeenCalled();
  });
});

describe("Select inside a non-modal modal", () => {
  it("closes only the list with the first press on the page", async () => {
    mockViewport(WIDE);
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <>
        <Modal defaultOpen modal={false} onOpenChange={onOpenChange}>
          <ModalContent>
            <ModalTitle>Test</ModalTitle>
            <SelectField label="Roles" options={options} />
          </ModalContent>
        </Modal>
        <p>Outside</p>
      </>,
    );
    await user.click(trigger());
    await waitFor(() => expect(isListOpen()).toBe(true));
    await user.pointer({ keys: "[MouseLeft]", target: screen.getByText("Outside") });
    await waitFor(() => expect(isListOpen()).toBe(false));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("Modal press listener", () => {
  it("is added while the panel is open and removed when it closes", async () => {
    mockViewport(WIDE);
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const pointerdown = (calls: unknown[][]) =>
      calls.filter(([type, , capture]) => type === "pointerdown" && capture === true);
    const { user } = renderSelect();
    const added = pointerdown(add.mock.calls).map(([, listener]) => listener);
    expect(added.length).toBeGreaterThan(0);
    await user.keyboard("{Escape}");
    await finishAnimations();
    expect(panel()).toBeNull();
    const removed = pointerdown(remove.mock.calls).map(([, listener]) => listener);
    expect(added.every((listener) => removed.includes(listener))).toBe(true);
    add.mockRestore();
    remove.mockRestore();
  });
});
