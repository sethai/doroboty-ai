import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon, ppButton } from "@/components/pp";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { currentPerson } from "./model";
import { usePrototype } from "./store";
import { cn } from "@/lib/utils";
const navigation = [
  { to: "/oferty", label: "Oferty" },
  { to: "/metodologia", label: "Metodologia" },
  { to: "/auth/sign-in?audience=employer&next=/app/oferty", label: "Dla firm" },
];

/** Storage issue banner above every screen: `.notice.notice-warning` with `role="status"`. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="pp-root notice notice-warning pp-shell-notice">
      <span className="notice-icon">
        <Icon name="warning" />
      </span>
      <div className="notice-body">{children}</div>
    </div>
  );
}
/** Empty / unavailable message inside a screen: system `.empty` in a `.pp-root` island. */
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="pp-root pp-app-page">
      <div className="empty">{children}</div>
    </div>
  );
}
export function NotFound() {
  return (
    <section className="pp-root pp-page">
      <div className="container">
        <div className="empty">
          <span className="sprite sprite-xl s-map" aria-hidden="true" />
          <h1 className="pp-h1">Nie znaleziono strony</h1>
          <p>Ten adres nie prowadzi do dostępnej oferty lub aplikacji.</p>
          <Link className={ppButton()} to="/oferty">
            Wróć do ofert
          </Link>
        </div>
      </div>
    </section>
  );
}
const candidateNav = [
  ["/app", "Przegląd", "dashboard"],
  ["/app/profil", "Profil", "user"],
  ["/app/zapisane", "Zapisane oferty", "bookmark"],
  ["/app/aplikacje", "Moje aplikacje", "file"],
] as const;
const employerNav = [
  ["/app", "Przegląd", "dashboard"],
  ["/app/oferty", "Moje oferty", "briefcase"],
  ["/app/kandydaci", "Kandydaci", "users"],
  ["/app/organizacja", "Organizacja", "building"],
] as const;
export function Shell() {
  const { state, issue, error, clearError } = usePrototype();
  const person = currentPerson(state);
  const { pathname } = useLocation();
  const workspace = pathname.startsWith("/app") && person;
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      clearError();
      main.current?.focus();
      window.scrollTo(0, 0);
      lastPath.current = pathname;
    }
  }, [pathname, clearError]);
  const nav =
    person?.role === "employer"
      ? employerNav
      : person?.role === "operator"
        ? [["/app/case", "Materiały case study", "file"] as const]
        : candidateNav;
  const content = (
    <>
      <>
        {issue && (
          <Notice>
            {issue} <Link to="/app/settings">Ustawienia danych</Link>
          </Notice>
        )}
      </>
      {error && (
        <div className="pp-root notice notice-error pp-shell-notice" role="alert">
          <span className="notice-icon">
            <Icon name="error" />
          </span>
          <p className="notice-body">{error}</p>
        </div>
      )}
      <div key={`${state.activePersonId}:${pathname}`}>
        <Outlet />
      </div>
    </>
  );
  return (
    <div className={cn("pp-shell", !workspace && "pp-shell-public")}>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Przejdź do treści
      </a>
      {workspace ? (
        // Panel & Piksel application shell (design.md §6.25): `.app-shell` > `aside.app-nav` + content column.
        // Menu state stays in React (§9.5): `aria-expanded` on the toggle, `.is-open` on the collapsible nav.
        <div className="app-shell pp-app-shell">
          <aside
            className={cn("pp-root app-nav", menuAt === pathname && "is-open")}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMenuAt(null);
            }}
          >
            <div className="pp-app-brand">
              <Link className="logo pp-brand" to="/">
                <span className="sprite s-bot" aria-hidden="true" />
                <span className="pp-brand-text">
                  DoRoboty<span>.ai</span>
                </span>
              </Link>
              <button
                type="button"
                className="icon-btn is-boxed nav-toggle"
                aria-label={menuAt === pathname ? "Zamknij menu" : "Otwórz menu"}
                aria-expanded={menuAt === pathname}
                aria-controls="workspace-nav"
                onClick={() => setMenuAt(menuAt === pathname ? null : pathname)}
              >
                <Icon name={menuAt === pathname ? "close" : "menu"} />
              </button>
            </div>
            <div className="app-nav-head">
              <span
                className="avatar avatar-xl pp-app-avatar"
                style={{ "--av": "var(--avatar-2)" } as CSSProperties}
                aria-hidden="true"
              >
                {person.name[0]}
              </span>
              <span className="app-nav-who">
                <b>{person.name}</b>
                <span>{person.headline}</span>
              </span>
            </div>
            <nav
              id="workspace-nav"
              aria-label="Panel użytkownika"
              data-collapsible
              className={cn(menuAt === pathname && "is-open")}
            >
              {nav.map(([to, label, icon]) => (
                <NavLink end={to === "/app"} key={to} to={to} onClick={() => setMenuAt(null)}>
                  <Icon name={icon} />
                  {label}
                </NavLink>
              ))}
              <hr className="nav-sep" />
              <NavLink to="/app/settings" onClick={() => setMenuAt(null)}>
                <Icon name="settings" />
                Ustawienia
              </NavLink>
              <Link to="/oferty">
                <Icon name="briefcase" />
                Wszystkie oferty
              </Link>
              <Link to="/auth/sign-in">
                <Icon name="logout" />
                Zmień osobę
              </Link>
            </nav>
          </aside>
          <div className="pp-app-column">
            <div className="pp-root pp-app-topbar">
              <span>
                {person.role === "candidate"
                  ? "Strefa kandydata"
                  : person.role === "employer"
                    ? "Strefa pracodawcy"
                    : "Case study"}
              </span>
              <Link to="/auth/sign-in">{person.name}</Link>
            </div>
            <main id="main" ref={main} tabIndex={-1} className="app-main">
              {content}
            </main>
          </div>
        </div>
      ) : (
        <>
          {/* Panel & Piksel public shell: `.site-header` + `.site-nav`, `.site-footer` (design.md §6.11). */}
          <header className="pp-root site-header">
            <div className="container">
              <Link className="logo pp-brand" to="/" aria-label="DoRoboty.ai — strona główna">
                <span className="sprite s-bot" aria-hidden="true" />
                <span className="pp-brand-text">
                  DoRoboty<span>.ai</span>
                </span>
              </Link>
              <nav aria-label="Główna nawigacja" className="site-nav pp-site-nav">
                {navigation.map((item) =>
                  item.to.includes("?") ? (
                    <Link key={item.to} className="pp-wide" to={item.to}>
                      {item.label}
                    </Link>
                  ) : (
                    <NavLink key={item.to} className="pp-wide" to={item.to}>
                      {item.label}
                    </NavLink>
                  ),
                )}
                {person ? (
                  <>
                    {person.role === "candidate" && (
                      <>
                        <Link className="pp-wide" to="/app/aplikacje">
                          Aplikacje
                        </Link>
                        <Link className="pp-wide" to="/app/profil">
                          Profil
                        </Link>
                      </>
                    )}
                    <Link to="/app" className={ppButton({ variant: "secondary", compact: true })}>
                      Moje konto
                    </Link>
                    <Link
                      className="icon-btn pp-wide-flex"
                      to="/auth/sign-in"
                      aria-label="Zmień osobę"
                      title="Zmień osobę"
                    >
                      <Icon name="logout" />
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/auth/sign-in?audience=candidate"
                    className={ppButton({ variant: "secondary", compact: true })}
                  >
                    Wybierz osobę
                  </Link>
                )}
              </nav>
            </div>
          </header>
          <main id="main" ref={main} tabIndex={-1} className="pp-shell-main">
            {content}
          </main>
          <footer className="pp-root site-footer pp-footer">
            <div className="container pp-footer-grid">
              <div>
                <p className="pp-footer-brand">DoRoboty.ai</p>
                <p className="pp-footer-text">
                  Praca dla ludzi, którzy potrafią z AI zbudować coś wartościowego — nie tylko
                  wpisać je do CV.
                </p>
              </div>
              <nav aria-label="Stopka" className="pp-footer-nav">
                <Link to="/oferty">Oferty</Link>
                <Link to="/metodologia">Metodologia</Link>
                <Link to="/polityka-prywatnosci">Prywatność</Link>
                <Link to="/auth/sign-in">
                  Strefa case <Icon name="external" className="icon-sm" />
                </Link>
              </nav>
            </div>
            <div className="container pp-footer-copy">
              © {new Date().getFullYear()} DoRoboty.ai — od Superhero.tech
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
