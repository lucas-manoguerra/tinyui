import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import { componentStyles } from "../tokens/index.js";
import type { ComponentOptions } from "./shared.js";
import type { TinyChild } from "../types.js";
import { definedProperties } from "./shared.js";

export type SelectSize = "default" | "sm" | "lg";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  startIcon?: TinyChild;
  endIcon?: TinyChild;
}

export interface SelectOptions extends ComponentOptions<HTMLDivElement> {
  /** Legacy data-driven options. Prefer nested Select.Option children in TSX. */
  options?: readonly SelectOption[];
  size?: SelectSize;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  invalid?: boolean;
  /** Additional Tailwind classes for the root wrapper. */
  wrapperClassName?: string;
  /** Additional Tailwind classes for the trigger when using the data-driven API. */
  triggerClassName?: string;
  /** Icon rendered before the selected value inside the trigger. */
  startIcon?: TinyChild;
  /** Declarative compound Select structure. */
  children?: TinyChild;
  /** Called whenever the user selects an option, including reselecting the current value. */
  onSelect?: (
    value: string,
    option: SelectOption | undefined,
    event: CustomEvent<{ value: string; option: SelectOption | undefined }>,
  ) => void;
  /** Called only when the selected value changes. */
  onChange?: (value: string, option: SelectOption | undefined) => void;
}

export interface SelectElement extends HTMLDivElement {
  /** The synchronized native form control used for name, value and constraint validation. */
  readonly control: HTMLSelectElement;
  /** The accessible button that controls the listbox. */
  readonly trigger: HTMLButtonElement;
  /** The popup listbox. */
  readonly listbox: HTMLDivElement;
  /** Current selected value. */
  value: string;
  /** Opens the listbox. */
  open(): void;
  /** Closes the listbox. */
  close(): void;
  /** Releases the popup, observers and pending timers. Safe to call more than once. */
  destroy(): void;
}

const selectSizes: Record<SelectSize, string> = {
  default: "min-h-11 px-3.5 py-2 pr-10 text-sm",
  sm: "min-h-8 px-2.5 py-1 pr-8 text-xs",
  lg: "min-h-12 px-4 py-2.5 pr-10 text-sm",
};

const triggerStyles =
  "relative z-0 inline-flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white text-left text-slate-900 shadow-sm outline-none transition-[border-color,box-shadow] duration-150 hover:border-slate-300 focus-visible:border-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-100";

const chevronStyles =
  "pointer-events-none absolute right-4 top-1/2 size-2 -translate-y-[70%] rotate-45 rotate-x-0 border-b-2 border-r-2 border-slate-500 transition-transform duration-200 ease-out motion-reduce:transition-none";

let selectId = 0;

/**
 * Creates an accessible select-only combobox with a controlled listbox popup.
 * A visually hidden native select keeps form submission and browser validation integrated.
 */
function createSelect(options: SelectOptions): SelectElement {
  const {
    options: providedItems,
    children,
    size = "default",
    value,
    defaultValue,
    placeholder = "Select an option",
    disabled = false,
    required = false,
    name,
    invalid = false,
    className,
    wrapperClassName,
    triggerClassName,
    startIcon,
    properties,
    attributes,
    aria,
    events,
    onChange,
    onSelect,
  } = options;

  const doc = options.document ?? globalThis.document;
  if (!doc) {
    throw new Error(
      "TinyUI: a DOM Document is required. Pass options.document when running outside a browser context.",
    );
  }

  const childNodes = flattenChildren(children);
  const optionsTemplate = childNodes.find((node) =>
    isSlot(node, "select-options-template"),
  );
  const optionTemplates = optionsTemplate
    ? [...optionsTemplate.childNodes].filter((node): node is HTMLElement =>
        isSlot(node, "select-option-template"),
      )
    : [];
  const items: readonly SelectOption[] =
    providedItems ??
    optionTemplates.map((node) => ({
      value: node.getAttribute("data-value") ?? "",
      label: getNodeText(node),
      disabled: node.getAttribute("aria-disabled") === "true",
    }));
  const triggerTemplate = childNodes.find((node) =>
    isSlot(node, "select-trigger-template"),
  );
  const triggerTemplateEvents = triggerTemplate
    ? selectTriggerHandlers.get(triggerTemplate)
    : undefined;

  const id = `tinyui-select-${++selectId}`;
  const listboxId = `${id}-listbox`;
  const initialValue = value ?? defaultValue ?? "";
  let selectedValue = initialValue;
  let activeIndex = -1;
  let isOpen = false;
  let typeahead = "";
  let typeaheadTime = 0;
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  let removeOutsideListener: (() => void) | undefined;
  let destroyed = false;
  let lifecycleObserver: MutationObserver | undefined;
  let hasBeenConnected = false;

  const selectedOption = () => items.find((item) => item.value === selectedValue);
  const enabledIndices = () =>
    items
      .map((item, index) => (item.disabled ? -1 : index))
      .filter((index) => index >= 0);
  const optionId = (index: number) => `${id}-option-${index}`;
  const updateClasses = (
    element: HTMLElement,
    remove: readonly string[],
    add: readonly string[],
  ) => {
    const current = element.className
      .split(/\s+/)
      .filter((className) => className && !remove.includes(className));
    element.className = [...new Set([...current, ...add])].join(" ");
  };

  const control = createElement("select", {
    document: doc,
    className: "sr-only",
    properties: definedProperties<HTMLSelectElement>({
      name,
      required,
      disabled,
      tabIndex: -1,
      value: initialValue,
    }),
    attributes: { "data-slot": "select-native-control", "aria-hidden": "true" },
  });

  control.appendChild(
    createElement(
      "option",
      {
        document: doc,
        properties: { value: "" },
      },
      "",
    ),
  );
  for (const item of items) {
    control.appendChild(
      createElement(
        "option",
        {
          document: doc,
          properties: { value: item.value, disabled: item.disabled },
        },
        item.label,
      ),
    );
  }
  control.value = initialValue;

  const valueTemplate = triggerTemplate
    ? [...triggerTemplate.childNodes].find((node) =>
        isSlot(node, "select-value-template"),
      )
    : undefined;
  const valueBaseClassName = "min-w-0 flex-1 truncate";
  const label = createElement(
    "span",
    {
      document: doc,
      className: cn(
        valueBaseClassName,
        !selectedOption() && "text-slate-400",
        valueTemplate ? (valueTemplate as HTMLElement).className : undefined,
      ),
      attributes: { "data-slot": "select-value" },
    },
    selectedOption()?.label ?? placeholder,
  );

  const triggerContent = triggerTemplate ? [...triggerTemplate.childNodes] : [];
  const hasValueSlot = triggerContent.some((node) =>
    isSlot(node, "select-value-template"),
  );
  const hasIconSlot = triggerContent.some((node) => isSlot(node, "select-icon-template"));
  const triggerChildren: Node[] = triggerTemplate
    ? triggerContent.map((node) =>
        isSlot(node, "select-value-template")
          ? label
          : isSlot(node, "select-icon-template")
            ? node.getAttribute("data-custom-icon") === "true"
              ? node
              : createChevron(doc)
            : node,
      )
    : [label];
  if (!hasValueSlot) triggerChildren.unshift(label);
  if (startIcon !== undefined && startIcon !== null) {
    triggerChildren.unshift(
      createIconContainer(
        doc,
        "select-start-icon",
        startIcon,
        "mr-2 inline-flex shrink-0 items-center justify-center",
      ),
    );
  }

  const trigger = createElement(
    "button",
    {
      document: doc,
      ...({} as ComponentOptions<HTMLButtonElement>),
      className: cn(
        componentStyles.control,
        triggerStyles,
        selectSizes[size],
        invalid && componentStyles.invalidControl,
        triggerClassName,
        triggerTemplate ? (triggerTemplate as HTMLElement).className : undefined,
      ),
      properties: definedProperties<HTMLButtonElement>({
        ...properties,
        type: "button",
        disabled,
      }),
      attributes: {
        type: "button",
        id,
        "data-slot": "select-trigger",
        "aria-haspopup": "listbox",
        "aria-expanded": "false",
        "aria-controls": listboxId,
        ...attributes,
      },
      role: "combobox",
      aria: {
        "aria-label": aria?.["aria-label"],
        "aria-labelledby": aria?.["aria-labelledby"],
        "aria-describedby": aria?.["aria-describedby"],
        "aria-required": required,
        "aria-invalid": invalid || undefined,
        "aria-disabled": disabled || undefined,
        ...aria,
        "aria-haspopup": "listbox",
        "aria-expanded": false,
        "aria-controls": listboxId,
      },
      events,
    },
    ...triggerChildren,
  );

  if (triggerTemplateEvents?.events) {
    for (const [eventName, handler] of Object.entries(triggerTemplateEvents.events)) {
      if (handler) trigger.addEventListener(eventName, handler as EventListener);
    }
  }

  const chevron = triggerChildren.find((node) => isSlot(node, "select-chevron")) as
    HTMLSpanElement | undefined;
  const defaultChevron = chevron ?? createChevron(doc);
  const appendChevronToWrapper = !hasIconSlot && !triggerTemplate;

  const optionNodes = items.map((item, index) =>
    createElement(
      "div",
      {
        document: doc,
        role: "option",
        className: cn(
          "flex cursor-pointer items-center rounded-md text-slate-700 transition-colors",
          size === "sm" ? "min-h-7 px-2.5 py-0.5 text-xs" : "min-h-10 px-3 py-2 text-sm",
          "data-[highlighted=true]:bg-indigo-50 data-[highlighted=true]:text-indigo-700",
          "aria-[selected=true]:font-medium aria-[selected=true]:text-indigo-700",
          item.disabled && "cursor-not-allowed text-slate-300",
          optionTemplates[index]?.className,
        ),
        attributes: {
          id: optionId(index),
          "data-slot": "select-option",
          "data-index": index,
          "aria-selected": item.value === selectedValue,
          ...(item.disabled ? { "aria-disabled": "true" } : {}),
        },
      },
      ...(optionTemplates[index]
        ? [...optionTemplates[index]!.childNodes]
        : [
            ...(item.startIcon !== undefined && item.startIcon !== null
              ? [
                  createIconContainer(
                    doc,
                    "select-option-start-icon",
                    item.startIcon,
                    "mr-2 inline-flex shrink-0 items-center justify-center",
                  ),
                ]
              : []),
            item.label,
            ...(item.endIcon !== undefined && item.endIcon !== null
              ? [
                  createIconContainer(
                    doc,
                    "select-option-end-icon",
                    item.endIcon,
                    "ml-auto inline-flex shrink-0 items-center justify-center",
                  ),
                ]
              : []),
          ]),
    ),
  );

  const listbox = createElement(
    "div",
    {
      document: doc,
      role: "listbox",
      className: cn(
        "fixed z-[2147483647] max-h-60 overflow-y-auto rounded-lg border border-slate-200 bg-white opacity-0 shadow-lg outline-none transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
        size === "sm" ? "p-1" : "p-1.5",
        optionsTemplate ? (optionsTemplate as HTMLElement).className : undefined,
      ),
      properties: { hidden: true },
      attributes: {
        id: listboxId,
        "data-slot": "select-listbox",
        "data-state": "closed",
        hidden: true,
      },
    },
    ...optionNodes,
  );

  const wrapper = createElement(
    "div",
    {
      document: doc,
      className: cn("relative inline-flex w-full", wrapperClassName, className),
      attributes: { "data-slot": "select-wrapper" },
    },
    control,
    trigger,
    ...(appendChevronToWrapper ? [defaultChevron] : []),
  ) as SelectElement;

  // Render at the document root to escape ancestor stacking contexts when supported.
  if (doc.body?.appendChild) doc.body.appendChild(listbox);
  else wrapper.appendChild(listbox);

  const updateListboxPosition = () => {
    if (typeof trigger.getBoundingClientRect !== "function") return;
    const rect = trigger.getBoundingClientRect();
    listbox.style.top = `${rect.bottom + 6}px`;
    listbox.style.left = `${rect.left}px`;
    listbox.style.width = `${rect.width}px`;
  };

  const removePositionListeners = () => {
    if (typeof doc.removeEventListener === "function") {
      doc.removeEventListener("scroll", updateListboxPosition, true);
    }
    doc.defaultView?.removeEventListener("resize", updateListboxPosition);
  };

  const syncSelection = (nextValue: string, notify = false) => {
    selectedValue = nextValue;
    control.value = nextValue;
    const option = selectedOption();
    label.textContent = option?.label ?? placeholder;
    label.className = cn(
      valueBaseClassName,
      !option && "text-slate-400",
      valueTemplate ? (valueTemplate as HTMLElement).className : undefined,
    );
    optionNodes.forEach((node, index) => {
      const selected = items[index]?.value === nextValue;
      node.setAttribute("aria-selected", String(selected));
    });
    if (notify) {
      trigger.dispatchEvent(new Event("change", { bubbles: true }));
      wrapper.dispatchEvent(
        new CustomEvent("change", {
          bubbles: true,
          detail: { value: nextValue, option },
        }),
      );
      onChange?.(nextValue, option);
    }
  };

  const setActive = (index: number) => {
    if (index < 0 || index >= items.length || items[index]?.disabled) return;
    activeIndex = index;
    optionNodes.forEach((node, itemIndex) => {
      node.setAttribute("data-highlighted", String(itemIndex === activeIndex));
    });
    trigger.setAttribute("aria-activedescendant", optionId(index));
    optionNodes[index]?.scrollIntoView?.({ block: "nearest" });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    listbox.setAttribute("data-state", "closing");
    updateClasses(
      listbox,
      ["opacity-100", "translate-y-0"],
      ["opacity-0", "-translate-y-1"],
    );
    if (closeTimer !== undefined) clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!isOpen) {
        listbox.hidden = true;
        listbox.setAttribute("data-state", "closed");
      }
    }, 150);
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-activedescendant");
    if (chevron) {
      updateClasses(
        chevron,
        ["rotate-[225deg]", "rotate-x-12"],
        ["rotate-45", "rotate-x-0"],
      );
    }
    removeOutsideListener?.();
    removeOutsideListener = undefined;
    removePositionListeners();
    wrapper.dispatchEvent(new CustomEvent("close", { bubbles: false }));
  };

  const open = () => {
    if (disabled || isOpen) return;
    isOpen = true;
    if (closeTimer !== undefined) clearTimeout(closeTimer);
    updateListboxPosition();
    listbox.hidden = false;
    listbox.setAttribute("data-state", "open");
    updateClasses(
      listbox,
      ["opacity-100", "translate-y-0"],
      ["opacity-0", "-translate-y-1"],
    );
    void listbox.offsetHeight;
    updateClasses(
      listbox,
      ["opacity-0", "-translate-y-1"],
      ["opacity-100", "translate-y-0"],
    );
    trigger.setAttribute("aria-expanded", "true");
    if (chevron) {
      updateClasses(
        chevron,
        ["rotate-45", "rotate-x-0"],
        ["rotate-[225deg]", "rotate-x-12"],
      );
    }
    const selectedIndex = items.findIndex(
      (item) => item.value === selectedValue && !item.disabled,
    );
    const firstEnabled = enabledIndices()[0] ?? -1;
    setActive(selectedIndex >= 0 ? selectedIndex : firstEnabled);
    const onOutsidePointer = (event: Event) => {
      if (
        event.target instanceof Node &&
        !wrapper.contains(event.target) &&
        !listbox.contains(event.target)
      )
        close();
    };
    if (typeof doc.addEventListener === "function") {
      doc.addEventListener("pointerdown", onOutsidePointer);
      doc.addEventListener("scroll", updateListboxPosition, true);
      doc.defaultView?.addEventListener("resize", updateListboxPosition);
      removeOutsideListener = () =>
        doc.removeEventListener("pointerdown", onOutsidePointer);
    }
    wrapper.dispatchEvent(new CustomEvent("open", { bubbles: false }));
  };

  const moveActive = (direction: 1 | -1) => {
    const enabled = enabledIndices();
    if (enabled.length === 0) return;
    const current = enabled.indexOf(activeIndex);
    const next =
      current < 0
        ? direction > 0
          ? 0
          : enabled.length - 1
        : (current + direction + enabled.length) % enabled.length;
    setActive(enabled[next] ?? -1);
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    const changed = item.value !== selectedValue;
    syncSelection(item.value, changed);
    const option = selectedOption();
    const selectEvent = new CustomEvent("select", {
      bubbles: true,
      detail: { value: item.value, option },
    });
    wrapper.dispatchEvent(selectEvent);
    onSelect?.(item.value, option, selectEvent);
    close();
    trigger.focus();
  };

  trigger.addEventListener("click", () => (isOpen ? close() : open()));
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) open();
      else moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) open();
      else moveActive(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      if (!isOpen) open();
      setActive(enabledIndices()[0] ?? -1);
    } else if (event.key === "End") {
      event.preventDefault();
      if (!isOpen) open();
      const enabled = enabledIndices();
      setActive(enabled[enabled.length - 1] ?? -1);
    } else if (event.key === "Tab" && isOpen) {
      close();
    } else if ((event.key === "Enter" || event.key === " ") && isOpen) {
      event.preventDefault();
      choose(activeIndex);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      close();
    } else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const now = Date.now();
      typeahead = now - typeaheadTime > 700 ? event.key : typeahead + event.key;
      typeaheadTime = now;
      const start = Math.max(0, enabledIndices().indexOf(activeIndex) + 1);
      const enabled = enabledIndices();
      const ordered = [...enabled.slice(start), ...enabled.slice(0, start)];
      const match = ordered.find((index) =>
        items[index]?.label.toLocaleLowerCase().startsWith(typeahead.toLocaleLowerCase()),
      );
      if (match !== undefined) {
        if (!isOpen) open();
        setActive(match);
      }
    }
  });

  optionNodes.forEach((node, index) => {
    const optionTemplate = optionTemplates[index];
    const optionHandler = optionTemplate
      ? selectOptionHandlers.get(optionTemplate)
      : undefined;
    if (optionHandler?.events) {
      for (const [eventName, handler] of Object.entries(optionHandler.events)) {
        if (handler) node.addEventListener(eventName, handler as EventListener);
      }
    }
    node.addEventListener("pointerdown", (event) => event.preventDefault());
    node.addEventListener("click", () => choose(index));
    node.addEventListener("pointermove", () => {
      if (!items[index]?.disabled && isOpen) setActive(index);
    });
  });

  control.addEventListener("invalid", (event) => {
    event.preventDefault();
    trigger.focus();
    trigger.setAttribute("aria-invalid", "true");
  });

  syncSelection(initialValue);

  const destroy = () => {
    if (destroyed) return;
    close();
    destroyed = true;
    lifecycleObserver?.disconnect();
    lifecycleObserver = undefined;
    if (closeTimer !== undefined) {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    }
    listbox.parentNode?.removeChild(listbox);
  };

  const MutationObserverConstructor =
    doc.defaultView?.MutationObserver ?? globalThis.MutationObserver;
  if (MutationObserverConstructor && doc.documentElement) {
    hasBeenConnected = wrapper.isConnected;
    lifecycleObserver = new MutationObserverConstructor(() => {
      if (wrapper.isConnected) {
        hasBeenConnected = true;
      } else if (hasBeenConnected) {
        destroy();
      }
    });
    lifecycleObserver.observe(doc.documentElement, { childList: true, subtree: true });
  }

  Object.defineProperties(wrapper, {
    control: { configurable: false, enumerable: true, value: control, writable: false },
    trigger: { configurable: false, enumerable: true, value: trigger, writable: false },
    listbox: { configurable: false, enumerable: true, value: listbox, writable: false },
    value: {
      configurable: false,
      enumerable: true,
      get: () => selectedValue,
      set: (nextValue: string) => syncSelection(nextValue),
    },
    open: { configurable: false, enumerable: false, value: open },
    close: { configurable: false, enumerable: false, value: close },
    destroy: { configurable: false, enumerable: false, value: destroy },
  });

  return wrapper;
}

export interface SelectPartProps extends ComponentOptions<HTMLDivElement> {
  value?: string;
  disabled?: boolean;
  /** Custom DOM content rendered in the trigger icon slot. */
  icon?: TinyChild;
  /** Content rendered before an option label, or before the selected value on Select. */
  startIcon?: TinyChild;
  /** Content rendered after an option label. */
  endIcon?: TinyChild;
}

type SelectOptionHandlers = {
  events?: ComponentOptions<HTMLDivElement>["events"];
};

const selectOptionHandlers = new WeakMap<Node, SelectOptionHandlers>();
const selectTriggerHandlers = new WeakMap<Node, SelectOptionHandlers>();

function flattenChildren(children: TinyChild | undefined): Node[] {
  if (children === undefined || children === null || typeof children === "boolean")
    return [];
  if (Array.isArray(children)) return children.flatMap((child) => flattenChildren(child));
  if (typeof children === "string" || typeof children === "number") {
    const doc = globalThis.document;
    return doc ? [doc.createTextNode(String(children))] : [];
  }
  const node = children as Node;
  if (node.nodeType === 11)
    return [...node.childNodes].flatMap((child) => flattenChildren(child));
  return [node];
}

function isSlot(node: Node, slot: string): node is HTMLElement {
  return (
    node.nodeType === 1 &&
    "getAttribute" in node &&
    (node as Element).getAttribute("data-slot") === slot
  );
}

function getNodeText(node: Node): string {
  if (node.nodeType === 3) return node.textContent ?? "";
  return [...node.childNodes].map(getNodeText).join("");
}

function createChevron(doc: Document): HTMLSpanElement {
  return createElement("span", {
    document: doc,
    className: chevronStyles,
    attributes: { "aria-hidden": "true", "data-slot": "select-chevron" },
  });
}

function createSelectPart(slot: string, props: SelectPartProps = {}): HTMLDivElement {
  const doc = props.document ?? globalThis.document;
  if (!doc)
    throw new Error("TinyUI: a DOM Document is required to compose Select parts.");
  const attributes: Record<string, string | boolean> = { "data-slot": slot };
  if (props.value !== undefined) attributes["data-value"] = props.value;
  if (props.disabled) attributes["aria-disabled"] = true;
  return createElement(
    "div",
    {
      document: doc,
      className: props.className,
      attributes,
      events: props.events,
    },
    ...(props.children === undefined ? [] : [props.children]),
  );
}

function SelectTrigger(props: SelectPartProps): HTMLDivElement {
  const marker = createSelectPart("select-trigger-template", props);
  selectTriggerHandlers.set(marker, { events: props.events });
  return marker;
}

function SelectValue(props: SelectPartProps = {}): HTMLSpanElement {
  const doc = props.document ?? globalThis.document;
  if (!doc)
    throw new Error("TinyUI: a DOM Document is required to compose Select.Value.");
  return createElement("span", {
    document: doc,
    className: cn("min-w-0 flex-1 truncate", props.className),
    attributes: { "data-slot": "select-value-template" },
  });
}

function SelectIcon(props: SelectPartProps = {}): HTMLSpanElement {
  const doc = props.document ?? globalThis.document;
  if (!doc) throw new Error("TinyUI: a DOM Document is required to compose Select.Icon.");
  const hasCustomIcon = props.icon !== undefined && props.icon !== null;
  return createElement(
    "span",
    {
      document: doc,
      className: cn(
        hasCustomIcon
          ? "pointer-events-none absolute right-3.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center text-slate-500 [&>svg]:size-full"
          : chevronStyles,
        props.className,
      ),
      attributes: {
        "aria-hidden": "true",
        "data-slot": "select-icon-template",
        "data-custom-icon": hasCustomIcon,
      },
    },
    ...(hasCustomIcon ? [props.icon as TinyChild] : []),
  );
}

function SelectOptions(props: SelectPartProps): HTMLDivElement {
  return createSelectPart("select-options-template", props);
}

function SelectOptionPart(props: SelectPartProps): HTMLDivElement {
  if (props.value === undefined)
    throw new TypeError("TinyUI Select.Option requires a value.");
  const doc = props.document ?? globalThis.document;
  if (!doc)
    throw new Error("TinyUI: a DOM Document is required to compose Select.Option.");
  const content: TinyChild[] = [];
  if (props.startIcon !== undefined && props.startIcon !== null) {
    content.push(
      createIconContainer(
        doc,
        "select-option-start-icon",
        props.startIcon,
        "mr-2 inline-flex shrink-0 items-center justify-center",
      ),
    );
  }
  if (props.children !== undefined) content.push(props.children);
  if (props.endIcon !== undefined && props.endIcon !== null) {
    content.push(
      createIconContainer(
        doc,
        "select-option-end-icon",
        props.endIcon,
        "ml-auto inline-flex shrink-0 items-center justify-center",
      ),
    );
  }
  const marker = createSelectPart("select-option-template", {
    ...props,
    children: content,
  });
  selectOptionHandlers.set(marker, { events: props.events });
  return marker;
}

function createIconContainer(
  doc: Document,
  slot: string,
  icon: TinyChild,
  className: string,
): HTMLSpanElement {
  return createElement(
    "span",
    {
      document: doc,
      className,
      attributes: { "aria-hidden": "true", "data-slot": slot },
    },
    icon,
  );
}

/** Compound Select API. Every part composes to native DOM before the root is created. */
export const Select = Object.assign(createSelect, {
  Trigger: SelectTrigger,
  Value: SelectValue,
  Icon: SelectIcon,
  Options: SelectOptions,
  Option: SelectOptionPart,
});
