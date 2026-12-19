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


// مدیریت پیام مستقل صفحه اصلی؛ از جدول‌های charges و claims جداست.
const homeMessageForm = document.getElementById("home-message-form");
const homeMessageInput = document.getElementById("home-message-input");
const homeMessageStatus = document.getElementById("home-message-status");
const homeMessagePreview = document.getElementById("home-message-preview");

function homeMessageNotice(text, isError = false) {
  homeMessageStatus.textContent = text;
  homeMessageStatus.style.color = isError ? "#b91c1c" : "#15803d";
}

async function loadHomeMessage() {
  if (!window.db) {
    homeMessageNotice("تنظیمات Supabase کامل نیست.", true);
    return;
  }
  const { data, error } = await db.from("home_message")
    .select("content").eq("id", 1).maybeSingle();

  if (error) {
    homeMessageNotice("خطا در دریافت پیام: " + error.message, true);
    return;
  }
  homeMessageInput.value = data?.content || "";
  homeMessagePreview.innerHTML = data?.content
    ? `<tr><td style="white-space:pre-wrap">${safe(data.content)}</td></tr>`
    : '<tr><td>در حال حاضر پیامی در صفحه اصلی نمایش داده نمی‌شود.</td></tr>';
}

homeMessageForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!window.db) return homeMessageNotice("تنظیمات Supabase کامل نیست.", true);
  const content = homeMessageInput.value.trim();
  if (!content) return homeMessageNotice("متن پیام را وارد کنید.", true);

  const { error } = await db.from("home_message")
    .upsert({ id: 1, content }, { onConflict: "id" });

  if (error) {
    homeMessageNotice("ذخیره پیام ناموفق بود: " + error.message, true);
    return;
  }
  homeMessageNotice("پیام با موفقیت ذخیره شد و در صفحه اصلی نمایش داده می‌شود.");
  await loadHomeMessage();
});

document.getElementById("home-message-clear").addEventListener("click", () => {
  homeMessageInput.value = "";
  homeMessageInput.focus();
});

document.getElementById("home-message-delete").addEventListener("click", async () => {
  if (!window.db) return homeMessageNotice("تنظیمات Supabase کامل نیست.", true);
  if (!confirm("پیام از صفحه اصلی حذف شود؟")) return;
  const { error } = await db.from("home_message").delete().eq("id", 1);
  if (error) {
    homeMessageNotice("حذف پیام ناموفق بود: " + error.message, true);
    return;
  }
  homeMessageInput.value = "";
  homeMessageNotice("پیام از صفحه اصلی حذف شد.");
  await loadHomeMessage();
});

loadHomeMessage();
