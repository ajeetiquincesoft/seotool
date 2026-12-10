import { NextResponse } from "next/server";

/**
 * Redirect within this site using a relative Location header.
 *
 * Don't build the target from `request.url`: behind the custom server (server.js, used on Plesk,
 * cPanel and Passenger) it carries the address Node listens on, such as http://0.0.0.0:3000,
 * not the public domain. Browsers resolve a relative Location against the address they used.
 */
export function redirectTo(path: string, status: 302 | 303 | 307 = 307): NextResponse {
  if (!path.startsWith("/") || path.startsWith("//")) throw new Error(`redirectTo needs a site path, got "${path}"`);
  return new NextResponse(null, { status, headers: { Location: path } });
}
