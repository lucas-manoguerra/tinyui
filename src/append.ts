import type { TinyChild } from "./types.js";

export function append<T extends Node>(parent: T, ...children: TinyChild[]): T {
  const ownerDocument = getOwnerDocument(parent);
  for (const child of children) appendChild(parent, child, ownerDocument);
  return parent;
}

function getOwnerDocument(node: Node): Document {
  if (node.nodeType === 9) return node as Document;
  if (node.ownerDocument) return node.ownerDocument;
  throw new Error("TinyUI: the parent node must belong to a Document.");
}

function appendChild(parent: Node, child: TinyChild, ownerDocument: Document): void {
  if (isTinyChildArray(child)) {
    for (const nestedChild of child) appendChild(parent, nestedChild, ownerDocument);
    return;
  }
  if (child === null || child === undefined || typeof child === "boolean") return;
  if (typeof child === "string" || typeof child === "number") {
    parent.appendChild(ownerDocument.createTextNode(String(child)));
    return;
  }
  parent.appendChild(child);
}

function isTinyChildArray(child: TinyChild): child is readonly TinyChild[] {
  return Array.isArray(child);
}
