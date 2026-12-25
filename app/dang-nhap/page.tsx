import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { PAGE_METADATA, buildPageMetadata } from "@/data/seo";

export const metadata: Metadata = buildPageMetadata(PAGE_METADATA.login);

export default function LoginPage() {
  return (
    <Suspense>
      <AuthPageShell initialMode="login" />
    </Suspense>
  );
}
