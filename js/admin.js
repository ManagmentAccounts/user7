const statusEl = document.getElementById("status");
const money = value => Number(value || 0).toLocaleString("en-US");
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[c]));

function message(text, isError=false) {
  statusEl.textContent = text;
  statusEl.style.color = isError ? "#b91c1c" : "#15803d";
}
function resetCharge() {
  document.getElementById("charge-form").reset();
  document.getElementById("charge-id").value = "";
}
function resetClaim() {
  document.getElementById("claim-form").reset();
  document.getElementById("claim-id").value = "";
}

async function refresh() {
  if (!window.db) {
    message("ابتدا آدرس و کلید Supabase را در فایل js/config.js وارد کنید.", true);
    return;
  }
  const [charges, claims] = await Promise.all([
    db.from("charges").select("*").order("id"),
    db.from("claims").select("*").order("id")
  ]);
  if (charges.error || claims.error) {
    message("خطا در دریافت اطلاعات: " + (charges.error?.message || claims.error?.message), true);
    return;
  }
  document.getElementById("charges-body").innerHTML = charges.data.length
    ? charges.data.map(x => `<tr><td>${safe(x.name)}</td><td>${safe(x.broker)}</td><td>${money(x.amount)}</td><td>
      <button class="small" data-edit-charge="${x.id}">ویرایش</button>
      <button class="small danger" data-delete-charge="${x.id}">حذف</button></td></tr>`).join("")
    : '<tr><td colspan="4">هنوز اطلاعاتی ثبت نشده است.</td></tr>';
  document.getElementById("claims-body").innerHTML = claims.data.length
    ? claims.data.map(x => `<tr><td>${safe(x.name)}</td><td>${money(x.monthly_amount)}</td><td>${money(x.principal_amount)}</td><td>
      <button class="small" data-edit-claim="${x.id}">ویرایش</button>
      <button class="small danger" data-delete-claim="${x.id}">حذف</button></td></tr>`).join("")
    : '<tr><td colspan="4">هنوز اطلاعاتی ثبت نشده است.</td></tr>';

  document.querySelectorAll("[data-edit-charge]").forEach(btn => btn.onclick = () => {
    const x = charges.data.find(v => v.id === Number(btn.dataset.editCharge));
    document.getElementById("charge-id").value = x.id;
    document.getElementById("charge-name").value = x.name;
    document.getElementById("charge-broker").value = x.broker;
    document.getElementById("charge-amount").value = x.amount;
    window.scrollTo({top: 0, behavior: "smooth"});
  });
  document.querySelectorAll("[data-delete-charge]").forEach(btn => btn.onclick = async () => {
    if (!confirm("این ردیف حذف شود؟")) return;
    const {error} = await db.from("charges").delete().eq("id", Number(btn.dataset.deleteCharge));
    if (error) message(error.message, true); else { message("ردیف حذف شد."); refresh(); }
  });
  document.querySelectorAll("[data-edit-claim]").forEach(btn => btn.onclick = () => {
    const x = claims.data.find(v => v.id === Number(btn.dataset.editClaim));
    document.getElementById("claim-id").value = x.id;
    document.getElementById("claim-name").value = x.name;
    document.getElementById("claim-monthly").value = x.monthly_amount;
    document.getElementById("claim-principal").value = x.principal_amount;
    document.getElementById("claim-form").scrollIntoView({behavior: "smooth"});
  });
  document.querySelectorAll("[data-delete-claim]").forEach(btn => btn.onclick = async () => {
    if (!confirm("این ردیف حذف شود؟")) return;
    const {error} = await db.from("claims").delete().eq("id", Number(btn.dataset.deleteClaim));
    if (error) message(error.message, true); else { message("ردیف حذف شد."); refresh(); }
  });
}

document.getElementById("charge-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (!db) return message("تنظیمات Supabase کامل نیست.", true);
  const id = document.getElementById("charge-id").value;
  const row = {
    name: document.getElementById("charge-name").value.trim(),
    broker: document.getElementById("charge-broker").value.trim(),
    amount: Number(document.getElementById("charge-amount").value)
  };
  const result = id ? await db.from("charges").update(row).eq("id", Number(id))
                    : await db.from("charges").insert(row);
  if (result.error) message(result.error.message, true);
  else { message("اطلاعات شارژ ذخیره شد."); resetCharge(); refresh(); }
});
document.getElementById("claim-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (!db) return message("تنظیمات Supabase کامل نیست.", true);
  const id = document.getElementById("claim-id").value;
  const row = {
    name: document.getElementById("claim-name").value.trim(),
    monthly_amount: Number(document.getElementById("claim-monthly").value),
    principal_amount: Number(document.getElementById("claim-principal").value)
  };
  const result = id ? await db.from("claims").update(row).eq("id", Number(id))
                    : await db.from("claims").insert(row);
  if (result.error) message(result.error.message, true);
  else { message("اطلاعات برداشت و طلب ذخیره شد."); resetClaim(); refresh(); }
});
document.getElementById("charge-cancel").onclick = resetCharge;
document.getElementById("claim-cancel").onclick = resetClaim;
refresh();
