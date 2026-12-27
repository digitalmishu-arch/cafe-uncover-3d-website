"use client";
import { useEffect, useState, type FormEvent } from "react";
import { branches } from "@/data/branches";
import { waLink } from "@/lib/whatsapp";
import { useTable } from "./TableContext";

const pad = (n: number) => String(n).padStart(2, "0");
const localDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Half-hour slots, noon to 10 pm. The cafe decides what it can actually seat. */
const slots = Array.from({ length: 21 }, (_, i) => `${pad(12 + Math.floor(i / 2))}:${i % 2 ? "30" : "00"}`);
const nice = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h > 12 ? h - 12 : h}:${pad(m)} pm`; };
const occasions = ["Just dinner", "Birthday", "Date night", "Family meal", "Office group", "Something else"];

function Sent({ link }: { link: string }) {
  return <div className="sent" role="status">{link && <p>WhatsApp should now be open with your message typed out. Press send there. Nothing is confirmed until the cafe replies. <a href={link} target="_blank" rel="noopener noreferrer">Open it again</a></p>}</div>;
}

export function ReserveForm() {
  const t = useTable();
  const [today, setToday] = useState("");
  const [f, setF] = useState({ name: "", date: "", time: "19:30", guests: "2", occasion: occasions[0], note: "", withTable: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState("");
  useEffect(() => setToday(localDay(new Date())), []);
  const set = (k: keyof typeof f, v: string | boolean) => { setF((s) => ({ ...s, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); setSent(""); };
  const branch = branches.find((b) => b.id === t.branch)!;
  const day = f.date ? new Date(`${f.date}T12:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";
  const message = [
    "Hello Cafe Uncover! I’d like to reserve a table.", "",
    `Branch: ${branch.name}`, `Name: ${f.name.trim() || "…"}`, `Date: ${day || "…"}`, `Time: ${nice(f.time)}`, `Guests: ${f.guests || "…"}`, `Occasion: ${f.occasion}`,
    ...(f.note.trim() ? [`Note: ${f.note.trim()}`] : []),
    ...(f.withTable && t.lines.length ? ["", "We’d like to start with:", ...t.lines.map((l) => `• ${l.dish.name} × ${l.qty}`)] : []),
  ].join("\n");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const now = new Date(), er: Record<string, string> = {}, g = Number(f.guests);
    if (!f.name.trim()) er.name = "Add a name for the booking.";
    if (!f.date) er.date = "Pick a date."; else if (f.date < localDay(now)) er.date = "Pick today or a later date.";
    else if (f.date === localDay(now) && f.time <= `${pad(now.getHours())}:${pad(now.getMinutes())}`) er.time = "That time has passed. Pick a later one.";
    if (!Number.isInteger(g) || g < 1 || g > 50) er.guests = "Enter 1 to 50 guests.";
    setErrors(er);
    const first = Object.keys(er)[0];
    if (first) { document.getElementById(`r-${first}`)?.focus(); return; }
    const link = waLink(message);
    window.open(link, "_blank", "noopener,noreferrer");
    setSent(link);
  };
  const err = (k: string) => errors[k] ? <small className="error" id={`e-${k}`}>{errors[k]}</small> : null;
  const aria = (k: string) => ({ id: `r-${k}`, "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `e-${k}` : undefined });
  return (
    <div className="reserve">
      <form onSubmit={submit} noValidate>
        <label className="wide">Branch<select id="r-branch" value={t.branch} onChange={(e) => { t.setBranch(e.target.value); setSent(""); }}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
        <label className="wide">Name<input {...aria("name")} autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} />{err("name")}</label>
        <label>Date<input {...aria("date")} type="date" min={today} value={f.date} onChange={(e) => set("date", e.target.value)} />{err("date")}</label>
        <label>Time<select {...aria("time")} value={f.time} onChange={(e) => set("time", e.target.value)}>{slots.map((s) => <option key={s} value={s}>{nice(s)}</option>)}</select>{err("time")}</label>
        <label>Guests<input {...aria("guests")} type="number" inputMode="numeric" min={1} max={50} value={f.guests} onChange={(e) => set("guests", e.target.value)} />{err("guests")}</label>
        <label>Occasion<select value={f.occasion} onChange={(e) => set("occasion", e.target.value)}>{occasions.map((o) => <option key={o}>{o}</option>)}</select></label>
        <label className="wide">Anything we should know?<textarea rows={3} value={f.note} placeholder="High chair, allergies, a pet joining you" onChange={(e) => set("note", e.target.value)} /></label>
        {t.lines.length > 0 && <label className="check wide"><input type="checkbox" checked={f.withTable} onChange={(e) => set("withTable", e.target.checked)} />Mention the {t.count} {t.count === 1 ? "plate" : "plates"} on my table</label>}
        <button className="btn btn-butter btn-wide wide" type="submit">Open this in WhatsApp</button>
        <div className="wide"><Sent link={sent} /></div>
      </form>
      <aside className="slip" aria-label="Your message"><h2>What you’ll send</h2><pre data-message>{message}</pre><p className="fine">This is a request, not a booking. The cafe confirms on WhatsApp.</p></aside>
    </div>
  );
}

export function ClubForm() {
  const [name, setName] = useState(""), [bday, setBday] = useState(""), [error, setError] = useState(""), [sent, setSent] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Add your name."); document.getElementById("c-name")?.focus(); return; }
    const link = waLink(["Hello Cafe Uncover! I’d like to hear about the Uncover Club.", `Name: ${name.trim()}`, ...(bday.trim() ? [`Birthday: ${bday.trim()}`] : [])].join("\n"));
    window.open(link, "_blank", "noopener,noreferrer"); setSent(link);
  };
  return (
    <form className="club-form" onSubmit={submit} noValidate>
      <label>Name<input id="c-name" autoComplete="name" value={name} aria-invalid={!!error || undefined} aria-describedby={error ? "c-err" : undefined} onChange={(e) => { setName(e.target.value); setError(""); setSent(""); }} />{error && <small className="error" id="c-err">{error}</small>}</label>
      <label>Birthday, if you like<input value={bday} placeholder="14 February" onChange={(e) => { setBday(e.target.value); setSent(""); }} /></label>
      <button className="btn btn-ink" type="submit">Ask to join on WhatsApp</button><Sent link={sent} />
    </form>
  );
}
