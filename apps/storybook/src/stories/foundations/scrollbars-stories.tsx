import { DataTable, type DataTableColumn } from "@aureus-core/ui/components/data-table";
import { CodeBlock, CodeBlockContent, CodeBlockLine } from "@aureus-core/ui/shadcn/code-block";
import { ScrollArea } from "@aureus-core/ui/shadcn/scroll-area";
import { type Employee, employees } from "@fixtures/employees";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, waitFor } from "storybook/test";

const columns: DataTableColumn<Employee>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "department", header: "Department" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "phone", header: "Phone" },
];

const code = Array.from({ length: 14 }, (_, index) => ({
  id: `line-${index}`,
  text: `export const token${index} = "a line that is long enough to scroll sideways in this box";`,
}));

const wide = Array.from({ length: 20 }, (_, index) => ({
  id: `row-${index}`,
  text: Array.from({ length: 16 }, (_, column) => `r${index}c${column}`).join("  "),
}));

/** Radix does not make the viewport focusable: a ref on the root makes it a tab stop. */
const focusableViewport = (root: HTMLDivElement | null) =>
  root?.querySelector('[data-slot="scroll-area-viewport"]')?.setAttribute("tabindex", "0");

function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="font-medium text-sm">{title}</figcaption>
      {children}
    </figure>
  );
}

function ScrollBox({ name, className }: { name: string; className: string }) {
  return (
    <section
      aria-label={name}
      className={`h-48 rounded-md border ${className}`}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be focusable (axe scrollable-region-focusable).
      tabIndex={0}
    >
      <div className="w-max p-3 font-mono text-xs">
        {wide.map((row) => (
          <div key={row.id}>{row.text}</div>
        ))}
      </div>
    </section>
  );
}

const meta = {
  title: "Foundations/Scrollbars",
  // A foundation, not component documentation: its text is in the Theming guide.
  tags: ["!autodocs"],
  parameters: { layout: "padded", controls: { disable: true }, actions: { disable: true } },
  // Taller than the window, so the page's own scrollbar shows too.
  render: () => (
    <div className="grid min-h-[140vh] grid-cols-1 content-start gap-6 md:grid-cols-2">
      <Example title="Any element">
        <ScrollBox name="Any element" className="overflow-auto" />
      </Example>
      <Example title="Hidden with no-scrollbar">
        <ScrollBox name="Hidden scrollbar" className="no-scrollbar overflow-auto" />
      </Example>
      <Example title="Data table">
        <DataTable
          aria-label="Employees"
          data={employees.slice(0, 15)}
          columns={columns}
          getRowId={(row) => row.id}
          maxHeight={192}
          stickyHeader
        />
      </Example>
      <Example title="Code block">
        <CodeBlock className="h-48">
          <CodeBlockContent aria-label="Tokens">
            {code.map((line) => (
              <CodeBlockLine key={line.id}>{line.text}</CodeBlockLine>
            ))}
          </CodeBlockContent>
        </CodeBlock>
      </Example>
      <Example title="ScrollArea (draws its own, without arrows)">
        <ScrollArea ref={focusableViewport} type="always" className="h-48 rounded-md border">
          <div className="p-3 font-mono text-xs">
            {wide.map((row) => (
              <div key={row.id}>{row.id}</div>
            ))}
          </div>
        </ScrollArea>
      </Example>
    </div>
  ),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The value of `--primary` in an element, as the browser reports a background painted with it. */
function primaryColor(parent: Element) {
  const probe = document.createElement("div");
  probe.style.backgroundColor = "var(--primary)";
  parent.append(probe);
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}

const play: NonNullable<Story["play"]> = async ({ canvasElement }) => {
  const story = canvasElement.querySelector("section")?.parentElement as HTMLElement;
  const primary = primaryColor(story);
  const areas = canvasElement.querySelectorAll(
    'section, [data-slot="table-container"], [data-slot="code-block-content"]',
  );
  await expect(areas.length).toBe(4);
  for (const area of areas) {
    // Any other value would bring the browser's scrollbar back in Chromium (`none` hides it).
    const { scrollbarWidth, scrollbarColor } = getComputedStyle(area);
    await expect(scrollbarWidth).toBe(area.matches(".no-scrollbar") ? "none" : "auto");
    await expect(scrollbarColor).toBe("auto");
    await expect(getComputedStyle(area, "::-webkit-scrollbar-thumb").backgroundColor).toBe(primary);
  }
  // Radix adds the thumb after measuring the content.
  const thumb = await waitFor(() => {
    const element = canvasElement.querySelector<HTMLElement>('[data-slot="scroll-area-thumb"]');
    if (!element) throw new Error("the ScrollArea thumb is not rendered yet");
    return element;
  });
  await expect(getComputedStyle(thumb).backgroundColor).toBe(primary);
  await expect(thumb.parentElement?.offsetWidth).toBe(8);
};

export const Overview: Story = { play };

/** A dark section in a light page: its scrollbars use the section's `--primary`. */
export const Dark: Story = {
  decorators: [
    (Story) => (
      <div className="dark bg-background p-4 text-foreground">
        <Story />
      </div>
    ),
  ],
  play: async (context) => {
    const section = context.canvasElement.querySelector(".dark") as HTMLElement;
    await expect(primaryColor(section)).not.toBe(primaryColor(document.body));
    await play(context);
  },
};
