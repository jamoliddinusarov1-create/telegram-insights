import { useState } from "react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { Button, Input } from "./ui";

type Step = "keys" | "phone" | "code";

export default function Login({ initial, onDone }: { initial: Step; onDone: () => void }) {
  const { t } = useI18n();
  const [step, setStep] = useState<Step>(initial);
  const [apiId, setApiId] = useState("");
  const [apiHash, setApiHash] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitKeys() {
    if (!apiId.trim() || !apiHash.trim()) return setErr(t("fill_both"));
    setBusy(true); setErr("");
    try {
      const s = await api.setKeys(apiId.trim(), apiHash.trim());
      s.authorized ? onDone() : setStep("phone");
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  async function submitPhone() {
    if (!phone.trim()) return setErr(t("phone") + "?");
    setBusy(true); setErr(t("sending"));
    try { await api.sendCode(phone.trim()); setStep("code"); setErr(""); }
    catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  async function submitCode() {
    setBusy(true); setErr(t("checking"));
    try {
      const r = await api.signIn(code.trim(), pass);
      if (r.need_password) { setErr(t("need_pass")); setBusy(false); return; }
      onDone();
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <div className="bg-panel border border-line rounded-2xl p-7 w-full max-w-md animate-fade">
        {step === "keys" && (
          <>
            <h2 className="text-lg font-semibold mb-1.5">{t("keys_title")}</h2>
            <p className="text-muted text-sm mb-4">{t("keys_sub")}</p>
            <label className="block text-muted text-xs mb-1.5">API ID</label>
            <Input inputMode="numeric" placeholder="1234567" value={apiId} onChange={(e) => setApiId(e.target.value)} />
            <label className="block text-muted text-xs mb-1.5 mt-3">API HASH</label>
            <Input placeholder="abcd1234..." value={apiHash} onChange={(e) => setApiHash(e.target.value)} />
            <Button className="w-full mt-5" onClick={submitKeys} disabled={busy}>{t("continue")}</Button>
            <div className="text-muted text-xs mt-3.5">
              {t("keys_hint")}{" "}
              <a className="text-accent" href="https://my.telegram.org" target="_blank" rel="noreferrer">my.telegram.org</a>
            </div>
          </>
        )}
        {step === "phone" && (
          <>
            <h2 className="text-lg font-semibold mb-1.5">{t("phone_title")}</h2>
            <p className="text-muted text-sm mb-4">{t("phone_sub")}</p>
            <label className="block text-muted text-xs mb-1.5">{t("phone")}</label>
            <Input placeholder="+99890..." value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Button className="w-full mt-5" onClick={submitPhone} disabled={busy}>{t("send_code")}</Button>
          </>
        )}
        {step === "code" && (
          <>
            <h2 className="text-lg font-semibold mb-1.5">{t("code_title")}</h2>
            <p className="text-muted text-sm mb-4">{t("code_sub")}</p>
            <label className="block text-muted text-xs mb-1.5">{t("code")}</label>
            <Input inputMode="numeric" placeholder="12345" value={code} onChange={(e) => setCode(e.target.value)} />
            <label className="block text-muted text-xs mb-1.5 mt-3">{t("password_2fa")}</label>
            <Input type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
            <Button className="w-full mt-5" onClick={submitCode} disabled={busy}>{t("sign_in")}</Button>
          </>
        )}
        {err && <div className="text-bad text-sm mt-3 min-h-[16px]">{err}</div>}
      </div>
    </div>
  );
}
