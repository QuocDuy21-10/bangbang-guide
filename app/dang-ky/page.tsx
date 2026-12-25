import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { PAGE_METADATA, buildPageMetadata } from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.register);

export default function RegisterPage() {
  return (
    <Suspense>
      <AuthPageShell initialMode="register" />
    </Suspense>
  );
}
