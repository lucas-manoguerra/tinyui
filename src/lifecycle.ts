export function clear(parent: Element | DocumentFragment): void {
  parent.replaceChildren();
}

export function remove(node: Node): void {
  node.parentNode?.removeChild(node);
}
