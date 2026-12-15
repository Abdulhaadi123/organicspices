"use client";

import { useState } from "react";
import { z } from "zod";
import { BRAND } from "@/data/brand";
import { api } from "@/lib/api";
import { phoneSchema, readForm } from "@/lib/commerce/order";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Honeypot } from "@/components/ui/Honeypot";

const schema = z.object({
  business: z.string().trim().min(2, "Enter the name of your business."),
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  phone: phoneSchema,
  city: z.string().trim().min(2, "Enter your city."),
  kind: z.string(),
  need: z.string().trim().min(15, "Tell us what you need, at least 15 characters.").max(1500, "Use fewer than 1,500 characters."),
});

export function WholesaleForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  if (sent)
    return (
      <div role="status" className="panel p-6">
        <p className="font-semibold">Thank you. Your enquiry is ready.</p>
        <p className="mt-1">{BRAND.live || !BRAND.preview ? "We reply within two working days with prices and delivery details." : "The enquiry form is not connected in this preview, so nothing was sent."}</p>
      </div>
    );

  return (
    <form
      noValidate
      className="panel relative grid gap-4 p-5 sm:grid-cols-2 sm:p-7"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const result = readForm(schema, data);
        if (result.errors) return setErrors(result.errors);
        setErrors({});
        setFailure("");
        if (BRAND.live) {
          const v = result.values;
          setBusy(true);
          const res = await api("POST", "/api/contact", {
            name: v.name,
            email: v.email,
            topic: "wholesale",
            message: v.need,
            extra: `Business: ${v.business}\nType: ${v.kind}\nCity: ${v.city}\nMobile: ${v.phone}`,
            website: String(data.get("website") ?? ""),
          });
          setBusy(false);
          if (!res.ok) return setFailure(res.error);
        }
        setSent(true);
      }}
    >
      <Honeypot />
      <Input label="Business name" name="business" autoComplete="organization" error={errors.business} />
      <Input label="Your name" name="name" autoComplete="name" error={errors.name} />
      <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      <Input label="Mobile number" name="phone" type="tel" autoComplete="tel" placeholder="0300 1234567" error={errors.phone} />
      <Input label="City" name="city" autoComplete="address-level2" error={errors.city} />
      <Select label="Type of business" name="kind" defaultValue="restaurant">
        <option value="restaurant">Restaurant or caterer</option>
        <option value="shop">Shop or grocery</option>
        <option value="event">Wedding or event</option>
        <option value="corporate">Corporate gifting</option>
        <option value="other">Something else</option>
      </Select>
      <div className="sm:col-span-2">
        <Textarea label="What do you need?" name="need" rows={5} hint="List the spices, the sizes and roughly how much you use each month." error={errors.need} />
      </div>
      <div className="sm:col-span-2">
        {failure && (
          <p role="alert" className="mb-3 text-sm font-semibold text-chilli-deep">
            {failure}
          </p>
        )}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Sending" : "Send enquiry"}
        </button>
      </div>
    </form>
  );
}
