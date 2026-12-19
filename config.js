/*
 * ═══════════════════════════════════════════════════════════════
 *  SoundForge FX — ملف الإعدادات / Settings file
 *  غيّر القيم هنا فقط. لا تحتاج تلمس أي ملف ثاني.
 *  Change values here only. You don't need to touch any other file.
 * ═══════════════════════════════════════════════════════════════
 */
window.SOUNDFORGE_CONFIG = {
  siteName: "SoundForge FX",

  // اللغة الافتراضية لأول زيارة: "ar" أو "en"
  defaultLanguage: "ar",

  // ── الإعلانات (Google AdSense) ──────────────────────────────
  ads: {
    enabled: true,
    // رقم الناشر مالتك، يبدي بـ ca-pub-  (مثال: "ca-pub-1234567890123456")
    client: "",
    // أرقام الوحدات الإعلانية (data-ad-slot). اترك أي وحدة فارغة إذا ما تريدها.
    slots: {
      top: "",      // فوق قائمة الأصوات
      feed: "",     // بين الأصوات (يتكرر)
      bottom: "",   // آخر الصفحة
      studio: "",   // داخل نافذة الاستوديو والمولّد
    },
    // كل كم صوت يظهر إعلان داخل القائمة
    feedEvery: 12,
    // true = يبين مربعات "مكان إعلان" حتى تشوف المواقع قبل ما تحط الكود
    showPlaceholders: false,
  },

  // ── إحصائيات الزيارات (اختياري) ────────────────────────────
  // رقم Google Analytics يبدي بـ G-  (مثال: "G-ABC123XYZ")
  analyticsId: "",

  // ── التواصل وحسابات التواصل الاجتماعي (اختياري) ─────────────
  contactEmail: "",
  social: {
    tiktok: "",
    instagram: "",
    youtube: "",
    telegram: "",
  },

  // ── رسالة إعلانية فوق الموقع (اختياري، اتركها فارغة لإخفائها) ─
  announcement: {
    ar: "",
    en: "",
  },

  // ── النصوص ─────────────────────────────────────────────────
  texts: {
    ar: {
      tagline: "مؤثرات صوتية مجانية لمونتاج فيديوهاتك",
      license: "كل الأصوات أصلية ومجانية للاستخدام الشخصي والتجاري، بدون ذكر المصدر.",
    },
    en: {
      tagline: "Free sound effects for your video edits",
      license: "All sounds are original and free for personal and commercial use. No attribution required.",
    },
  },
};
