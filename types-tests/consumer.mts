import { cn, createElement, listen, type ElementOptions } from "tinyui";

const options: ElementOptions<HTMLButtonElement> = {
  className: ["rounded-md", "px-3", { "font-medium": true }],
  events: {
    click: (event) => {
      if (event.currentTarget instanceof HTMLButtonElement) {
        event.currentTarget.disabled = true;
      }
    },
  },
};

const button = createElement("button", options, "Save");
const mergedClasses: string = cn("px-2", "px-4", false, {
  "font-semibold": true,
});
void mergedClasses;

listen(button, "click", (event) => {
  if (event.currentTarget instanceof HTMLButtonElement) {
    event.currentTarget.disabled = true;
  }
});
