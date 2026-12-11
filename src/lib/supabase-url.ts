/**
 * Accepts the Supabase address however it was pasted ("abcd.supabase.co",
 * "https://abcd.supabase.co/rest/v1/", with spaces...) and returns the
 * form the Supabase library needs: "https://abcd.supabase.co".
 */
export function normalizeSupabaseUrl(raw: string | undefined): string {
  let v = (raw ?? "").trim();
  if (!v) return "";
  if (!/^https?:\/\//i.test(v)) v = `${/^(localhost|127\.0\.0\.1)(:|\/|$)/.test(v) ? "http" : "https"}://${v}`;
  try {
    return new URL(v).origin;
  } catch {
    return v.replace(/\/+$/, "");
  }
}
