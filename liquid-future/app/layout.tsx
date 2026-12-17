import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./experience.css";
import "./lab.css";
import "./chat.css";
import "./scenes.css";

export const metadata: Metadata = {
  title: "yagozdemir",
  icons: { icon: (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/y.svg" },
  description: "Yağız Özdemir’in yazılım projeleri, yapay zekâ mühendisliği eğitimi ve bilgi teknolojileri alanındaki deneyimi.",
  authors: [{ name: "Yağız Özdemir" }],
  openGraph: {
    title: "yagozdemir",
    siteName: "yagozdemir",
    description: "Teknoloji, geliştirme ve yapay zekâ arasında kişisel bir yolculuk.",
    type: "website"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030e28"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}</body></html>;
}
