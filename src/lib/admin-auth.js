import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME, isValidSessionToken } from "@/lib/admin-session";

export async function isAdminLoggedIn() {
  const cookieStore = await cookies();
  return isValidSessionToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
}

// Call this first in every admin-only server action
export async function requireAdmin() {
  if (!(await isAdminLoggedIn())) {
    throw new Error("Please log in to the admin panel again.");
  }
}
