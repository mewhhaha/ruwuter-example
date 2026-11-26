import type { JSX } from "@mewhhaha/ruwuter";
import { type DemoNotice, notices } from "./utils/demo.ts";

export const primary =
  "rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50";
export const secondary =
  "rounded-lg border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-50";
export const fieldClass =
  "block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2";

export function noticeFrom(request: Request) {
  const value = new URL(request.url).searchParams.get("notice");
  return value && Object.hasOwn(notices, value) ? (value as DemoNotice) : undefined;
}

export function Notice({ notice }: { notice?: DemoNotice }) {
  return notice ? (
    <p class="mb-4 rounded-lg bg-blue-50 p-3 text-blue-950" data-demo-notice="" role="status">
      {notices[notice]}
    </p>
  ) : null;
}

export function DemoForm({
  action,
  returnTo,
  fields = {},
  children,
  class: classes,
}: {
  action: string;
  returnTo: string;
  fields?: Record<string, string | number>;
  children?: JSX.HtmlNode;
  class?: string;
}) {
  return (
    <form action="/demo" method="post" class={classes}>
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {Object.entries(fields).map(([key, value]) => (
        <input type="hidden" name={key} value={String(value)} />
      ))}
      {children}
    </form>
  );
}
