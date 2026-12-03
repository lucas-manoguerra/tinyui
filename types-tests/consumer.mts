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
