const groups = [
  { label: 'COMMERCE', items: ['Ürün kataloğu', 'Koleksiyonlar', 'Siparişler', 'Ödemeler', 'İadeler'] },
  { label: 'OPERATIONS', items: ['Envanter ve depolar', 'Tedarikçiler', 'Kargo ve gönderiler', 'Müşteriler', 'Destek'] },
  { label: 'GROWTH', items: ['Kampanyalar', 'Hediye kartları', 'Referans programı', 'Üyelik ve sadakat', 'İçerik yönetimi'] },
  { label: 'CONTROL', items: ['Kullanıcılar ve roller', 'Denetim kayıtları', 'Entegrasyonlar', 'Güvenlik', 'Sistem sağlığı'] },
];

export default function AdminHome() {
  return <main className="admin-shell">
    <aside className="admin-sidebar"><a className="admin-brand" href="/">ATLASEN <span>OPERATIONS</span></a><div className="environment-chip"><i /> DEVELOPMENT ENVIRONMENT</div>
      {groups.map((group) => <section className="admin-nav-group" key={group.label}><h2>{group.label}</h2>{group.items.map((item) => <div className="admin-nav-item" key={item}><span>{item}</span><small>PLANNED</small></div>)}</section>)}
    </aside>
    <section className="admin-main"><header className="admin-topbar"><span>OPERATIONS / SYSTEM OVERVIEW</span><span>ACCESS CONTROL NOT ENABLED</span></header><div className="admin-content">
      <p className="admin-eyebrow">FOUNDATION / 02</p><h1>Control<br /><i>with clarity.</i></h1>
      <div className="admin-warning" role="status"><strong>Yönetim işlemleri henüz etkin değil.</strong><p>Kimlik doğrulama, MFA, backend rol kontrolü ve denetim kaydı tamamlanmadan hassas yönetim işlemleri açılmayacaktır. Bu ekran gerçek satış veya finans verisi göstermiyor.</p></div>
      <div className="admin-kpi-grid"><article><span>DATABASE</span><strong>Connection pending</strong><small>Readiness probe gerekli</small></article><article><span>PAYMENTS</span><strong>Disabled</strong><small>Merchant setup + adapter pending</small></article><article><span>INVENTORY</span><strong>Schema prepared</strong><small>Reservation transaction pending</small></article><article><span>AUTHENTICATION</span><strong>Not enabled</strong><small>Admin routes locked</small></article></div>
      <div className="admin-section-heading"><h2>Operational modules</h2><span>{groups.reduce((count, group) => count + group.items.length, 0)} MODULES REGISTERED</span></div>
      <div className="admin-module-list">{groups.flatMap((group) => group.items.map((item) => ({ group: group.label, item }))).map(({ group, item }) => <div key={item}><span>{group}</span><strong>{item}</strong><small>NOT IMPLEMENTED</small></div>)}</div>
    </div></section>
  </main>;
}
