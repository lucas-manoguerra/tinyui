import { createElement, listen, type ElementOptions } from "tinyui";

const options: ElementOptions<HTMLButtonElement> = {
  events: {
    click: (event) => {
      if (event.currentTarget instanceof HTMLButtonElement) {
        event.currentTarget.disabled = true;
      }
    },
  },
};

const button = createElement("button", options, "Save");
listen(button, "click", (event) => {
  if (event.currentTarget instanceof HTMLButtonElement) {
    event.currentTarget.disabled = true;
  }
});
