import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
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
    return (
      <main id="main" className="prototype-section">
        <div role="alert">
          <h1>Coś poszło nie tak</h1>
          <p className="my-5">
            Ta strona nie mogła się wyświetlić. Twój scenariusz zapisany w tej przeglądarce nie
            został zmieniony. Odśwież stronę albo wróć na stronę główną. Jeśli błąd się powtarza,
            pobierz kopię zapisu i przekaż ją prowadzącemu.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
            <Button
              variant="outline"
              onClick={() => {
                window.location.hash = "#/";
                window.location.reload();
              }}
            >
              Wróć na stronę główną
            </Button>
            {raw && (
              <Button
                variant="outline"
                onClick={() => downloadText("doroboty-zapis-kopia.json", raw)}
              >
                Pobierz kopię zapisu
              </Button>
            )}
          </div>
        </div>
      </main>
    );
  }
}
