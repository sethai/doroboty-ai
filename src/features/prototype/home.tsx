import { Link } from "react-router";
import { Icon, ppButton } from "@/components/pp";
import { JobCard } from "@/features/jobs/job-card";
import { usePrototype } from "./store";
import { publishedJobs } from "./model";

import peopleArt from "../../../docs/design-system/agent-kit/assets/people.png";

const categories = [
  {
    slug: "build",
    label: "Build",
    description: "Tworzysz modele, systemy i produkty wykorzystujące AI.",
  },
  {
    slug: "apply",
    label: "Apply",
    description: "Używasz AI, żeby lepiej wykonywać swoją właściwą pracę.",
  },
  {
    slug: "lead",
    label: "Lead",
    description: "Prowadzisz zmianę, decyzje i zespoły w świecie AI.",
  },
] as const;

/** Panel & Piksel homepage (screen recipe §1); the framed illustration is the one loud element. */
export default function HomePage() {
  const { state } = usePrototype();
  const latestJobs = publishedJobs(state).slice(0, 4);

  return (
    <div className="pp-root pp-home">
      <section className="pp-intro">
        <div className="container pp-intro-grid">
          <div>
            <p className="pp-eyebrow">Dobra robota. Z AI w środku.</p>
            <h1 className="pp-display">Praca dla ludzi, którzy dowożą z AI.</h1>
            <p className="pp-lead">
              Wyselekcjonowane role, w których AI jest częścią odpowiedzialności, decyzji i wyniku
              pracy — nie dopiskiem w employer brandingu.
            </p>
            <div className="pp-actions">
              <Link to="/oferty" className={ppButton()}>
                Zobacz oferty <Icon name="arrow-right" className="icon-sm" />
              </Link>
              <Link to="/metodologia" className={ppButton({ variant: "secondary" })}>
                Jak wybieramy role
              </Link>
            </div>
          </div>
          <figure className="panel pp-art">
            <img src={peopleArt} alt="Dwie osoby pracujące razem z laptopem" />
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <p className="pp-eyebrow">Trzy sposoby pracy z AI</p>
          <div className="section-title">
            <h2>Build. Apply. Lead.</h2>
          </div>
          <div className="pp-home-ways">
            {categories.map((category, index) => (
              <article key={category.slug} className="panel">
                <header className="panel-head">
                  <h3>{category.label}</h3>
                  <span className="count">0{index + 1}</span>
                </header>
                <p className="pp-home-way">{category.description}</p>
                <Link className="panel-more" to={`/oferty?category=${category.slug}`}>
                  Przeglądaj role <Icon name="arrow-right" className="icon-sm" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title">
            <div>
              <p className="pp-eyebrow">Aktualne role</p>
              <h2>Najnowsze oferty</h2>
            </div>
            <Link className={ppButton({ variant: "secondary" })} to="/oferty">
              Wszystkie oferty <Icon name="arrow-right" className="icon-sm" />
            </Link>
          </div>
          <div className="stack">
            {latestJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
