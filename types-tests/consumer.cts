import TinyUI = require("tinyui");
import Components = require("tinyui/components");
import Utils = require("tinyui/utils");

const button = TinyUI.Button(
  {
    variant: "destructive",
    size: "sm",
    className: { "font-bold": true },
    properties: { name: "delete" },
  },
  "Delete",
);

const input = TinyUI.Input({
  type: "search",
  placeholder: "Search",
  disabled: false,
});

const card = TinyUI.Card(
  {},
  TinyUI.CardHeader({}, TinyUI.CardTitle({}, "Search")),
  TinyUI.CardContent({}, input),
  TinyUI.CardFooter({}, button),
);

const badge = TinyUI.Badge({ variant: "warning" }, "Pending");
const compactButton = Components.Button({ size: "icon", variant: "ghost" });
const classes = Utils.cn("p-2", "p-4");

void [card, badge, compactButton, classes];
