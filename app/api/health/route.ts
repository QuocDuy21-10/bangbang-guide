import { NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const { url, key } = getSupabaseEnv();

  if (!url || !key) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Supabase environment variables are not configured. Copy .env.example to .env.local and fill in your credentials.",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.getClaims();

    if (error) {
      return NextResponse.json(
        { ok: false, configured: true, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, configured: true });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
