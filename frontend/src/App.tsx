import { useEffect, useState } from "react";
import { Sun, Moon, RefreshCw } from "lucide-react";
import { api } from "./lib/api";
import { useI18n, LANG_NAMES, Lang } from "./lib/i18n";
import type { Report } from "./types";
import Login from "./components/Login";
import { Tabs, Button, Badge, Spinner } from "./components/ui";
import { Overview, Security, Privacy, Contacts, TopPeers, Chats, Analytics, Extra } from "./components/panels";

type Phase = "loading" | "login" | "app";
type Step = "keys" | "phone" | "code";

export default function App() {
  const { t, lang, setLang } = useI18n();
  const [phase, setPhase] = useState<Phase>("loading");
  const [loginStep, setLoginStep] = useState<Step>("keys");
  const [report, setReport] = useState<Report | null>(null);
  const [tab, setTab] = useState("overview");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem("theme") !== "light");

  useEffect(() => {
    document.documentElement.classList.toggle("light", !dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => { boot(); }, []);

  async function boot() {
    try {
      const s = await api.status();
      if (s.authorized) {
        setPhase("app");
        if (s.has_data) setReport(await api.data());
        else refresh();
      } else {
        setLoginStep(s.has_client ? "phone" : "keys");
        setPhase("login");
      }
    } catch {
      setLoginStep("keys");
      setPhase("login");
    }
  }

  async function onLoggedIn() {
    setPhase("app");
    try {
      const s = await api.status();
      if (s.has_data) setReport(await api.data());
      else refresh();
    } catch { /* ignore */ }
  }

  async function refresh() {
    setBusy(true); setProgress("");
    try {
      await api.collect();
      for (let i = 0; i < 400; i++) {
        await new Promise((r) => setTimeout(r, 1200));
        const s = await api.collectStatus();
        if (s.error) throw new Error(s.error);
        setProgress(s.progress[s.progress.length - 1] || "");
        if (!s.collecting) break;
      }
      setReport(await api.data());
    } catch (e: any) {
      setProgress("⚠ " + e.message);
    }
    setBusy(false);
  }

  if (phase === "loading")
    return <div className="min-h-screen flex items-center justify-center text-muted"><Spinner /></div>;

  if (phase === "login")
    return (
      <>
        <LangThemeBar lang={lang} setLang={setLang} dark={dark} setDark={setDark} floating />
        <Login initial={loginStep} onDone={onLoggedIn} />
      </>
    );

  const p = report?.profile;
  const initials = p ? ((p.first_name[0] || "?") + (p.last_name[0] || "")).toUpperCase() : "…";
  const tabs = [
    { id: "overview", label: t("t_overview") }, { id: "security", label: t("t_security") },
    { id: "privacy", label: t("t_privacy") }, { id: "contacts", label: t("t_contacts") },
    { id: "top", label: t("t_top") }, { id: "chats", label: t("t_chats") },
    { id: "analytics", label: t("t_analytics") }, { id: "extra", label: t("t_extra") },
  ];

  return (
    <div className="max-w-5xl mx-auto p-5">
      <header className="flex items-center gap-4 bg-panel border border-line rounded-2xl p-5 mb-3.5">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold shrink-0"
          style={{ background: "linear-gradient(135deg,hsl(var(--accent)),hsl(var(--accent2)))", color: "hsl(var(--bg))" }}>
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold flex items-center gap-2 flex-wrap">
            {p ? `${p.first_name} ${p.last_name}`.trim() || "—" : t("loading")}
            {p?.premium && <Badge tone="premium">Premium</Badge>}
            {p?.verified && <Badge tone="on">verified</Badge>}
          </h1>
          {p && (
            <>
              <div className="text-muted text-sm">
                {p.username && `@${p.username} · `}ID {p.id}{p.phone && ` · ${p.phone}`}
              </div>
              <div className="text-muted text-sm">{t("reg_est")}: {p.registration_estimate} · {report?.generated_at}</div>
            </>
          )}
        </div>
        <LangThemeBar lang={lang} setLang={setLang} dark={dark} setDark={setDark} />
      </header>

      <div className="flex items-center gap-3 mb-3.5">
        <Button onClick={refresh} disabled={busy}>
          <span className="inline-flex items-center gap-2">
            <RefreshCw size={15} /> {t("refresh")}
          </span>
        </Button>
        {busy && (
          <span className="text-muted text-sm inline-flex items-center gap-2">
            <Spinner /> {t("collecting")}… {progress}
          </span>
        )}
        {!busy && report && <span className="text-muted text-sm">{t("updated")}: {report.generated_at}</span>}
        {!busy && progress.startsWith("⚠") && <span className="text-bad text-sm">{progress}</span>}
      </div>

      {report ? (
        <>
          <Tabs tabs={tabs} active={tab} onChange={setTab} />
          <div className="animate-fade" key={tab}>
            {tab === "overview" && <Overview r={report} />}
            {tab === "security" && <Security r={report} />}
            {tab === "privacy" && <Privacy r={report} />}
            {tab === "contacts" && <Contacts r={report} />}
            {tab === "top" && <TopPeers r={report} />}
            {tab === "chats" && <Chats r={report} />}
            {tab === "analytics" && <Analytics r={report} />}
            {tab === "extra" && <Extra r={report} />}
          </div>
        </>
      ) : (
        !busy && <div className="text-muted text-center py-16">{t("no_data")}</div>
      )}
    </div>
  );
}

function LangThemeBar({ lang, setLang, dark, setDark, floating }: {
  lang: Lang; setLang: (l: Lang) => void; dark: boolean; setDark: (b: boolean) => void; floating?: boolean;
}) {
  return (
    <div className={floating ? "fixed top-4 right-4 flex items-center gap-2 z-10" : "flex items-center gap-2 shrink-0"}>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as Lang)}
        className="bg-panel2 border border-line rounded-lg px-2.5 py-2 text-sm text-text outline-none"
      >
        {(Object.keys(LANG_NAMES) as Lang[]).map((l) => (
          <option key={l} value={l}>{LANG_NAMES[l]}</option>
        ))}
      </select>
      <button
        onClick={() => setDark(!dark)}
        className="bg-panel2 border border-line rounded-lg p-2 text-muted hover:text-text"
        aria-label="theme"
      >
        {dark ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </div>
  );
}
