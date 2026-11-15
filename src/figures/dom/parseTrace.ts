import type { Lens } from "@/content/types";
import type { DomNode, Token } from "./tree";

// Fig. 02, deep view: how the parser really builds the tree. It reads one token at a time and keeps a
// stack of the elements that are still open. A start tag makes a node, hangs it under the top of the
// stack, and pushes it. Text makes a node under the top of the stack. An end tag pops. That's all:
// "make nodes" and "link parents" happen in the same pass.

export type ParseStep = {
  kind: Token["kind"];
  nodeId: string; // the node this token made (start, text) or closed (end)
  parentId: string | null; // start and text: the top of the stack when the token arrived
  autoClosed: string[]; // elements left open that the parser closed by itself, just before this token
  stack: string[]; // ids of the open elements once the token is handled, bottom first
};

// One step per token, in the order `tokenize` writes them. `omitEndTagsOf` are elements whose closing tag
// was never written: the parser closes each one itself when the next token arrives.
export function parseTrace(root: DomNode, omitEndTagsOf: string[] = []): ParseStep[] {
  const steps: ParseStep[] = [];
  const stack: string[] = [];
  let unclosed: string[] = [];
  const closeLeftOpen = () => {
    const closed = unclosed;
    closed.forEach(() => stack.pop());
    unclosed = [];
    return closed;
  };

  function visit(node: DomNode) {
    const autoClosed = closeLeftOpen();
    const parentId = stack.at(-1) ?? null;
    if (node.kind === "text") {
      steps.push({ kind: "text", nodeId: node.id, parentId, autoClosed, stack: [...stack] });
      return;
    }
    stack.push(node.id);
    steps.push({ kind: "start", nodeId: node.id, parentId, autoClosed, stack: [...stack] });
    node.children.forEach(visit);
    if (omitEndTagsOf.includes(node.id)) {
      unclosed.push(node.id); // still on the stack until the next token shows up
      return;
    }
    const closedFirst = closeLeftOpen();
    stack.pop();
    steps.push({ kind: "end", nodeId: node.id, parentId: null, autoClosed: closedFirst, stack: [...stack] });
  }

  visit(root);
  return steps;
}

// What the parser just did, in one or two sentences. `label` gives a node's tag name or its words.
export function parseLine(step: ParseStep | null, label: (id: string) => string, lens: Lens): string {
  const tag = (id: string) => `<${label(id)}>`;
  if (lens === "vibe") {
    if (!step) return "The room starts empty. The host reads the guest list one entry at a time, left to right.";
    const first = step.autoClosed.map((id) => `${tag(id)} never said goodbye, so the host saw them out first. Then: `).join("");
    if (step.kind === "start") {
      const joins = step.parentId ? `becomes a child of ${tag(step.parentId)}, the last one still in the room` : "the first one in";
      return `${first}${tag(step.nodeId)} arrives: ${joins}, and stays in the room.`;
    }
    if (step.kind === "text") return `${first}“${label(step.nodeId)}” is said: it belongs to ${tag(step.parentId!)}, the last one still in the room.`;
    const done = step.stack.length === 0 ? " The room is empty: the family tree is complete." : "";
    return `${first}${tag(step.nodeId)} leaves the room. Nobody else can be its child now.${done}`;
  }

  if (!step) return "The stack starts empty. The parser reads one token at a time, left to right.";
  const first = step.autoClosed.map((id) => `${tag(id)} was still open, so the parser closed it first. No error. Then: `).join("");
  if (step.kind === "start") {
    const attach = step.parentId ? `attach it under ${tag(step.parentId)}, the top of the stack` : "it's the root";
    return `${first}Start tag ${tag(step.nodeId)}: make an element node, ${attach}, and push it on the stack.`;
  }
  if (step.kind === "text") {
    return `${first}Text “${label(step.nodeId)}”: make a text node and attach it under ${tag(step.parentId!)}, the top of the stack. Text is never pushed: nothing can go inside it.`;
  }
  const done = step.stack.length === 0 ? " The stack is empty: the tree is complete." : "";
  return `${first}End tag: pop ${tag(step.nodeId)} off the stack. It's finished: nothing more can go inside it.${done}`;
}
