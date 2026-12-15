export type CollectionConcept = {
  readonly code: string;
  readonly name: string;
  readonly audience: 'UNISEX' | 'WOMENSWEAR' | 'MENSWEAR';
  readonly line: string;
  readonly image: string;
  readonly alt: string;
  readonly story: string;
  readonly target: string;
};

export const collection001Concepts: readonly CollectionConcept[] = [
  {
    code: 'AT-001-U',
    name: 'Anatomical Heart Zip Hoodie',
    audience: 'UNISEX',
    line: 'SIGNATURE / THE ART OF CONTRAST',
    image: '/collection-001/anatomical-heart-hoodie.svg',
    alt: 'ATLASEN Anatomical Heart fermuarlı hoodie tasarım konsepti; siyah gövde, bordo kalp nakışı ve özel iç detay çalışması.',
    story: 'Çift katmanlı yüksek yaka, iki yönlü metal fermuar, bordo astar anlatısı ve anatomik nakış dili.',
    target: '350–420 GSM hedefi'
  },
  {
    code: 'AT-002-U',
    name: 'Star Map Heavy Tee',
    audience: 'UNISEX',
    line: 'GRAPHIC STUDY / DIRECTION',
    image: '/collection-001/star-map-heavy-tee.svg',
    alt: 'ATLASEN Star Map Heavy Tee; siyah boxy tişört üzerinde gümüş yıldız haritası konsept illüstrasyonu.',
    story: 'Boxy-relaxed silüet, gümüş yıldız haritası ve küçük bordo bir işaretle sade grafik anlatı.',
    target: 'Yaklaşık 230 GSM hedefi'
  },
  {
    code: 'AT-003-U',
    name: 'Architectural Panel Trouser',
    audience: 'UNISEX',
    line: 'MOVEMENT / CONSTRUCTION',
    image: '/collection-001/architectural-panel-trouser.svg',
    alt: 'ATLASEN mimari panel kesimli geniş paça pantolon tasarım konsepti.',
    story: 'Rahat geniş paça, ergonomik panel dikişleri ve günlük harekete uyum sağlayan dengeli oranlar.',
    target: '300–380 GSM hedefi'
  },
  {
    code: 'AT-004-W',
    name: 'Sculpted Tailoring Blazer',
    audience: 'WOMENSWEAR',
    line: 'WOMEN / CONTEMPORARY TAILORING',
    image: '/collection-001/sculpted-tailoring-blazer.svg',
    alt: 'ATLASEN kadın koleksiyonu için çağdaş terzilik ve mimari silüet moda konsepti.',
    story: 'Yapılandırılmış omuz, rafine bel oranı, özel astar ve gün boyu giyilebilir modern terzilik.',
    target: 'Kumaş ve kalıp doğrulaması bekliyor'
  },
  {
    code: 'AT-005-M',
    name: 'Architectural Overshirt',
    audience: 'MENSWEAR',
    line: 'MEN / MODERN EVERYDAY FORM',
    image: '/collection-001/menswear-overshirt.svg',
    alt: 'ATLASEN erkek koleksiyonu için mimari overshirt tasarım konsepti.',
    story: 'Net omuz çizgisi, sade cep geometrisi ve katmanlı kullanıma uygun rahat silüet.',
    target: 'Kumaş ve kalıp doğrulaması bekliyor'
  }
] as const;
