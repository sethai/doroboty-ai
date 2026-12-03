const criteria = [
  ["AI zmienia pracę", "Technologia wpływa na odpowiedzialność, decyzje lub rezultat stanowiska."],
  [
    "Wynik da się zobaczyć",
    "Opis roli wskazuje problem, odbiorcę i efekt, a nie samą listę narzędzi.",
  ],
  [
    "Człowiek zachowuje odpowiedzialność",
    "Automatyzacja wspiera decyzję; nie ukrywa jej autora ani konsekwencji.",
  ],
  [
    "Oferta daje konkret",
    "Pokazuje tryb pracy, poziom, formę współpracy i — kiedy to możliwe — wynagrodzenie.",
  ],
] as const;

/** Panel & Piksel content page: numbered criteria panels and a closing callout. */
export default function MethodologyPage() {
  return (
    <article className="pp-root pp-page">
      <div className="container">
        <p className="pp-eyebrow">Nasze kryteria</p>
        <h1 className="pp-h1">Nie każda praca z chatbotem jest pracą z AI.</h1>
        <p className="pp-lead">
          DoRoboty.ai pokazuje role, w których AI jest częścią realnej odpowiedzialności i
          mierzalnego wyniku.
        </p>
        <div className="pp-criteria">
          {criteria.map(([title, body], index) => (
            <section key={title} className="panel">
              <div className="panel-head">
                <h2>{title}</h2>
                <span className="count">0{index + 1}</span>
              </div>
              <p className="pp-criteria-body">{body}</p>
            </section>
          ))}
        </div>
        <section className="callout pp-callout">
          <h2>Weryfikacja nie jest rekomendacją</h2>
          <p>
            Sprawdzamy źródło i kompletność informacji. Kandydat nadal powinien sam ocenić firmę,
            warunki i dopasowanie roli.
          </p>
        </section>
      </div>
    </article>
  );
}
