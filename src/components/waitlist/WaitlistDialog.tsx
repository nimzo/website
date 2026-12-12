"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/ui/Icon";
import { PrimaryButton } from "@/components/ui/primitives";
import { getLenis } from "@/lib/lenis";
import { BUTTONS, CLOUDS, DEVELOPERS, HEARD, IAC, INDUSTRIES, ROLES, checkAnswers, type FieldErrors, type JoinFrom, type JoinRequest } from "@/lib/waitlist";
import { visitDetails } from "./visit";

const FAILED = "We could not save your details. Please try again.";

declare global {
  interface Window {
    /** Plausible's event call (the script is loaded in layout.tsx). Events carry the button's place, never a person. */
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}

/**
 * One question: its label, its control and, when the answer is missing, the message. `several`: the control is a set
 * of boxes to tick, so the label names the set and tells a screen reader that several can be chosen (the boxes show it).
 * `wide`: the question takes the whole row where the form has two columns.
 */
function Field({ id, label, error, several = false, wide = false, children }: { id: string; label: string; error?: string; several?: boolean; wide?: boolean; children: ReactNode }) {
  const text = "text-[13px] font-medium leading-[1.2] text-fg";
  return (
    <div
      role={several ? "group" : undefined}
      aria-labelledby={several ? `${id}-label` : undefined}
      aria-describedby={several && error ? `${id}-error` : undefined}
      className={`flex flex-col gap-1.5 ${wide ? "sm:col-span-2" : ""}`}
    >
      {several ? (
        <span id={`${id}-label`} className={text}>
          {label}
          <span className="sr-only">, choose one or more</span>
        </span>
      ) : (
        <label htmlFor={id} className={text}>
          {label}
        </label>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[13px] leading-[1.35] text-block">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * The wait list form, in a dialog. One per page (layout.tsx). It opens on a click on any link to `/#join`: the
 * "Join the wait list" buttons (`JoinButton`) and the links to the wait list in an article's text. The form is put
 * in the page the first time it opens and then kept, so closing it by mistake loses nothing. What it sends, and what
 * the server adds, is in docs/agents/workflow.md; the line above the button tells the visitor.
 */
export function WaitlistDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const opened = useRef(0);
  const pressedOutside = useRef(false);
  const id = useId();
  const [used, setUsed] = useState(false);
  const [from, setFrom] = useState<JoinFrom>("nav");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const el = dialog.current!;
    const open = (e: MouseEvent) => {
      // a link to /#join, clicked plainly (a click that asks for a new tab or window gets the link itself)
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!a || a.origin !== location.origin || a.pathname !== "/" || a.hash !== "#join") return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || el.open) return;
      e.preventDefault();
      e.stopPropagation(); // or SmoothScroll would glide to the closing card
      // a button says where it sits; a link in running text can only be in an article
      const button = a.dataset.join && Object.hasOwn(BUTTONS, a.dataset.join) ? (a.dataset.join as JoinFrom) : "article";
      flushSync(() => {
        setUsed(true);
        setFrom(button);
      });
      opened.current = Date.now();
      el.showModal();
      getLenis()?.stop(); // the page behind must not glide under the form
      // A mouse or trackpad goes straight to the first field. On a touch screen that would raise the keyboard over
      // the form before it has been read, so the dialog itself takes the focus.
      const first = el.querySelector<HTMLElement>("input:not([tabindex])");
      (first && window.matchMedia("(hover: hover) and (pointer: fine)").matches ? first : el).focus();
      window.plausible?.("Wait list opened", { props: { button: BUTTONS[button] } });
    };
    const close = () => el.close();
    const closed = () => getLenis()?.start();
    document.addEventListener("click", open, true); // before the page's own click handlers
    window.addEventListener("popstate", close); // Back leaves the page: the form does not follow to the next one
    el.addEventListener("close", closed);
    return () => {
      document.removeEventListener("click", open, true);
      window.removeEventListener("popstate", close);
      el.removeEventListener("close", closed);
    };
  }, []);

  useEffect(() => {
    if (status === "done") thanks.current?.focus(); // so a screen reader reads the confirmation
  }, [status]);

  const showErrors = (found: FieldErrors) => {
    setErrors(found);
    const first = form.current?.elements.namedItem(Object.keys(found)[0]);
    ((first instanceof RadioNodeList ? first[0] : first) as HTMLElement | null)?.focus(); // boxes share a name: the first one
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status !== "idle") return;
    const data = new FormData(e.currentTarget);
    const { fax = "", ...typed } = Object.fromEntries(data) as Record<string, string>;
    const answers = { ...typed, cloud: data.getAll("cloud") as string[] }; // every box ticked, not only the last one
    const checked = checkAnswers(answers);
    if (!checked.ok) return showErrors(checked.errors);
    setErrors({});
    setFailure("");
    setStatus("sending");
    try {
      const request: JoinRequest = { answers, button: from, fax, visit: await visitDetails(opened.current) };
      const res = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(request) });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; errors?: FieldErrors; message?: string } | null;
      if (res.ok && body?.ok) {
        setEmail(checked.answers.email);
        setStatus("done");
        window.plausible?.("Wait list joined", { props: { button: BUTTONS[from] } });
        return;
      }
      if (body?.errors) showErrors(body.errors);
      else setFailure(body?.message ?? FAILED);
    } catch {
      setFailure(FAILED);
    }
    setStatus("idle");
  }

  // An error leaves as soon as its field is edited.
  const edited = (e: FormEvent<HTMLFormElement>) => {
    const name = (e.target as HTMLInputElement).name as keyof FieldErrors;
    if (errors[name])
      setErrors((all) => {
        const rest = { ...all };
        delete rest[name];
        return rest;
      });
  };

  // A click on the dimmed page closes the form. A press that starts in a field and ends outside (selecting text)
  // does not, and neither does Enter, whose click event has no position.
  const outside = (e: ReactMouseEvent<HTMLDialogElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom);
  };

  const field = (name: string) => {
    const error = errors[name as keyof FieldErrors];
    return { id: `${id}-${name}`, name, className: "field", "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-${name}-error` : undefined };
  };
  const select = (name: string, options: readonly string[]) => (
    <span className="relative">
      <select {...field(name)} defaultValue="" required>
        <option value="">Choose</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon name="caretDown" size={12} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
    </span>
  );
  // One or more of the options: a box to tick for each (`.choice` in globals.css).
  const boxes = (name: keyof FieldErrors, options: readonly string[]) => (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className="choice">
          <input type="checkbox" name={name} value={o} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${id}-${name}-error` : undefined} />
          {o}
        </label>
      ))}
    </div>
  );

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      tabIndex={-1}
      data-lenis-prevent
      onPointerDown={(e) => (pressedOutside.current = outside(e))}
      onClick={(e) => pressedOutside.current && outside(e) && e.currentTarget.close()}
      className="sheet m-auto max-h-[calc(100dvh-24px)] w-[min(612px,calc(100%-24px))] max-w-none flex-col rounded-[28px] border border-line bg-sunken p-1.5 text-fg shadow-[0_40px_90px_-8px_rgb(41_26_13/0.35)] open:flex"
    >
      {used && (
        <>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="round absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-line bg-card text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg sm:right-5 sm:top-5"
          >
            <Icon name="x" size={16} />
          </button>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[22px] bg-card px-5 pb-6 pt-7 sm:px-8 sm:pb-8 sm:pt-9">
            {status === "done" ? (
              <div className="flex flex-col items-start gap-5 pb-2 pt-1">
                <span className="grid size-10 place-items-center rounded-[11px] bg-pass-soft text-pass">
                  <Icon name="checkCircle" size={22} />
                </span>
                <h2 id={`${id}-title`} ref={thanks} tabIndex={-1} className="display text-[30px] leading-[1.05] sm:text-[36px]">
                  You’re on <em>the list.</em>
                </h2>
                <p className="max-w-[440px] text-[16px] leading-[1.5] text-muted">
                  We’ll write to <span className="break-all text-fg">{email}</span> when we open access.
                </p>
                <button
                  type="button"
                  onClick={() => dialog.current?.close()}
                  className="round mt-1 h-11 rounded-full border border-line-strong px-5 text-[15px] font-medium text-fg transition-colors duration-200 hover:border-fg"
                >
                  Close
                </button>
              </div>
            ) : (
              <form ref={form} noValidate onSubmit={submit} onChange={edited} className="flex flex-col gap-6">
                <div className="flex flex-col gap-3 pr-10">
                  <h2 id={`${id}-title`} className="display text-[30px] leading-[1.05] sm:text-[36px]">
                    Join the <em>wait list.</em>
                  </h2>
                  <p className="text-[16px] leading-[1.5] text-muted">Tell us who you are. We’ll write when we open access.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id={`${id}-name`} label="Name" error={errors.name}>
                    <input {...field("name")} type="text" autoComplete="name" required />
                  </Field>
                  <Field id={`${id}-email`} label="Work email" error={errors.email}>
                    <input {...field("email")} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} required />
                  </Field>
                  <Field id={`${id}-role`} label="Role" error={errors.role}>
                    {select("role", ROLES)}
                  </Field>
                  <Field id={`${id}-developers`} label="# of developers in your company" error={errors.developers}>
                    {select("developers", DEVELOPERS)}
                  </Field>
                  <Field id={`${id}-industry`} label="Industry" error={errors.industry}>
                    {select("industry", INDUSTRIES)}
                  </Field>
                  <Field id={`${id}-iac`} label="IaC" error={errors.iac}>
                    {select("iac", IAC)}
                  </Field>
                  <Field id={`${id}-cloud`} label="Cloud" error={errors.cloud} several wide>
                    {boxes("cloud", CLOUDS)}
                  </Field>
                  <Field id={`${id}-heard`} label="How you heard about Nimzo" error={errors.heard} wide>
                    {select("heard", HEARD)}
                  </Field>
                </div>

                {/* A field people never see or reach. A script that fills in every field gives itself away. */}
                <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
                  <label htmlFor={`${id}-fax`}>Fax</label>
                  <input id={`${id}-fax`} name="fax" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="flex flex-col gap-4">
                  <p className="text-[13px] leading-[1.5] text-muted">
                    Nimzo keeps your answers with your IP address, approximate location, browser and device details, and how you
                    reached this form, to manage the wait list.
                  </p>
                  {failure && (
                    <p role="alert" className="text-[14px] leading-[1.4] text-block">
                      {failure}
                    </p>
                  )}
                  <PrimaryButton type="submit" disabled={status === "sending"} className="w-full justify-between sm:w-auto sm:self-start">
                    {status === "sending" ? "Joining…" : "Join the wait list"}
                  </PrimaryButton>
                </div>
              </form>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
