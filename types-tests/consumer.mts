import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  cn,
  createElement,
  listen,
  type BadgeVariant,
  type ButtonOptions,
  type InputOptions,
} from "tinyui";
import { Button as ButtonSubpath } from "tinyui/components";
import { cn as cnSubpath } from "tinyui/utils";

const buttonOptions: ButtonOptions = {
  variant: "outline",
  size: "lg",
  className: ["rounded-md", { "font-semibold": true }],
  events: {
    click: (event) => {
      if (event.currentTarget instanceof HTMLButtonElement) {
        event.currentTarget.disabled = true;
      }
    },
  },
};

const button = Button(buttonOptions, "Save");
const sameButton = ButtonSubpath({ variant: "secondary" }, "Cancel");
const inputOptions: InputOptions = {
  type: "email",
  size: "lg",
  invalid: false,
  name: "email",
  required: true,
};
const input = Input(inputOptions);
const card = Card(
  {},
  CardHeader({}, CardTitle({}, "Settings")),
  CardContent({}, input),
  CardFooter({}, button, sameButton),
);
const badgeVariant: BadgeVariant = "success";
const badge = Badge({ variant: badgeVariant }, "Enabled");
const mergedClasses: string = cn("px-2", "px-4", false, {
  "font-medium": true,
});
const subpathClasses: string = cnSubpath("py-2", "py-4");
const nativeButton = createElement("button", { className: mergedClasses }, "Native");
listen(nativeButton, "click", (event) => {
  if (event.currentTarget instanceof HTMLButtonElement) {
    event.currentTarget.disabled = true;
  }
});

void [card, badge, subpathClasses];

import { setAriaAttributes, type AriaAttributes, type AriaRole } from "tinyui";

const switchRole: AriaRole = "switch";
const switchAttributes: AriaAttributes = {
  "aria-label": "Enable notifications",
  "aria-checked": true,
  "aria-describedby": "notifications-help",
};
const accessibleButton = createElement("button", {
  role: switchRole,
  aria: switchAttributes,
});
setAriaAttributes(accessibleButton, { "aria-live": "polite" });

// @ts-expect-error aria-expanded only accepts boolean values.
const invalidAria: AriaAttributes = { "aria-expanded": "open" };

void [invalidAria, accessibleButton];

import {
  Checkbox,
  Label,
  Select,
  Separator,
  Skeleton,
  Textarea,
  type CheckboxOptions,
  type SelectOptions,
  type SeparatorOptions,
  type TextareaOptions,
} from "tinyui";

const selectOptions: SelectOptions = {
  options: [{ value: "design", label: "Design" }],
  defaultValue: "design",
};
const select = Select(selectOptions);
const nativeSelect: HTMLSelectElement = select.control;
const selectTrigger: HTMLButtonElement = select.trigger;
const selectListbox: HTMLDivElement = select.listbox;
select.value = "design";
select.open();
select.close();
const checkboxOptions: CheckboxOptions = { checked: true, required: true };
const textareaOptions: TextareaOptions = { size: "lg", rows: 4, invalid: false };
const separatorOptions: SeparatorOptions = { orientation: "vertical", decorative: false };
const checkbox = Checkbox(checkboxOptions);
const label = Label({ properties: { htmlFor: "terms" } }, "Accept terms");
const textarea = Textarea(textareaOptions);
const separator = Separator(separatorOptions);
const skeleton = Skeleton({ className: "h-4 w-24" });

void [select, checkbox, label, textarea, separator, skeleton];
