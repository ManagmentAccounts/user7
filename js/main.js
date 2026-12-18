const statusEl = document.getElementById("status");
const money = value => Number(value || 0).toLocaleString("en-US");
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

async function loadTables() {
  if (!window.db) {
    statusEl.textContent = "ابتدا آدرس و کلید Supabase را در فایل js/config.js وارد کنید.";
    return;
  }
  const [charges, claims] = await Promise.all([
    db.from("charges").select("*").order("id"),
    db.from("claims").select("*").order("id")
  ]);
  if (charges.error || claims.error) {
    statusEl.textContent = "خطا در دریافت اطلاعات: " + (charges.error?.message || claims.error?.message);
    return;
  }
  document.getElementById("charges-body").innerHTML = charges.data.length
    ? charges.data.map(x => `<tr><td>${safe(x.name)}</td><td>${safe(x.broker)}</td><td>${money(x.amount)}</td></tr>`).join("")
    : '<tr><td colspan="3">اطلاعاتی ثبت نشده است.</td></tr>';
  document.getElementById("claims-body").innerHTML = claims.data.length
    ? claims.data.map(x => `<tr><td>${safe(x.name)}</td><td>${money(x.monthly_amount)}</td><td class="${Number(x.principal_amount) < 0 ? "negative" : "positive"}">${money(x.principal_amount)}</td></tr>`).join("")
    : '<tr><td colspan="3">اطلاعاتی ثبت نشده است.</td></tr>';
}
loadTables();
