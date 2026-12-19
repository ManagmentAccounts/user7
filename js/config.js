
window.SUPABASE_URL = "https://tvdilfiwdloadkdabxun.supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable_TVfNF8RK8Pye8rsnt_Gn4g_GsdWUTQi";

window.db = null;

if (
  window.supabase &&
  window.SUPABASE_URL.startsWith("https://") &&
  window.SUPABASE_ANON_KEY.startsWith("sb_publishable_")
) {
  window.db = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_ANON_KEY
  );
}
