"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_SECONDS,
  createSessionToken,
  isAdminConfigured,
  isCorrectPassword,
} from "@/lib/admin-session";

const ADMIN_USERNAME = "admin";

export async function loginAdmin(username, password) {
  if (!isAdminConfigured()) {
    console.error("[Admin] ADMIN_PASSWORD or ADMIN_SESSION_SECRET is missing on the server.");
    return { success: false, error: "Admin login is not configured on the server." };
  }

  const isAdminUser = typeof username === "string" && username.trim().toLowerCase() === ADMIN_USERNAME;
  if (isAdminUser && isCorrectPassword(password)) {
    const cookieStore = await cookies();
    cookieStore.set({
      name: ADMIN_COOKIE_NAME,
      value: createSessionToken(),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: ADMIN_SESSION_SECONDS,
      path: "/",
    });
    return { success: true };
  }
  return { success: false, error: "Invalid credentials" };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect("/admin/login");
}
