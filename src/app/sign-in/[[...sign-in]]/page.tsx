import type { Metadata } from "next";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign In — Hasta Rekha",
  description: "Sign in to your Hasta Rekha account to book or manage your consultations.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { redirect_url } = await searchParams;
  const redirect = redirect_url || "/";

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-16">
      <div className="flex w-full max-w-md justify-center">
        <Suspense fallback={null}>
          <SignIn
            path="/sign-in"
            routing="path"
            signUpUrl="/sign-up"
            fallbackRedirectUrl={redirect}
            forceRedirectUrl={redirect}
          />
        </Suspense>
      </div>
    </main>
  );
}
