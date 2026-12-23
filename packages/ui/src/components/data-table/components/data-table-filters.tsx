import type { RowData } from "@tanstack/react-table";
import { SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/shadcn/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shadcn/ui/popover";
import { useDataTableContext } from "../hooks/use-data-table-context";
import { DataTableToolbarBadge } from "./data-table-toolbar-badge";
import { DataTableToolbarButton } from "./data-table-toolbar-button";

/**
 * The advanced filters button: a popover with the consumer's content and its clear button, and the
 * active count.
 */
export function DataTableFilters<TData extends RowData>() {
  const { props, state, direction } = useDataTableContext<TData>();
  const filters = props.filters;
  if (!filters) return null;
  const { onClear, clearLabel, clearDisabled } = filters;

  return (
    <DataTableToolbarBadge count={filters.activeCount ?? 0}>
      {(describedBy) => (
        <Popover open={state.filtersOpen} onOpenChange={state.setFiltersOpen}>
          <PopoverTrigger asChild>
            <DataTableToolbarButton label={filters.label} aria-describedby={describedBy}>
              <SlidersHorizontalIcon aria-hidden />
            </DataTableToolbarButton>
          </PopoverTrigger>
          <PopoverContent
            aria-label={filters.label}
            dir={direction}
            align="end"
            className="w-80 max-w-[calc(100vw-2rem)]"
          >
            {filters.content}
            {onClear && (
              <div className="-mx-2.5 -mb-2.5 flex justify-end border-t p-1.5">
                {/* Not `disabled`: clearing often disables it, and that would drop the focus. */}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-disabled={clearDisabled || undefined}
                  className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                  onClick={() => {
                    if (!clearDisabled) onClear();
                  }}
                >
                  {clearLabel}
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      )}
    </DataTableToolbarBadge>
  );
}
