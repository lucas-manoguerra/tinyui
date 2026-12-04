import type { ClassValue } from "clsx";

export type AttributeValue = string | number | boolean | null | undefined;

type AriaValue<T> = T | null | undefined;

/** Supported non-abstract WAI-ARIA roles. */
export type AriaRole =
  | "alert"
  | "alertdialog"
  | "application"
  | "article"
  | "banner"
  | "blockquote"
  | "button"
  | "caption"
  | "cell"
  | "checkbox"
  | "code"
  | "columnheader"
  | "combobox"
  | "complementary"
  | "contentinfo"
  | "definition"
  | "deletion"
  | "dialog"
  | "directory"
  | "document"
  | "emphasis"
  | "feed"
  | "figure"
  | "form"
  | "generic"
  | "grid"
  | "gridcell"
  | "group"
  | "heading"
  | "img"
  | "link"
  | "list"
  | "listbox"
  | "listitem"
  | "log"
  | "main"
  | "marquee"
  | "math"
  | "menu"
  | "menubar"
  | "menuitem"
  | "menuitemcheckbox"
  | "menuitemradio"
  | "meter"
  | "navigation"
  | "none"
  | "note"
  | "option"
  | "paragraph"
  | "presentation"
  | "progressbar"
  | "radio"
  | "radiogroup"
  | "region"
  | "row"
  | "rowgroup"
  | "rowheader"
  | "scrollbar"
  | "search"
  | "searchbox"
  | "separator"
  | "slider"
  | "spinbutton"
  | "status"
  | "strong"
  | "subscript"
  | "superscript"
  | "switch"
  | "tab"
  | "table"
  | "tablist"
  | "tabpanel"
  | "term"
  | "textbox"
  | "timer"
  | "toolbar"
  | "tooltip"
  | "tree"
  | "treegrid"
  | "treeitem";

/**
 * Typed WAI-ARIA attributes supported by TinyUI. Custom aria-* attributes remain
 * possible through the template-literal index signature.
 */
export interface AriaAttributes {
  "aria-activedescendant"?: AriaValue<string>;
  "aria-atomic"?: AriaValue<boolean>;
  "aria-autocomplete"?: AriaValue<"none" | "inline" | "list" | "both">;
  "aria-braillelabel"?: AriaValue<string>;
  "aria-brailleroledescription"?: AriaValue<string>;
  "aria-busy"?: AriaValue<boolean>;
  "aria-checked"?: AriaValue<boolean | "mixed">;
  "aria-colcount"?: AriaValue<number>;
  "aria-colindex"?: AriaValue<number>;
  "aria-colindextext"?: AriaValue<string>;
  "aria-colspan"?: AriaValue<number>;
  "aria-controls"?: AriaValue<string>;
  "aria-current"?: AriaValue<boolean | "page" | "step" | "location" | "date" | "time">;
  "aria-describedby"?: AriaValue<string>;
  "aria-description"?: AriaValue<string>;
  "aria-details"?: AriaValue<string>;
  "aria-disabled"?: AriaValue<boolean>;
  "aria-errormessage"?: AriaValue<string>;
  "aria-expanded"?: AriaValue<boolean>;
  "aria-flowto"?: AriaValue<string>;
  "aria-haspopup"?: AriaValue<boolean | "menu" | "listbox" | "tree" | "grid" | "dialog">;
  "aria-hidden"?: AriaValue<boolean>;
  "aria-invalid"?: AriaValue<boolean | "grammar" | "spelling">;
  "aria-keyshortcuts"?: AriaValue<string>;
  "aria-label"?: AriaValue<string>;
  "aria-labelledby"?: AriaValue<string>;
  "aria-level"?: AriaValue<number>;
  "aria-live"?: AriaValue<"off" | "assertive" | "polite">;
  "aria-modal"?: AriaValue<boolean>;
  "aria-multiline"?: AriaValue<boolean>;
  "aria-multiselectable"?: AriaValue<boolean>;
  "aria-orientation"?: AriaValue<"horizontal" | "vertical">;
  "aria-owns"?: AriaValue<string>;
  "aria-placeholder"?: AriaValue<string>;
  "aria-posinset"?: AriaValue<number>;
  "aria-pressed"?: AriaValue<boolean | "mixed">;
  "aria-readonly"?: AriaValue<boolean>;
  "aria-relevant"?: AriaValue<string>;
  "aria-required"?: AriaValue<boolean>;
  "aria-roledescription"?: AriaValue<string>;
  "aria-rowcount"?: AriaValue<number>;
  "aria-rowindex"?: AriaValue<number>;
  "aria-rowindextext"?: AriaValue<string>;
  "aria-rowspan"?: AriaValue<number>;
  "aria-selected"?: AriaValue<boolean>;
  "aria-setsize"?: AriaValue<number>;
  "aria-sort"?: AriaValue<"none" | "ascending" | "descending" | "other">;
  "aria-valuemax"?: AriaValue<number>;
  "aria-valuemin"?: AriaValue<number>;
  "aria-valuenow"?: AriaValue<number>;
  "aria-valuetext"?: AriaValue<string>;
  [name: `aria-${string}`]: AttributeValue;
}

export type TinyChild =
  Node | string | number | boolean | null | undefined | readonly TinyChild[];

export type TinyEventHandlers = Partial<{
  [K in keyof HTMLElementEventMap]: (event: HTMLElementEventMap[K]) => void;
}>;

export interface ElementOptions<T extends HTMLElement> {
  document?: Document;
  className?: ClassValue;
  /** Generic HTML and data attributes. Prefer `aria` for typed ARIA attributes. */
  attributes?: Readonly<Record<string, AttributeValue>>;
  /** Native WAI-ARIA role. */
  role?: AriaRole | null;
  /** Typed ARIA attributes, applied after `attributes` when keys overlap. */
  aria?: AriaAttributes;
  properties?: Partial<T>;
  style?: Partial<CSSStyleDeclaration>;
  events?: TinyEventHandlers;
}

export type Unsubscribe = () => void;
