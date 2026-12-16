export type Topic = "web" | "desk" | "robot" | "site";
export type Reply = {text:string; topic?:Topic; links?:[string,string][]};
export type Profile = {github:string;linkedin:string;mail:string};
const titles:Record<Topic,string>={web:"WebScope",desk:"DeskFlow",robot:"Build a Rescue Robot",site:"yagozdemir"};
const matchers:Record<Topic,RegExp>={
  web:/\b(web\s*sc[oau]p|lighthouse|site performans|web analiz|website diagnostics)/,
  desk:/\b(desk\s*flow|itsm|servis masas|service desk|sla\b)/,
  robot:/\b(robot|roblox|rescue|oyun|game\b|luau)/,
  site:/\b(bu site|bu sayfa|portfolyo sitesi|this site|this website|three\.?js|webgl)/
};

const descriptions:Record<Topic,[string,string]>={
  web:["WebScope, bir sitenin neden yavaşladığını araştıran yerel bir analiz aracı. DNS, bağlantı ve sunucu yanıt sürelerini ayırıyor. Lighthouse testlerini çalıştırıp iki raporu karşılaştırabiliyorsun.","WebScope is a local website diagnostics tool. It breaks down DNS, connection and server response times and lets you run Lighthouse and compare two reports."],
  desk:["DeskFlow, teknik destek ekipleri için bir servis masası. Talepleri, olayları ve ekipmanları aynı yerde topluyor. Ekip, SLA sürelerine bakarak hangi talebe önce dönmesi gerektiğini görebiliyor.","DeskFlow is a service desk for IT teams. It brings tickets, incidents and equipment together, with SLA tracking to help teams prioritize requests."],
  robot:["Build a Rescue Robot, Yağız’ın geliştirdiği bir Roblox oyunu. Kendi robotunu kuruyor, kaynaklarını yönetiyor ve kurtarma görevlerine çıkıyorsun. Oyun hâlâ geliştirme aşamasında.","Build a Rescue Robot is a Roblox game in development. You build a robot, manage resources and take it on rescue missions."],
  site:["Bu portfolyoda kaydırma hareketi 3D kamerayı kontrol ediyor. Her sahnenin farklı bir görseli var. AI Lab’deki noktalar, örnek destek taleplerini temsil ediyor.","Scrolling drives a 3D camera through six scenes. Each has its own visual. The points in AI Lab represent sample support tickets."]
};
const stacks:Record<Topic,[string,string]>={
  web:["WebScope, Node.js ve SQLite kullanıyor. Arayüz JavaScript modülleriyle oluşturuldu. Performans testleri için Lighthouse kullanılıyor.","WebScope uses Node.js, SQLite and JavaScript modules, with Lighthouse for performance testing."],
  desk:["DeskFlow’un arayüzü JavaScript ile geliştirildi. Projenin odağı talep yönetimi, SLA takibi ve BT hizmet süreçleri.","DeskFlow uses JavaScript for its interface, focusing on ticket management, SLA tracking and IT service workflows."],
  robot:["Yağız oyunu Roblox Studio’da geliştiriyor. Oyun mantığını Luau ile yazıyor, robot yükseltmeleri ve kullanıcı arayüzü üzerinde çalışıyor.","Yağız uses Roblox Studio and Luau for game logic, robot upgrades and the player interface."],
  site:["Bu site Next.js ve TypeScript ile geliştirildi. 3D sahneler için Three.js ve React Three Fiber, kaydırma için GSAP ve Lenis kullanılıyor.","This site uses Next.js and TypeScript, Three.js and React Three Fiber for 3D, and GSAP and Lenis for scrolling."]
};
function normalize(s:string){
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("ı","i").replace(/[^a-z0-9]+/g," ").trim();
}
export function answer(input:string,en:boolean,profile:Profile,previous?:Topic):Reply{
  const q=normalize(input);
  const lang=en?1:0;
  const say=(tr:string,eng:string)=>en?eng:tr;
  const contact:[string,string][]=[["E-mail","mailto:"+profile.mail],["LinkedIn",profile.linkedin],["GitHub",profile.github]];
  const unknown={text:say("Bu konuda portfolyoda doğrulanmış bilgi yok. Yağız’ın projelerini, eğitimini veya deneyimini sorabilirsin.","I don’t have that information in the portfolio. Try asking about Yağız’s projects, education or experience.")};
  if(!q||/\b(yasinda|yasi\b|dogum|maas|telefon|numarasi|sifre|salary|age\b|old is|password|phone|adresinde|ev adres|kazanc|gelir|fiyat|ucret|cost|price|evli|university|universite|mezun oldu mu)/.test(q))return unknown;
  if(/\b(iletisim|ulas|mail|eposta|e posta|linkedin|mesaj|contact|reach|hire|is teklif|is birligi)/.test(q))
    return {text:say("Yağız’a "+profile.mail+" adresinden veya LinkedIn üzerinden ulaşabilirsin.","Reach Yağız at "+profile.mail+" or via LinkedIn."),links:contact};
  const explicit=(Object.keys(matchers) as Topic[]).filter(key=>matchers[key].test(q));
  const tech=/\b(teknoloji|hangi dil|dille|kullani|neyle|ne ile|nasil yap|altyapi|stack|tech|built|language|framework|kodla)/.test(q);
  const demo=/\b(demo|dene|canli|oyna|live|try|play|yayin|indir|kurulum|calistir)/.test(q);
  const repo=/\b(github|repo|kaynak|kodun|source|link|baglanti)/.test(q);
  const follow=tech||demo||repo||/\b(bunu|bunun|o proje|ozellik|detay|more|it do|tell me more|nasil calis)/.test(q);
  const topic=explicit[0]??(follow && !/\b(yagiz|tum proje|all project)/.test(q)?previous:undefined);
  if(explicit.length>1)return {text:explicit.map(t=>descriptions[t][lang]).join("\n\n")};
  if(topic){
    const links:[string,string][]=[];
    if(topic==="desk")links.push(["Demo","https://yagozdemir.github.io/DeskFlow/"]);
    if(topic!=="robot")links.push(["GitHub",profile.github+"/"+(topic==="site"?"yagozdemir.github.io":titles[topic])]);
    let text=tech?stacks[topic][lang]:descriptions[topic][lang];
    if(demo||repo){
      if(topic==="robot")text=say("Oyun geliştirme aşamasında. Şu anda paylaşabileceğim bir oyun ya da kaynak kodu bağlantısı yok.","The game is in development. There is no published game or source link in the portfolio.");
      else if(topic==="web"&&demo)text=say("WebScope bilgisayarında çalışıyor. Kurulum adımları GitHub’daki README dosyasında.","WebScope runs locally. See the GitHub README for setup instructions.");
      else if(topic==="desk"&&demo)text=say("DeskFlow’un canlı demosunu aşağıdaki bağlantıdan açabilirsin.","You can try DeskFlow using the live demo below.");
      else if(repo)text=say(titles[topic]+" deposunu GitHub’da açabilirsin.","Open the "+titles[topic]+" repository on GitHub.");
    }
    return {text,topic,links};
  }
  if(/\b(proje|project|eser|calismalari|neler yapti|portfolio|portfolyo|what has)/.test(q))
    return {text:say("Yağız’ın üç seçili projesi var.\n\nWebScope · Site performansı ve rapor karşılaştırma\nDeskFlow · BT destek talepleri ve SLA takibi\nBuild a Rescue Robot · Roblox’ta kurtarma görevleri\n\nHangisini merak ediyorsun?","Three selected projects\n\nWebScope · Website diagnostics\nDeskFlow · IT service management\nBuild a Rescue Robot · A Roblox rescue game\n\nWhich one should we explore?")};
  if(repo)return {text:say("Yağız’ın yayınladığı kodları GitHub profilinde bulabilirsin.","Find Yağız’s public repositories on GitHub."),links:[contact[2]]};
  if(/\b(ai lab|knn|k nn|komsu|siniflandir|algoritma|classifier|neighbor)/.test(q))
    return {text:say("AI Lab’deki k-NN deneyi, 26 temsili destek talebini karşılaştırıyor. Kullanıcı sayısı ve iş akışına etki açısından en yakın k örnek oy veriyor. Modeli ayarla düğmesiyle k değerini değiştirebilirsin.","AI Lab compares 26 sample support tickets. The k closest cases by affected users and impact vote on priority. Use Adjust model to change k.")};
  if(/\b(egitim|okul|oku|bilgeadam|lise|education|school|study|studies|degree|yapay zeka|ai\b|artificial intelligence)/.test(q))
    return {text:say("Yağız şu anda yapay zekâ mühendisliği eğitimi alıyor. 2023’te BilgeAdam Akademi’de 200 saatlik front-end eğitimini tamamladı. Lisede muhasebe ve finans okudu.","Yağız is studying AI engineering. He completed 200 hours of front-end training at BilgeAdam in 2023 and studied accounting and finance in high school.")};
  if(tech||/\b(yetenek|beceri|skill|arac|tool|yazilim dil|biliyor|bildigi)/.test(q))
    return {text:say("Yağız web tarafında JavaScript, TypeScript, Node.js ve SQLite, oyun geliştirmede Roblox Studio ve Luau kullanıyor. Ayrıca yazılım desteği ve sorun giderme deneyimi var.","Yağız works with JavaScript, TypeScript, Node.js and SQLite on the web and Roblox Studio and Luau for games. He also has software support and troubleshooting experience.")};
  if(/\b(deneyim|kariyer|calisti|tecrube|staj|zirve|bilkent|tepe|destek|support|experience|career|jobs|worked)/.test(q))
    return {text:say("Yağız, Mayıs–Temmuz 2025’te Bilkent Kurumsal Çözümler’de Zirve kullanıcılarına destek verdi. Daha önce Tepe İnşaat’ta muhasebe stajı yaptı ve Mart 2022–Haziran 2023 arasında muhasebe ve ofis elemanı olarak çalıştı.","Yağız supported Zirve users at Bilkent Kurumsal Çözümler from May to July 2025. He previously interned at Tepe İnşaat and worked there in accounting and office support from March 2022 to June 2023.")};
  if(/\b(kimsin|sen kim|who are you|chatbot|asistan)/.test(q))return {text:say("Ben Yağız’ın portfolyo asistanıyım. Bu sitedeki bilgilerle çalışıyorum. Soruların tarayıcında kalıyor.","I’m Yağız’s portfolio assistant. I use information from this site. Your questions stay in your browser.")};
  if(/\b(kimdir|kim\b|tanit|bahset|hakkinda|ne is|ne yapiyor|nerede yas|konum|who is|about yagiz|where|what does|bio\b)/.test(q)||q==="yagiz")
    return {text:say("Yağız Özdemir Ankara’da yaşayan bir yazılım geliştirici. Teknik destek deneyimi var ve yapay zekâ mühendisliği eğitimi alıyor. Web uygulamaları ve Roblox oyunları geliştiriyor.","Yağız Özdemir is a software developer based in Ankara. He has IT support experience and is studying AI engineering. He builds web apps and Roblox games.")};
  if(/^(selam|merhaba|hey|hello|hi|sa|slm)\b/.test(q))return {text:say("Selam! Yağız’ın hangi yönünü merak ediyorsun?","Hi! What would you like to know about Yağız?")};
  if(/^(tesekkur|sag ol|thanks|thank you)/.test(q))return {text:say("Rica ederim!","You’re welcome!")};
  return unknown;
}
