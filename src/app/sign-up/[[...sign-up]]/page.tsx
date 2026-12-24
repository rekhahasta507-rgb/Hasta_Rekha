import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Create Account — Hasta Rekha",
  description: "Create a Hasta Rekha account to book personal palmistry and Jathakam readings.",
};

export default async function SignUpPage({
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
          <SignUp
            path="/sign-up"
            routing="path"
            signInUrl="/sign-in"
            fallbackRedirectUrl={redirect}
            forceRedirectUrl={redirect}
          />
        </Suspense>
      </div>
    </main>
  );
}
