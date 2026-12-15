"use client";

import { useState } from "react";
import { z } from "zod";
import { BRAND } from "@/data/brand";
import { api } from "@/lib/api";
import { readForm } from "@/lib/commerce/order";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Honeypot } from "@/components/ui/Honeypot";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  topic: z.string(),
  order: z.string().trim().max(20),
  message: z.string().trim().min(10, "Tell us a little more, at least 10 characters.").max(1500, "Use fewer than 1,500 characters."),
});

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  if (sent)
    return (
      <div role="status" className="panel p-5">
        <p className="font-semibold">Thank you for writing to us.</p>
        <p className="mt-1">{BRAND.live || !BRAND.preview ? "We reply within two working days." : "The contact form is not connected in this preview, so your message was not sent."}</p>
      </div>
    );

  return (
    <form
      noValidate
      className="panel relative grid gap-4 p-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const result = readForm(schema, data);
        if (result.errors) return setErrors(result.errors);
        setErrors({});
        setFailure("");
        if (BRAND.live) {
          setBusy(true);
          const res = await api("POST", "/api/contact", { ...result.values, order: result.values.order || undefined, website: String(data.get("website") ?? "") });
          setBusy(false);
          if (!res.ok) {
            if (res.fields) setErrors(res.fields);
            return setFailure(res.error);
          }
        }
        setSent(true);
      }}
    >
      <Honeypot />
      <Input label="Name" name="name" autoComplete="name" error={errors.name} />
      <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Select label="Topic" name="topic" defaultValue="order">
        <option value="order">An order</option>
        <option value="product">A product</option>
        <option value="wholesale">Wholesale or gifting in quantity</option>
        <option value="other">Something else</option>
      </Select>
      <Input label="Order number" name="order" optional placeholder="OS-AB12CD" />
      <div className="sm:col-span-2">
        <Textarea label="Message" name="message" rows={5} error={errors.message} />
      </div>
      <div className="sm:col-span-2">
        {failure && (
          <p role="alert" className="mb-3 text-sm font-semibold text-chilli-deep">
            {failure}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Sending" : "Send message"}
        </button>
      </div>
    </form>
  );
}
