import { defineController, on } from "@mewhhaha/ruwuter/browser";

export default defineController<{ props: { initial: number }; refs: { count: HTMLSpanElement } }>(
  ({ root, props, refs, signal }) => {
    let count = props.initial;
    on(root).click(
      () => {
        refs.count.textContent = String(++count);
      },
      { signal },
    );
  },
);
