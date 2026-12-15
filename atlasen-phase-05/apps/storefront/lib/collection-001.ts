export type CollectionConcept = {
  readonly code: string;
  readonly name: string;
  readonly audience: 'UNISEX' | 'WOMENSWEAR';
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
    image: 'https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg',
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
    image: 'https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg',
    alt: 'ATLASEN unisex mimari kesimli günlük giyim kombin konsepti; rahat pantolon ve katmanlı üst.',
    story: 'Rahat geniş paça, ergonomik panel dikişleri ve günlük harekete uyum sağlayan dengeli oranlar.',
    target: '300–380 GSM hedefi'
  },
  {
    code: 'AT-004-W',
    name: 'Sculpted Tailoring Blazer',
    audience: 'WOMENSWEAR',
    line: 'WOMEN / CONTEMPORARY TAILORING',
    image: 'https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg',
    alt: 'ATLASEN kadın koleksiyonu için çağdaş terzilik ve mimari silüet moda çekimi konsepti.',
    story: 'Yapılandırılmış omuz, rafine bel oranı, özel astar ve gün boyu giyilebilir modern terzilik.',
    target: 'Kumaş ve kalıp doğrulaması bekliyor'
  }
] as const;
