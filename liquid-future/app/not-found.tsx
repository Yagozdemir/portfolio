import Link from "next/link";

export default function NotFound(){
  return <main className="lost">
    <div>
      <img src={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/y.svg"} alt="yagozdemir" width="54" height="54"/>
      <p className="lf-eyebrow" lang="en">404 / Page not found</p>
      <h1 className="lf-title">Bu sayfa yok.</h1>
      <p className="lf-description">Bağlantı değişmiş olabilir. Ana sayfadan projelerime ulaşabilirsin.</p>
      <div className="lf-links"><Link href="/">← Ana sayfaya dön</Link></div>
    </div>
  </main>;
}
