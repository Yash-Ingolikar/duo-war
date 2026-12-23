/** Small helpers for building screens without a framework. */
type Child = Node | string | null | undefined | false;
type Props = { class?: string; html?: string; onclick?: (e: MouseEvent) => void; [name: string]: unknown };

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k === 'html') e.innerHTML = String(v); // only ever given our own fixed text
    else if (k === 'onclick') e.addEventListener('click', v as EventListener);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  if (tag === 'button' && !props.type) e.setAttribute('type', 'button');
  e.append(...children.filter((c): c is Node | string => !!c || c === ''));
  return e;
}
export const setText = (e: Element, text: string) => { if (e.textContent !== text) e.textContent = text; };
