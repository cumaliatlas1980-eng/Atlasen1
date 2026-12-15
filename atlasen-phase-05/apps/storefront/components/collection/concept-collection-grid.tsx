import { collection001Concepts } from '../../lib/collection-001';

type Props = {
  eyebrow?: string;
  title?: string;
  intro?: string;
  audience?: 'UNISEX' | 'WOMENSWEAR' | 'MENSWEAR' | undefined;
};

export function ConceptCollectionGrid({
  eyebrow = 'COLLECTION 001 / DESIGN DEVELOPMENT',
  title = 'İlk tasarım\nçalışmaları.',
  intro = 'ATLASEN’in imza kapsülü. Fiziksel numune, üretim ve kalite onayı tamamlanana kadar bu parçalar tasarım konsepti olarak sunulur.',
  audience
}: Props) {
  const visibleConcepts = collection001Concepts.filter((piece) => !audience || piece.audience === audience);
  const [firstLine, secondLine = ''] = title.split('\n');

  return (
    <section className="concept-collection" aria-labelledby="concept-collection-title">
      <div className="concept-collection-heading">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="concept-collection-title">{firstLine}<br /><i>{secondLine}</i></h2>
        </div>
        <p>{intro}</p>
      </div>
      <div className="concept-grid">
        {visibleConcepts.map((piece, index) => (
          <article className="concept-card" key={piece.code}>
            <div className="concept-card-art">
              <img src={piece.image} alt={piece.alt} loading="lazy" decoding="async" />
              <span className="concept-card-index">ATLASEN / {String(index + 1).padStart(2, '0')}</span>
              <span className="concept-card-state">DESIGN CONCEPT</span>
            </div>
            <div className="concept-card-meta">
              <div className="concept-card-heading">
                <span>{piece.code} · {piece.audience}</span>
                <h3>{piece.name}</h3>
                <p>{piece.line}</p>
              </div>
              <p className="concept-card-story">{piece.story}</p>
              <div className="concept-card-foot">
                <span>{piece.target}</span>
                <span>DEVELOPMENT / 001</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="concept-collection-note">Konsept görselleridir; üretim numunesi, kesin kumaş kompozisyonu, ölçü, fiyat veya stok taahhüdü değildir. Üretim bilgileri fiziksel numune ve kalite testlerinden sonra yayınlanır.</p>
    </section>
  );
}
