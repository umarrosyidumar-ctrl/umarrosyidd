// Konfigurasi Supabase. Publishable/anon key memang digunakan di sisi browser;
// keamanan akses tetap harus diatur melalui Row Level Security (RLS) di Supabase.
const SUPABASE_CONFIG = {
  url: "https://gexirwvmlpsobfxjshwj.supabase.co",
  anonKey: "sb_publishable_HmzKaRWP-82MhACjrsx5Tw_rmcpkusB",
};

const isSupabaseConfigured = () =>
  SUPABASE_CONFIG.url.startsWith("https://") &&
  !SUPABASE_CONFIG.url.includes("xyzcompany") &&
  SUPABASE_CONFIG.anonKey.length > 20;

let supabaseClient = null;
if (window.supabase && isSupabaseConfigured()) {
  try {
    supabaseClient = window.supabase.createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.anonKey,
    );
  } catch (error) {
    console.warn("Gagal menginisialisasi Supabase client:", error);
  }
}

let localMessages = [
  {
    id: 1,
    name: "Ceng Alif",
    email: "Cengaliff123@kampus.id",
    message: "Desain baru ini jauh lebih bersih, modern, dan nyaman dibaca.",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 2,
    name: "ceng kanca",
    email: "kancaaa321@example.com",
    message: "Portofolionya keren Kak Umarrrrrr, Sukses selalu untuk program EKSIS!",
    created_at: new Date(Date.now() - 10800000).toISOString(),
  },
  {
    id: 3,
    name: "ceng ilham",
    email: "hammtzy@example.com",
    message: "Sangat menginspirasi sekali buat kami yang baru belajar web engineering.",
    created_at: new Date(Date.now() - 1800000).toISOString(),
  },
];

document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const rootElement = document.documentElement;

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) rootElement.setAttribute("data-theme", "dark");
    else rootElement.removeAttribute("data-theme");

    if (themeIcon) themeIcon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    if (themeToggle) {
      const label = isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }
  }

  let savedTheme = null;
  try { savedTheme = localStorage.getItem("eksis_theme"); } catch (error) {
    console.warn("Preferensi tema tidak dapat dibaca:", error);
  }
  const systemPrefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));

  themeToggle?.addEventListener("click", () => {
    const nextTheme = rootElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try { localStorage.setItem("eksis_theme", nextTheme); } catch (error) {
      console.warn("Preferensi tema tidak dapat disimpan:", error);
    }
  });

  // CSS menggunakan class "active"; samakan class menu dengan stylesheet.
  const mobileToggle = document.getElementById("mobile-toggle");
  const navLinks = document.getElementById("nav-links");
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      mobileToggle.setAttribute("aria-label", isOpen ? "Tutup menu" : "Buka menu");
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileToggle.setAttribute("aria-label", "Buka menu");
      });
    });
  }

  const messageTextarea = document.getElementById("message");
  const charCounter = document.getElementById("char-count");
  if (messageTextarea && charCounter) {
    const updateCounter = () => { charCounter.textContent = `${messageTextarea.value.length} / 1000`; };
    messageTextarea.addEventListener("input", updateCounter);
    updateCounter();
  }

  function maskEmail(email) {
    if (!email || !email.includes("@")) return "anonymized";
    const [username, domain] = email.split("@");
    return `${username.charAt(0)}***@${domain}`;
  }

  function escapeHTML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Baru saja";
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    }).format(date);
  }

  const messageListContainer = document.getElementById("message-list");
  function renderMessages(items) {
    if (!messageListContainer) return;
    if (!items?.length) {
      messageListContainer.innerHTML = '<p style="font-style:italic; color:var(--muted);">Belum ada pesan tersimpan.</p>';
      return;
    }
    messageListContainer.innerHTML = items.map((msg) => `
      <div class="card" style="padding:1.2rem;">
        <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; font-size:0.85rem; color:var(--muted); margin-bottom:0.35rem;">
          <strong style="color:var(--text);">${escapeHTML(msg.name)} <span style="font-weight:normal;">(${escapeHTML(maskEmail(msg.email))})</span></strong>
          <span>${escapeHTML(formatDate(msg.created_at))}</span>
        </div>
        <div style="font-size:0.95rem; color:var(--muted);">${escapeHTML(msg.message).replace(/\r?\n/g, "<br>")}</div>
      </div>`).join("");
  }

  async function loadMessages() {
    if (supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from("messages")
          .select("id, name, email, message, created_at")
          .order("id", { ascending: false })
          .limit(5);
        if (error) throw error;
        renderMessages(data);
        return;
      } catch (error) {
        console.warn("Gagal memuat pesan Supabase; menampilkan data lokal:", error);
      }
    }
    renderMessages(localMessages);
  }
  loadMessages();

  const contactForm = document.getElementById("contact-form");
  const alertBox = document.getElementById("contact-alert");
  const alertText = document.getElementById("contact-alert-text");
  const closeAlertBtn = document.getElementById("close-alert");
  const submitBtn = document.getElementById("submit-btn");
  let alertTimeout;

  function showAlert(message, type = "success") {
    if (!alertBox || !alertText) return;
    alertText.textContent = message;
    alertBox.style.display = "block";
    if (type === "error") {
      alertBox.style.background = "#fef2f2";
      alertBox.style.borderColor = "#fecaca";
      alertBox.style.color = "#991b1b";
    } else {
      alertBox.style.background = "var(--surface)";
      alertBox.style.borderColor = "var(--border)";
      alertBox.style.color = "var(--text)";
    }
    window.clearTimeout(alertTimeout);
    alertTimeout = window.setTimeout(() => { alertBox.style.display = "none"; }, 6000);
  }

  closeAlertBtn?.addEventListener("click", () => {
    if (alertBox) alertBox.style.display = "none";
    window.clearTimeout(alertTimeout);
  });

  contactForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const msgInput = document.getElementById("message");
    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const message = msgInput?.value.trim() || "";

    if (name.length < 2) {
      showAlert("Silakan isi nama lengkap minimal 2 karakter.", "error");
      nameInput?.focus(); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAlert("Format email tidak valid (contoh: nama@domain.com).", "error");
      emailInput?.focus(); return;
    }
    if (message.length < 5) {
      showAlert("Pesan terlalu pendek, mohon ketik minimal 5 karakter.", "error");
      msgInput?.focus(); return;
    }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Mengirim Pesan..."; }
    try {
      if (supabaseClient) {
        const { error } = await supabaseClient.from("messages").insert([{ name, email, message }]);
        if (error) throw error;
      } else {
        localMessages.unshift({ id: Date.now(), name, email, message, created_at: new Date().toISOString() });
        localMessages = localMessages.slice(0, 5);
      }
      showAlert(`Terima kasih, ${name}! Pesanmu berhasil terkirim.`);
      contactForm.reset();
      if (charCounter) charCounter.textContent = "0 / 1000";
      await loadMessages();
    } catch (error) {
      console.error("Error pengiriman pesan:", error);
      showAlert("Gagal mengirim pesan ke database. Periksa koneksi dan pengaturan Supabase, lalu coba lagi.", "error");
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Kirim Pesan"; }
    }
  });
});
