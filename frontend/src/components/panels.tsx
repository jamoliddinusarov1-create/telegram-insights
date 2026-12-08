import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import type { Report } from "../types";
import { useI18n, WEEKDAYS } from "../lib/i18n";
import { Panel, StatCard, Grid, Badge, Yn, Input, Table, Note, BarList } from "./ui";

export function Overview({ r }: { r: Report }) {
  const { t } = useI18n();
  const { contacts: c, chats: ch, security: s, analytics: a, extras: e } = r;
  return (
    <Grid>
      <StatCard label={t("c_contacts")} value={c.count} />
      <StatCard label={t("c_total_chats")} value={ch.total} />
      <StatCard label={t("c_groups")} value={ch.groups} />
      <StatCard label={t("c_channels")} value={ch.channels} />
      <StatCard label={t("c_devices")} value={r.sessions.length} />
      <StatCard label={t("c_2fa")} value={s.two_fa ? t("enabled") : t("disabled")} />
      <StatCard label={t("c_msgs")} value={a.total_sent} />
      <StatCard label={t("c_stars")} value={e.stars ?? "—"} />
    </Grid>
  );
}

export function Security({ r }: { r: Report }) {
  const { t } = useI18n();
  const s = r.security;
  return (
    <>
      <Panel title={t("sec_status")}>
        <Grid>
          <StatCard label={t("sec_2fa")} value={<Badge tone={s.two_fa ? "on" : "off"}>{s.two_fa ? t("enabled") : t("disabled")}</Badge>} />
          <StatCard label={t("sec_recovery")} value={<Yn v={s.has_recovery} />} />
          <StatCard label={t("sec_ttl")} value={s.account_ttl_days ? `${s.account_ttl_days} ${t("days")}` : "—"} />
          <StatCard label={t("sec_sensitive")} value={<Yn v={s.sensitive_content} />} />
        </Grid>
        {s.hint && <Note>{t("sec_hint")}: {s.hint}</Note>}
      </Panel>

      <Panel title={`${t("sec_sessions")} — ${r.sessions.length}`}>
        <Table head={[t("col_device"), t("col_platform"), t("col_app"), t("col_ip"), t("col_active")]}>
          {r.sessions.map((x, i) => (
            <tr key={i} className="hover:bg-panel2">
              <td className="p-2.5 border-b border-line">
                {x.device || "—"}{x.current && <span className="text-accent2 font-semibold"> ({t("this_device")})</span>}
              </td>
              <td className="p-2.5 border-b border-line">{x.platform} {x.system}</td>
              <td className="p-2.5 border-b border-line">{x.app} {x.app_version}</td>
              <td className="p-2.5 border-b border-line">{x.ip}<br /><span className="text-muted">{x.country}</span></td>
              <td className="p-2.5 border-b border-line text-muted">{x.date_active}</td>
            </tr>
          ))}
        </Table>
        <Note>{t("sec_remove")}</Note>
      </Panel>

      {r.web_sessions.length > 0 && (
        <Panel title={`${t("sec_web")} — ${r.web_sessions.length}`}>
          <Table head={[t("col_site"), t("col_browser"), t("col_ip"), t("col_active")]}>
            {r.web_sessions.map((x, i) => (
              <tr key={i} className="hover:bg-panel2">
                <td className="p-2.5 border-b border-line">{x.domain}</td>
                <td className="p-2.5 border-b border-line">{x.browser} / {x.platform}</td>
                <td className="p-2.5 border-b border-line">{x.ip} <span className="text-muted">{x.region}</span></td>
                <td className="p-2.5 border-b border-line text-muted">{x.date_active}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}

      {Object.keys(s.global_privacy).length > 0 && (
        <Panel title={t("sec_global")}>
          <Table head={["", ""]}>
            {Object.entries(s.global_privacy).map(([k, v]) => (
              <tr key={k} className="hover:bg-panel2">
                <td className="p-2.5 border-b border-line">{t("gp_" + k)}</td>
                <td className="p-2.5 border-b border-line"><Yn v={v} /></td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}
    </>
  );
}

export function Privacy({ r }: { r: Report }) {
  const { t } = useI18n();
  const valMap: Record<string, string> = {
    all: t("v_all"), nobody: t("v_nobody"), contacts: t("v_contacts"), mixed: t("v_mixed"),
  };
  return (
    <Panel title={t("pv_title")}>
      <Table head={[t("pv_element"), t("pv_who")]}>
        {Object.entries(r.privacy).map(([k, v]) => (
          <tr key={k} className="hover:bg-panel2">
            <td className="p-2.5 border-b border-line">{t("pv_" + k)}</td>
            <td className="p-2.5 border-b border-line">{valMap[v] ?? v}</td>
          </tr>
        ))}
      </Table>
      <Note>{t("pv_note")}</Note>
    </Panel>
  );
}

export function Contacts({ r }: { r: Report }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const c = r.contacts;
  const filtered = c.list
    .filter((x) => (x.name + " " + x.username + " " + x.phone).toLowerCase().includes(q.toLowerCase()))
    .slice(0, 500);
  return (
    <Panel title={`${t("ct_title")} — ${c.count} (${t("ct_mutual")}: ${c.mutual}, ${t("ct_deleted")}: ${c.deleted})`}>
      <Input className="mb-2.5" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
      <Table head={[t("col_name"), t("col_username"), t("col_phone"), t("col_mutual")]}>
        {filtered.map((x) => (
          <tr key={x.id} className="hover:bg-panel2">
            <td className="p-2.5 border-b border-line">{x.name}</td>
            <td className="p-2.5 border-b border-line">{x.username}</td>
            <td className="p-2.5 border-b border-line">{x.phone}</td>
            <td className="p-2.5 border-b border-line">{x.mutual ? "✓" : ""}</td>
          </tr>
        ))}
      </Table>
      <Note>{t("ct_note")}</Note>
    </Panel>
  );
}

export function TopPeers({ r }: { r: Report }) {
  const { t } = useI18n();
  const tp = r.top_peers;
  if (tp.disabled) return <Panel><span className="text-muted">{t("tp_disabled")}</span></Panel>;
  const sec = (title: string, arr: { name: string; rating: number }[]) => (
    <Panel title={title}>
      <BarList items={arr.map((x) => [x.name, x.rating] as [string, number])} empty={t("no_data")} />
    </Panel>
  );
  return (
    <>
      {sec(t("tp_people"), tp.people)}
      {sec(t("tp_bots"), tp.bots)}
      {sec(t("tp_groups"), tp.groups)}
      {sec(t("tp_channels"), tp.channels)}
      <Note>{t("tp_note")}</Note>
    </>
  );
}

function ChatTable({ items, empty }: { items: Report["chats"]["groups_list"]; empty: string }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const f = items.filter((x) => x.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Input className="mb-2.5" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
      <Table head={[t("col_name"), t("col_link"), t("col_id")]}>
        {f.map((x) => (
          <tr key={x.id} className="hover:bg-panel2">
            <td className="p-2.5 border-b border-line">{x.title}</td>
            <td className="p-2.5 border-b border-line">
              {x.link ? <a className="text-accent" href={`https://${x.link}`} target="_blank" rel="noreferrer">{x.link}</a>
                : <span className="text-muted">{empty}</span>}
            </td>
            <td className="p-2.5 border-b border-line text-muted">{x.id}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}

export function Chats({ r }: { r: Report }) {
  const { t } = useI18n();
  const ch = r.chats;
  return (
    <>
      <Grid>
        <StatCard label={t("ch_total")} value={ch.total} />
        <StatCard label={t("ch_personal")} value={ch.users} />
        <StatCard label={t("ch_bots")} value={ch.bots} />
        <StatCard label={t("ch_groups")} value={ch.groups} />
        <StatCard label={t("ch_channels")} value={ch.channels} />
        <StatCard label={t("ch_drafts")} value={ch.drafts} />
      </Grid>
      <div className="h-4" />
      {ch.folders.length > 0 && (
        <Panel title={t("ch_folders")}>
          <div className="flex flex-wrap gap-2">
            {ch.folders.map((f, i) => (
              <span key={i} className="bg-panel2 border border-line rounded-full px-3 py-1.5 text-[13px]">{f}</span>
            ))}
          </div>
        </Panel>
      )}
      <Panel title={`${t("ch_your_groups")} — ${ch.groups_list.length}`}>
        <ChatTable items={ch.groups_list} empty={t("closed")} />
      </Panel>
      <Panel title={`${t("ch_your_channels")} — ${ch.channels_list.length}`}>
        <ChatTable items={ch.channels_list} empty={t("closed")} />
      </Panel>
    </>
  );
}

export function Analytics({ r }: { r: Report }) {
  const { t, lang } = useI18n();
  const a = r.analytics;
  const hourData = a.by_hour.map((v, h) => ({ h: `${h}`, v }));
  const wdData = a.by_weekday.map((v, i) => ({ d: WEEKDAYS[lang][i], v }));
  return (
    <>
      <Panel title={`${t("an_total")}: ${a.total_sent}`}>
        <div className="text-muted text-xs mb-2">{t("an_hour")} (UTC+{a.utc_offset})</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={hourData}>
            <XAxis dataKey="h" tick={{ fill: "hsl(var(--muted))", fontSize: 10 }} interval={2} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip cursor={{ fill: "hsl(var(--panel2))" }}
              contentStyle={{ background: "hsl(var(--panel2))", border: "1px solid hsl(var(--line))", borderRadius: 8, color: "hsl(var(--text))" }} />
            <Bar dataKey="v" fill="hsl(var(--accent))" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="text-muted text-xs mb-2 mt-4">{t("an_weekday")}</div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={wdData}>
            <XAxis dataKey="d" tick={{ fill: "hsl(var(--muted))", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip cursor={{ fill: "hsl(var(--panel2))" }}
              contentStyle={{ background: "hsl(var(--panel2))", border: "1px solid hsl(var(--line))", borderRadius: 8, color: "hsl(var(--text))" }} />
            <Bar dataKey="v" fill="hsl(var(--accent2))" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
      <Panel title={t("an_top_chats")}><BarList items={a.top_chats} empty={t("no_data")} /></Panel>
      <Panel title={t("an_top_words")}><BarList items={a.top_words} empty={t("no_data")} /></Panel>
      <Panel title={t("an_top_emojis")}>
        <div className="flex flex-wrap gap-2">
          {a.top_emojis.length ? a.top_emojis.map(([e, n], i) => (
            <span key={i} className="bg-panel2 border border-line rounded-full px-3 py-1.5 text-[15px]">{e} {n}</span>
          )) : <span className="text-muted text-sm">{t("no_data")}</span>}
        </div>
      </Panel>
    </>
  );
}

export function Extra({ r }: { r: Report }) {
  const { t } = useI18n();
  const { collections: col, extras: e } = r;
  return (
    <Grid>
      <StatCard label={t("ex_stickers")} value={col.sticker_sets} />
      <StatCard label={t("ex_gifs")} value={col.saved_gifs} />
      <StatCard label={t("ex_faved")} value={col.faved_stickers} />
      <StatCard label={t("c_stars")} value={e.stars ?? "—"} />
      <StatCard label={t("ex_stories")} value={e.stories ?? "—"} />
    </Grid>
  );
}
