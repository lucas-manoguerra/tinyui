import TinyUI = require("tinyui");

const button = TinyUI.createElement("button", {
  className: ["rounded-md", { "font-medium": true }],
  properties: { type: "button", disabled: false },
});

const mergedClasses: string = TinyUI.cn("px-2", "px-4");
void mergedClasses;

TinyUI.listen(button, "click", (event) => {
  if (event.currentTarget instanceof HTMLButtonElement) {
    event.currentTarget.disabled = true;
  }
});
