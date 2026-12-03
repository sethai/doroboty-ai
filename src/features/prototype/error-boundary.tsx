import { Component, type ReactNode } from "react";
import { ppButton } from "@/components/pp";
import { downloadText } from "./settings";
import { STORAGE_KEY } from "./storage";

function readRawSave(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Last-resort recovery screen. Never logs the error: it may contain private scenario text. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const raw = readRawSave();
    // Panel & Piksel recovery screen (screen recipe „Ekran awarii”, K14): `.empty` + actions; copy unchanged.
    return (
      <main id="main" className="pp-root pp-page pp-recovery">
        <div className="container">
          <div role="alert" className="empty">
            <span className="sprite sprite-xl s-shield" aria-hidden="true" />
            <h1 className="pp-h1">Coś poszło nie tak</h1>
            <p>
              Ta strona nie mogła się wyświetlić. Twój scenariusz zapisany w tej przeglądarce nie
              został zmieniony. Odśwież stronę albo wróć na stronę główną. Jeśli błąd się powtarza,
              pobierz kopię zapisu i przekaż ją prowadzącemu.
            </p>
            <div className="pp-actions">
              <button type="button" className={ppButton()} onClick={() => window.location.reload()}>
                Odśwież stronę
              </button>
              <button
                type="button"
                className={ppButton({ variant: "secondary" })}
                onClick={() => {
                  window.location.hash = "#/";
                  window.location.reload();
                }}
              >
                Wróć na stronę główną
              </button>
              {raw && (
                <button
                  type="button"
                  className={ppButton({ variant: "secondary" })}
                  onClick={() => downloadText("doroboty-zapis-kopia.json", raw)}
                >
                  Pobierz kopię zapisu
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }
}
