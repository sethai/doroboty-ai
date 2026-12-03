import { useState, type ChangeEvent } from "react";
import { Icon, ppButton } from "@/components/pp";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { usePrototype } from "./store";
import { serializeState, MAX_IMPORT_BYTES } from "./storage";

export function downloadText(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function SettingsPage() {
  const { state, reset, importState, original } = usePrototype();
  const [pending, setPending] = useState<"reset" | "import" | null>(null);
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function readFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setError("");
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setError("Plik jest za duży (maksymalnie 2 MB).");
      return;
    }
    try {
      setRaw(await file.text());
      setPending("import");
    } catch {
      setError("Nie udało się odczytać pliku.");
    }
  }
  function confirm() {
    if (pending === "reset") {
      reset();
      setMessage("Przywrócono scenariusz początkowy.");
    } else if (importState(raw)) {
      setMessage("Dane zostały zaimportowane.");
    }
    setPending(null);
  }
  // Panel & Piksel settings (screen recipe §8): data actions in a `.panel`, reset confirmed in `.modal`.
  return (
    <div className="pp-root pp-app-page">
      <div className="page-head">
        <h1>Ustawienia prototypu</h1>
      </div>
      <section className="panel pp-form" aria-labelledby="settings-data-title">
        <h2 id="settings-data-title">Dane scenariusza</h2>
        <p className="pp-form-intro">
          Zmiany są zapisane tylko w tej przeglądarce. Wysłanie linku innej osobie nie przenosi
          Twoich danych. Eksport pozwala przekazać scenariusz lub zachować kopię przed resetem.
        </p>
        <div className="pp-form-actions">
          <button
            type="button"
            className={ppButton({ variant: "secondary" })}
            onClick={() => downloadText("doroboty-scenariusz.json", serializeState(state))}
          >
            <Icon name="download" />
            Eksportuj dane
          </button>
          <label className={ppButton({ variant: "secondary", className: "pp-file-button" })}>
            <Icon name="upload" />
            Importuj dane
            <input
              className="sr-only"
              type="file"
              accept="application/json,.json"
              aria-label="Importuj plik scenariusza"
              onChange={readFile}
            />
          </label>
          {original !== null && (
            <button
              type="button"
              className={ppButton({ variant: "secondary" })}
              onClick={() =>
                downloadText("doroboty-zapis-do-odzyskania.txt", original, "text/plain")
              }
            >
              Pobierz poprzedni zapis
            </button>
          )}
        </div>
        <div className="pp-form-actions">
          <button type="button" className="btn btn-danger" onClick={() => setPending("reset")}>
            Resetuj scenariusz
          </button>
        </div>
        {error && (
          <div className="notice notice-error" role="alert">
            <span className="notice-icon">
              <Icon name="error" />
            </span>
            <p className="notice-body">{error}</p>
          </div>
        )}
        {message && (
          <div role="status" className="notice notice-success">
            <span className="notice-icon">
              <Icon name="check" />
            </span>
            <p className="notice-body">{message}</p>
          </div>
        )}
      </section>
      <section className="panel pp-form" aria-labelledby="settings-about-title">
        <h2 id="settings-about-title">O prototypie</h2>
        <p className="pp-form-intro">
          Wybór osoby zastępuje logowanie. Propozycje AI, Match Score i podsumowania odtwarzają
          przygotowany scenariusz; nie oceniają kompetencji. Używaj przykładowych danych i CV.
        </p>
      </section>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(v) => {
          if (!v) setPending(null);
        }}
        title={pending === "reset" ? "Zresetować scenariusz?" : "Zastąpić dane scenariusza?"}
        description="Ta operacja zastąpi lokalne zmiany. Możesz najpierw wyeksportować dane."
        label={pending === "reset" ? "Resetuj" : "Importuj"}
        pending={false}
        onConfirm={confirm}
      />
    </div>
  );
}
export function PrivacyPage() {
  return (
    <section className="pp-root pp-page">
      <div className="container">
        <h1 className="pp-h1">Prywatność prototypu</h1>
        <div className="panel prose pp-prose-panel">
          <p>
            Ta wersja służy do ćwiczeń i testów interfejsu. Nie wpisuj prawdziwych danych osobowych
            ani poufnych informacji.
          </p>
          <p>
            Profile, aplikacje i ustawienia pozostają w pamięci tej przeglądarki. Aplikacja nie
            wysyła ich do bazy, dostawcy AI ani systemu analitycznego. Plik eksportu zawiera cały
            lokalny scenariusz, w tym notatki.
          </p>
          <p>
            Możesz usunąć zmiany przyciskiem „Resetuj scenariusz” w ustawieniach lub wyczyścić dane
            witryny w przeglądarce. Hosting może prowadzić własne logi dostępu.
          </p>
        </div>
      </div>
    </section>
  );
}
