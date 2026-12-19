import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL } from "./clients";

// A client that acts AS the logged-in admin (reads the login
// cookie). Used by admin pages and Server Actions, so the database
// security rules know who is asking.
export async function createSessionClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Pages can't set cookies; proxy.ts refreshes them instead.
        }
      },
    },
  });
}

// Returns the logged-in user's email if they are an admin, otherwise null.
export async function getAdminEmail(): Promise<string | null> {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email as string | undefined;
  if (!email) return null;
  // is_admin() is defined in supabase/schema.sql
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin ? email : null;
}
