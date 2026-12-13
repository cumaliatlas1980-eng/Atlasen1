import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Yardım merkezi',
  description: 'ATLASEN sipariş, gönderi takibi, beden seçimi, iade ve hesap işlemleri için müşteri yardım merkezi.',
  alternates: { canonical: '/help' },
};

type HelpItem = { question: string; answer: React.ReactNode };
type HelpGroup = { code: string; title: string; items: HelpItem[] };

const groups: HelpGroup[] = [
  {
    code: '01 / ORDERS',
    title: 'Sipariş ve gönderi',
    items: [
      { question: 'Siparişimin durumunu nereden görebilirim?', answer: <>Hesabına giriş yaptıktan sonra <Link href="/account">Hesabım</Link> bölümündeki sipariş geçmişini aç. Sevkiyat kaydı oluşmuş siparişlerde paket bazlı takip ayrıntılarını görüntüleyebilirsin.</> },
      { question: 'Siparişim birden fazla pakette gelebilir mi?', answer: <>Evet. Bir siparişin ürünleri ayrı paketlerle gönderilebilir. Hesabındaki gönderi detayları her paketin içerdiği ürünleri ve mevcut taşıyıcı olaylarını ayrı gösterir. Henüz taşıyıcıya ulaşmamış paketler için teslim edildi bilgisi gösterilmez.</> },
      { question: 'Takip bağlantısını neden göremiyorum?', answer: <>Harici takip bağlantıları yalnızca doğrulanmış HTTPS taşıyıcı alan adları üzerinden yayınlanır. Güvenlik doğrulaması yapılmamış bağlantı yerine takip numarası ve sistemde bulunan paket hareketleri gösterilebilir.</> },
      { question: 'Taşıyıcı hareketleri neden gecikmeli görünüyor?', answer: <>Taşıyıcı olayları, entegrasyonun sisteme ilettiği kayıtlar üzerinden görüntülenir. Taşıyıcının henüz iletmediği bir hareketi tahmin ederek göstermeyiz.</> },
    ],
  },
  {
    code: '02 / RETURNS',
    title: 'İade ve değişim',
    items: [
      { question: 'İade talebimi nasıl oluşturabilirim?', answer: <>Hesabındaki <Link href="/account">İade ve değişim merkezini</Link> kullan. Talep oluştururken yalnızca taşıyıcı tarafından teslim edildiği doğrulanmış ürün satırları seçilebilir. Her ürün için ayrı neden ve çözüm tercihi paylaşabilirsin.</> },
      { question: 'Talep göndermek iadenin onaylandığı anlamına gelir mi?', answer: <>Hayır. Talebin kaydedilmesi, operasyon incelemesini başlatır; tek başına iade onayı, kargo etiketi veya para transferi oluşturmaz. Durum değişiklikleri doğrulanmış operasyon kayıtlarıyla gösterilir.</> },
      { question: 'İade durumumu nasıl takip ederim?', answer: <>Hesabındaki iade talebi kartında müşteriyle paylaşılmasına izin verilen olay geçmişi görünür. Henüz doğrulanmamış adımlar tamamlanmış gibi gösterilmez.</> },
      { question: 'İade talebinde fotoğraf gönderebilir miyim?', answer: <>Bu sürümde iade formunda kalıcı fotoğraf yükleme özelliği etkin değildir. Hasar veya kusurla ilgili bilgileri açıklama alanına yazabilir ve destek merkezi üzerinden mevcut iletişim seçeneklerini kullanabilirsin.</> },
    ],
  },
  {
    code: '03 / PRODUCT',
    title: 'Ürün, beden ve bakım',
    items: [
      { question: 'Bedenimi nasıl seçmeliyim?', answer: <>Önce <Link href="/fit-guide">beden ve kalıp rehberini</Link> incele. Ürün sayfasında yayınlanan ölçüler yalnızca ölçüm ve doğrulama sürecini tamamlamış ürünler için gösterilir. Doğrulanmamış santimetre değerleri veya otomatik beden tavsiyesi üretilmez.</> },
      { question: 'Ürünün rengi ekranda farklı görünebilir mi?', answer: <>Ekran parlaklığı, renk profili ve ortam ışığı renk algısını değiştirebilir. Ürün sayfasındaki görselleri farklı açılardan incele; ürünün gerçek özellikleriyle ilgili bir uyuşmazlık fark edersen destek ekibine bildir.</> },
      { question: 'Ürün bakım talimatlarına nereden ulaşırım?', answer: <>Genel bakım bilgileri için <Link href="/care">ürün bakım rehberini</Link> incele. Ürün etiketi ve ürüne özel bakım talimatları her zaman önceliklidir.</> },
    ],
  },
  {
    code: '04 / ACCOUNT',
    title: 'Hesap ve güvenlik',
    items: [
      { question: 'Adresimi nasıl güncellerim?', answer: <>Giriş yaptıktan sonra <Link href="/account">Hesabım</Link> içindeki kayıtlı adresler alanından adres ekleyebilir, varsayılan adresi değiştirebilir veya adres silebilirsin. İşleme açık siparişin teslimat adresi ayrı operasyon kurallarına tabidir.</> },
      { question: 'Hesap bilgilerim herkese açık mı?', answer: <>Hayır. Hesap, adres, sipariş ve iade verileri oturum doğrulaması ve müşteri sahipliği kontrolü arkasında sunulur. Gizlilik hakkında daha fazla bilgi için <Link href="/privacy">gizlilik sayfasını</Link> incele.</> },
    ],
  },
  {
    code: '05 / SUPPORT',
    title: 'Müşteri desteği',
    items: [
      { question: 'Destek ekibine nasıl ulaşırım?', answer: <>Hesabına giriş yaptıktan sonra destek bölümünden yeni talep oluşturabilir ve mevcut konuşmalarını takip edebilirsin. Yanıtlanmış gibi gösterilen otomatik veya sahte destek mesajları kullanılmaz.</> },
      { question: 'Sorunum burada yanıtlanmadı. Ne yapmalıyım?', answer: <>Sipariş numaranı ve ilgili ürün satırını belirterek hesap içinden destek kaydı oluştur. Parola, kart bilgisi, tek kullanımlık kod veya gizli doğrulama bilgilerini mesajla paylaşma.</> },
    ],
  },
];

export default function HelpPage() {
  return <main className="catalog-shell service-page help-page">
    <header className="catalog-header"><Link className="catalog-wordmark" href="/">ATLASEN</Link><nav className="service-header-nav"><Link className="catalog-back" href="/account">Hesabım</Link><Link className="catalog-back" href="/returns">İade ve değişim</Link><Link className="catalog-back" href="/">Ana sayfa</Link></nav></header>
    <section className="service-hero"><p className="eyebrow">CUSTOMER CARE / HELP DESK</p><h1>Doğru bilgi,<br /><i>güvenli deneyim.</i></h1><p>Sipariş, gönderi, ürün seçimi ve satış sonrası süreçlerle ilgili güncel açıklamalar. Yalnızca etkin ve doğrulanabilir özellikler hakkında bilgi veriyoruz.</p><div className="service-hero-actions"><Link className="service-primary-link" href="/account">Hesabına git <span aria-hidden="true">↗</span></Link><Link className="service-secondary-link" href="/shipping">Teslimat bilgileri</Link></div></section>
    <section className="service-section">
      <div className="service-section-heading"><span>HELP / KNOWLEDGE BASE</span><h2>Sık sorulan sorular</h2></div>
      <div className="help-groups">{groups.map((group) => <section className="help-group" key={group.code} aria-labelledby={`help-${group.code.replaceAll(/[^a-z0-9]+/gi, '-')}`}>
        <div className="help-group-heading"><span>{group.code}</span><h3 id={`help-${group.code.replaceAll(/[^a-z0-9]+/gi, '-')}`}>{group.title}</h3></div>
        <div className="help-accordion">{group.items.map((item) => <details className="help-item" key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><div className="help-answer">{item.answer}</div></details>)}</div>
      </section>)}</div>
    </section>
    <section className="service-notice"><p className="eyebrow">NEED MORE HELP?</p><h2>Destek ekibimizle iletişime geç.</h2><p>Hesabına giriş yaparak siparişinle bağlantılı bir destek kaydı oluşturabilir ve yanıtları aynı yerden takip edebilirsin. Ödeme şifresi, kart güvenlik kodu veya tek kullanımlık doğrulama kodunu hiçbir destek mesajında paylaşma.</p><Link href="/account">Destek merkezine git →</Link></section>
    <footer className="service-footer"><Link href="/shipping">Teslimat</Link><Link href="/returns">İade ve değişim</Link><Link href="/fit-guide">Beden rehberi</Link><Link href="/care">Ürün bakımı</Link><Link href="/privacy">Gizlilik</Link></footer>
  </main>;
}
