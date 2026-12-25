// The type test of dist/jsx.d.ts (scripts/jsx-types.mjs runs tsc on it after it writes the file).
// It loads the types as an app does, through the export of the package. (`/// <reference types>` does not resolve the
// own name of a package; an app can use both forms.)
import type {} from "@bk2k/ui/jsx.d.ts";
import { useRef } from "react";
import type { BkTable, TableSortDetail } from "@bk2k/ui/bk-table.js";
import type { BkChartLine } from "@bk2k/ui/bk-chart-line.js";
import { bind } from "@bk2k/ui/bind.js";

export function Sample() {
  const table = useRef<BkTable>(null);
  const chart = useRef<BkChartLine>(null);
  return (
    <div>
      {/* Attributes with their values, booleans, the base props of React. */}
      <bk-button variant="solid" tone="accent" size="sm" disabled class="x" className="y" id="b" data-x="1" aria-label="Save" slot="end" key="b">
        Save
      </bk-button>
      {/* Properties without an attribute, a ref to the class, handlers with the native event. */}
      <bk-table
        ref={table}
        variant="striped"
        sticky-header
        sort-dir="desc"
        rows={[{ id: 1 }]}
        rowKey={(row: { id: number }) => String(row.id)}
        selectedKeys={["1"]}
        onsort={(event) => event.detail.key.length + (event.detail.dir === "asc" ? 1 : 0)}
        onselect={(event) => event.detail.keys.join()}
        onloadmore={(event) => event.detail.count}
      />
      {/* Handlers with the exact type of the event: the detail of a CustomEvent, a ToggleEvent. */}
      <bk-item-group selection="multiple" onselect={(event) => event.detail.values.join()} />
      <bk-image-tile src="a.jpg" onload={(event) => event.detail.naturalWidth} onerror={(event) => event.detail.src.length} />
      <bk-accordion-item heading="More" ontoggle={(event) => event.newState === "open"} />
      <bk-shell-app ontoggle={(event) => event.region === "aside" && event.newState === "closed"} onresize={(event) => event.detail.sizes[0]} />
      <bk-input-time-zone onloadmore={(event) => event.detail.count} />
      <bk-button onClick={(event) => event.currentTarget.disabled} onclick={(event) => event.button} />
      <bk-chart-line ref={chart} data={[{ x: 1, y: 2 }]} series={[{ key: "y", label: "Y" }]} />
      <bk-dialog heading="Hello" onclose={(event) => event.detail.returnValue} oncancel={(event: Event) => event.preventDefault()} />
      {/* The native `autofocus`, also on an element that declares no property for it. */}
      <bk-dialog heading="Viewer" autofocus><bk-combobox label="Tag" autofocus /><bk-input-text label="Name" autofocus={true} /></bk-dialog>
      {/* A property whose attribute has another name and takes an object: the property too. */}
      <bk-input-number label="Price" format-options='{"style":"percent"}' formatOptions={{ style: "percent" }} onchange={(event: Event) => event.target} onChange={(event) => event.currentTarget.value} />

      <bk-input-number label="Factor" prefixText="×" />
      {/* @ts-expect-error: `prefix` is a read-only member of Element: React sets it as a property and throws */}
      <bk-input-number label="Factor" prefix="×" />
      {/* @ts-expect-error: a value that is not in the union of `variant` */}
      <bk-button variant="huge">Save</bk-button>
      {/* @ts-expect-error: an attribute that the element does not have */}
      <bk-button colour="red">Save</bk-button>
      {/* @ts-expect-error: `rows` takes an array */}
      <bk-table rows="1,2" />
      {/* @ts-expect-error: the handler of `sort` gets an Event, not a number */}
      <bk-table onsort={(event: number) => event} />
      {/* @ts-expect-error: the detail of `sort` has `key` and `dir`, not `column` */}
      <bk-table onsort={(event) => event.detail.column} />
      {/* @ts-expect-error: the detail of `select` of bk-item-group has `values`, not `keys` */}
      <bk-item-group onselect={(event) => event.detail.keys} />
      {/* @ts-expect-error: `toggle` is a ToggleEvent, without a detail */}
      <bk-accordion-item ontoggle={(event) => event.detail} />
      {/* @ts-expect-error: `change` of bk-input-text is a plain Event, without a detail */}
      <bk-input-text onchange={(event) => event.detail} />
      {/* @ts-expect-error: React's `onSelect` does not reach a custom element */}
      <bk-table onSelect={() => {}} />
      {/* bind(): properties and listeners through a callback ref, also after hydration. */}
      <bk-table ref={bind<BkTable>({ rows: [{ id: 1 }] }, { sort: (event: CustomEvent<TableSortDetail>) => event.detail.key })} />
      {/* @ts-expect-error: bind() of a BkChartLine is not a ref of bk-table */}
      <bk-table ref={bind<BkChartLine>({})} />
      {/* @ts-expect-error: the ref of bk-table takes a BkTable */}
      <bk-button ref={table} />
      {/* @ts-expect-error: an element that the library does not have */}
      <bk-nothing />
    </div>
  );
}
