"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact, privacy } from "@/content/site";
import type { ContactField } from "@/lib/contact";
import { HONEYPOT } from "@/lib/honeypot";
import Reveal from "./Reveal";

type Errors = Partial<Record<ContactField, string>>;
type Status = "idle" | "sending" | "sent" | "error";

const FIELDS: { name: ContactField; type?: string; autoComplete?: string; multiline?: boolean }[] = [
  { name: "name", autoComplete: "name" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "message", multiline: true },
];

// zod is only needed once someone uses the form, so keep it out of the first load.
const loadSchema = () => import("@/lib/contact").then((m) => m.contactSchema);

async function fieldErrors(values: Record<string, unknown>): Promise<Errors> {
  const result = (await loadSchema()).safeParse(values);
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as ContactField;
    errors[key] ??= issue.message;
  }
  return errors;
}

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLParagraphElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  // Fields visited so far: only read in handlers, so a ref (no re-render).
  const touched = useRef<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  // Set synchronously, so a double click cannot submit twice before `status` re-renders.
  const submitting = useRef(false);

  useEffect(() => {
    if (status === "sent") thanksRef.current?.focus();
  }, [status]);

  const values = () => Object.fromEntries(new FormData(formRef.current!)) as Record<string, string>;

  // Inline validation: check a field once it has been visited, and keep it live after that.
  const revalidate = async (field: ContactField, force = false) => {
    if (!force && !touched.current[field]) return;
    const message = (await fieldErrors(values()))[field];
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const data = values();
    const found = await fieldErrors(data);
    touched.current = { name: true, email: true, message: true };
    setErrors(found);
    const firstInvalid = FIELDS.find((f) => found[f.name]);
    if (firstInvalid) {
      submitting.current = false;
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid.name}"]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setStatus("sent");
        return;
      }
      if (json.fieldErrors) {
        const server: Errors = {};
        for (const [k, v] of Object.entries(json.fieldErrors as Record<string, string[]>)) server[k as ContactField] = v?.[0];
        setErrors(server);
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
    submitting.current = false; // only reached on failure: the form can be sent again
  }

  if (status === "sent") {
    return (
      <div className="min-[1024px]:col-[8/13]">
        <p ref={thanksRef} tabIndex={-1} role="status" className="font-serif text-[length:var(--text-row)] text-ground outline-none">
          {contact.thanks}
        </p>
      </div>
    );
  }

  const sending = status === "sending";
  const input =
    "w-full border-0 border-b bg-transparent pb-3 pt-2.5 text-[length:var(--text-body)] text-ground outline-none transition-colors focus:border-ground";

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid content-start gap-tight min-[1024px]:col-[8/13]" aria-busy={sending}>
      {FIELDS.map((f, i) => {
        const id = `contact-${f.name}`;
        const error = errors[f.name];
        const props = {
          id,
          name: f.name,
          autoComplete: f.autoComplete,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
          onBlur: () => {
            touched.current[f.name] = true;
            revalidate(f.name, true);
          },
          onChange: () => revalidate(f.name),
          onFocus: loadSchema,
          className: `${input} ${error ? "border-error" : "border-ground/30"}`,
        };
        return (
          <Reveal key={f.name} variant="fade" index={i + 1}>
            <label htmlFor={id} className="label mb-1.5 block text-on-dark">
              {contact.fields[f.name]}
            </label>
            {f.multiline ? <textarea rows={3} {...props} className={`${props.className} min-h-[90px] resize-y`} /> : <input type={f.type ?? "text"} {...props} />}
            {error && (
              <p id={`${id}-error`} className="copy mt-1.5 text-error">
                {error}
              </p>
            )}
          </Reveal>
        );
      })}

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="contact-company">Company</label>
        <input id="contact-company" name={HONEYPOT} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Reveal variant="fade" index={FIELDS.length + 1} className="mt-tight">
        <button type="submit" disabled={sending} className="pill pill-light cursor-pointer border-0 disabled:cursor-wait disabled:opacity-70">
          {sending ? contact.sending : contact.submit}
        </button>
      </Reveal>
      <Reveal as="p" variant="fade" index={FIELDS.length + 2} className="copy text-on-dark">
        {privacy.formNote}{" "}
        <Link href={privacy.link.href} className="link-draw link-drawn hover:text-ground">
          {privacy.link.label}
        </Link>
      </Reveal>
      {status === "error" && (
        <p role="alert" className="copy text-error">
          {contact.error}
        </p>
      )}
    </form>
  );
}
