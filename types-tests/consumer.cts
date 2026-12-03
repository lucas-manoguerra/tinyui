import TinyUI = require("tinyui");

const button = TinyUI.createElement("button", {
  properties: { type: "button", disabled: false },
});

TinyUI.listen(button, "click", (event) => {
  if (event.currentTarget instanceof HTMLButtonElement) {
    event.currentTarget.disabled = true;
  }
});
