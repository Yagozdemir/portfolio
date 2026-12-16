# yagozdemir

**Yağız Özdemir** · Yazılım geliştirici · Ankara

[Canlı site](https://yagozdemir.github.io/) · [Kaynak kodu](./liquid-future/) · [Yayın geçmişi](https://github.com/Yagozdemir/yagozdemir.github.io/actions/workflows/pages.yml)

Yazılım projelerimi, teknik destek deneyimimi ve yapay zekâ üzerine çalışmalarımı bu sitede bir araya getirdim. Kaydırdıkça kamera altı farklı 3D sahne arasında ilerliyor. Yukarı kaydırınca hareket tersine dönüyor.

[![Lacivert arka planda Yağız Özdemir imzası ve üç boyutlu kod simgesi](./docs/portfolio-preview.jpg)](https://yagozdemir.github.io/)

## Sitede neler var?

- **AI Lab** — 26 temsili destek talebiyle çalışan k-NN deneyinde kullanıcı sayısını, etkiyi ve komşu sayısını değiştirerek öncelik tahminini inceleyebilirsin.
- **Portfolyo asistanı** — Türkçe ve İngilizce soruları tarayıcıda kurallarla eşleştirir. Projelerle ilgili takip sorularını yanıtlar. Mesajları sunucuya göndermez.
- **Terminal** — Üst menüden veya `~` tuşuyla açılır. `whoami`, `projects`, `skills`, `lab`, `chat` ve `help` komutlarını deneyebilirsin.
- **GitHub hareketleri** — Panel açıldığında herkese açık depoları ve seçilen deponun son değişikliklerini GitHub API üzerinden getirir.

Yön tuşlarıyla sahneler arasında gezinebilir, **Home** ve **End** ile ilk ve son sahneye geçebilirsin. Sisteminde hareketi azaltma tercihi açıksa içerik animasyonsuz gösterilir.

## Seçili projeler

| Proje | Ne yapıyor? | Teknolojiler |
| --- | --- | --- |
| [WebScope](https://github.com/Yagozdemir/WebScope) | Web performansını ölçer ve iki raporu karşılaştırır. | Node.js, SQLite, Lighthouse |
| [DeskFlow](https://github.com/Yagozdemir/DeskFlow) · [Demo](https://yagozdemir.github.io/DeskFlow/) | Destek taleplerini, SLA sürelerini ve ekipmanları takip eder. | JavaScript |
| Build a Rescue Robot | Oyuncuların robot geliştirip kurtarma görevlerine çıktığı oyun. Geliştirme aşamasında. | Roblox Studio, Luau |

## Yerel geliştirme

Güncel uygulama [liquid-future](./liquid-future/) dizininde. Depo kökündeki `index.html` önceki sürüme aittir. Yayın ortamında Node.js 24 ve npm kullanılıyor.

```sh
git clone https://github.com/Yagozdemir/yagozdemir.github.io.git
cd yagozdemir.github.io/liquid-future
npm ci
npm run dev
```

Tarayıcıda [127.0.0.1:3000](http://127.0.0.1:3000/) adresini aç. Yerel geliştirme için API anahtarı gerekmiyor.

| Komut | İşlev |
| --- | --- |
| `npm run lint` | TypeScript türlerini kontrol eder. |
| `npm run build` | Statik siteyi `out/` dizinine üretir. |
| `npm run preview` | Derlenmiş sürümü yerel olarak sunar. |

## Kod ve yayın

- [Experience.tsx](./liquid-future/components/Experience.tsx) — İki dilde içerik, GSAP ScrollTrigger ve Lenis ile sahne geçişleri
- [LiquidWorld.tsx](./liquid-future/components/LiquidWorld.tsx) — Three.js ve React Three Fiber ile 3D sahneler
- [Lab.tsx](./liquid-future/components/Lab.tsx) ve [Network.tsx](./liquid-future/components/Network.tsx) — Sınıflandırma deneyi ve 3D veri ağı
- [portfolioAnswers.ts](./liquid-future/components/portfolioAnswers.ts) — Asistanın kullandığı bilgiler ve yanıt kuralları

[GitHub Actions](./.github/workflows/pages.yml), `main` dalında uygulama veya yayın dosyaları değiştiğinde Next.js uygulamasını derler ve statik çıktıyı GitHub Pages’e gönderir. Eski [portfolyo bağlantısı](https://yagozdemir.github.io/portfolio/) ana adrese yönlenir.
