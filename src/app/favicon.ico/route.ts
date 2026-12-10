import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";
import { redirectTo } from "@/lib/redirect";
import { uploadUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Browsers request /favicon.ico on their own; send them to the configured icon. */
export async function GET() {
  const settings = await getSettings().catch(() => null);
  const target = settings?.favicon ? uploadUrl(settings.favicon) : "/icon.svg";
  return target.startsWith("/") ? redirectTo(target, 302) : NextResponse.redirect(target, 302);
}
