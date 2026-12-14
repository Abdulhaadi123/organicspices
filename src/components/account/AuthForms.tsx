"use client";

/**
 * Log in, register and password reset. Without a server these only save a name and email on this device; the password
 * is checked for length and then thrown away.
 */
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { BRAND } from "@/data/brand";
import { readForm, phoneSchema } from "@/lib/commerce/order";
import { useShopperStore } from "@/store/useShopperStore";
import { Input } from "@/components/ui/Field";

const email = z.email("Enter a valid email address.");
const password = z.string().min(8, "Use at least 8 characters.");

const loginSchema = z.object({ email, password });
const registerSchema = z.object({ name: z.string().trim().min(2, "Enter your full name."), email, phone: z.union([z.literal(""), phoneSchema]), password });
const resetSchema = z.object({ email });

/** Only ever send people to a page on this site. */
const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/account");

function Card({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="h-page">{title}</h1>
      <p className="mt-2 text-muted">{intro}</p>
      {BRAND.preview && <p className="mt-4 rounded-lg bg-mist p-3 text-sm">Preview store: accounts are not connected to a server yet. Please do not enter a real password.</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function useAuthForm<T>(schema: z.ZodType<T>, done: (values: T) => void) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = readForm(schema, new FormData(e.currentTarget));
    if (result.errors) return setErrors(result.errors);
    setErrors({});
    done(result.values);
  };
  return { errors, onSubmit };
}

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const { signIn, profile } = useShopperStore();
  const { errors, onSubmit } = useAuthForm(loginSchema, (v) => {
    const name = profile?.email === v.email ? profile.name : v.email.split("@")[0];
    signIn({ name, email: v.email, phone: profile?.email === v.email ? profile.phone : "" });
    router.push(next);
  });

  return (
    <Card title="Log in" intro="See your orders and check out faster.">
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Input label="Password" name="password" type="password" autoComplete="current-password" error={errors.password} />
        <Link href="/forgot-password" className="link -my-2 inline-block py-2 text-sm">
          Forgot your password?
        </Link>
        <button type="submit" className="btn btn-primary w-full">
          Log in
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        New here?{" "}
        <Link href="/register" className="link text-ink">
          Create an account
        </Link>
      </p>
    </Card>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const signIn = useShopperStore((s) => s.signIn);
  const { errors, onSubmit } = useAuthForm(registerSchema, (v) => {
    signIn({ name: v.name, email: v.email, phone: v.phone });
    router.push("/account");
  });

  return (
    <Card title="Create an account" intro="Keep your addresses and order history in one place.">
      <form noValidate onSubmit={onSubmit} className="space-y-4">
        <Input label="Full name" name="name" autoComplete="name" error={errors.name} />
        <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Input label="Mobile number" name="phone" type="tel" autoComplete="tel" optional error={errors.phone} />
        <Input label="Password" name="password" type="password" autoComplete="new-password" hint="At least 8 characters." error={errors.password} />
        <button type="submit" className="btn btn-primary w-full">
          Create account
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        Already have an account?{" "}
        <Link href="/login" className="link text-ink">
          Log in
        </Link>
      </p>
    </Card>
  );
}

export function ForgotForm() {
  const [sentTo, setSentTo] = useState("");
  const { errors, onSubmit } = useAuthForm(resetSchema, (v) => setSentTo(v.email));

  return (
    <Card title="Reset your password" intro="Enter your email and we will send a link to choose a new password.">
      {sentTo ? (
        <p role="status" className="panel p-4">
          {BRAND.preview ? "Password reset is not connected in this preview, so no email was sent." : `If an account exists for ${sentTo}, a reset link is on its way.`}
        </p>
      ) : (
        <form noValidate onSubmit={onSubmit} className="space-y-4">
          <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
          <button type="submit" className="btn btn-primary w-full">
            Send reset link
          </button>
        </form>
      )}
      <p className="mt-6 text-center">
        <Link href="/login" className="link">
          Back to log in
        </Link>
      </p>
    </Card>
  );
}
