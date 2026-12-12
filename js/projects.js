const PROJECTS = [{
  id: "deskflow",
  title: { tr: "DeskFlow — IT Hizmet Yönetimi", en: "DeskFlow — IT Service Management" },
  description: {
    tr: "Destek talepleri, SLA izleme, olay yönetimi ve varlık takibi için geliştirilen servis masası projesi.",
    en: "A service desk project for ticket management, SLA monitoring, incidents, and asset tracking."
  },
  category: "it",
  status: "completed",
  statusNote: {
    tr: "v1.0 tamamlandı · Güncellemeler sürüyor",
    en: "v1.0 complete · Updates ongoing"
  },
  technologies: ["JavaScript", "ITSM", "Service Desk"],
  github: "https://github.com/Yagozdemir/DeskFlow",
  liveDemo: "https://yagozdemir.github.io/DeskFlow/",
  details: {
    tr: "DeskFlow v1.0 tamamlandı. Destek süreçlerini tek arayüzde düzenleyen proje, yeni özellikler ve iyileştirmeler için güncellenmeye devam edecek.",
    en: "DeskFlow v1.0 is complete. It brings support workflows together in one interface and will continue to receive new features and improvements."
  },
  aiUsage: null,
  image: "assets/projects/deskflow-cover.webp",
  imageAlt: "DeskFlow yönetim paneli ve giriş ekranı"
}, {
  id: "build-a-rescue-robot",
  title: { tr: "Build a Rescue Robot", en: "Build a Rescue Robot" },
  description: {
    tr: "Oyuncuların kendi robotlarını geliştirerek kurtarma görevleri gerçekleştirdiği; ilerleme ve kaynak yönetimi mekaniklerine sahip bir Roblox oyun projesi.",
    en: "A Roblox game where players develop their own robots and carry out rescue missions, with progression and resource-management mechanics."
  },
  category: "game",
  status: "inDevelopment",
  platform: "Roblox",
  technologies: ["Roblox Studio", "Luau", "AI-Assisted Development", "Game Design", "UI/UX Design"],
  github: null,
  liveDemo: null,
  details: {
    tr: "Oyun mekanikleri, kullanıcı arayüzü, ekonomik sistemi ve oyuncu deneyimi üzerine aktif olarak çalışılmaktadır. Geliştirme sürecinde yapay zekâ destekli kodlama, araştırma, tasarım ve optimizasyon araçlarından faydalanılmaktadır.",
    en: "The game mechanics, user interface, economy, and player experience are actively being developed. AI-assisted coding, research, design, and optimization tools are used throughout development."
  },
  highlights: [
    { tr: "Robot geliştirme ve özelleştirme", en: "Robot development and customization" },
    { tr: "İlerleme ve ödül sistemleri", en: "Progression and reward systems" },
    { tr: "Oyun içi ekonomi", en: "In-game economy" },
    { tr: "İnteraktif oyun mekanikleri", en: "Interactive game mechanics" },
    { tr: "Yapay zekâ destekli geliştirme", en: "AI-assisted development" }
  ],
  image: "assets/projects/build-a-rescue-robot-cover.webp",
  imageAlt: {
    tr: "Build a Rescue Robot oyun içi görseli",
    en: "Build a Rescue Robot in-game image"
  }
}];
window.PROJECTS = PROJECTS;
