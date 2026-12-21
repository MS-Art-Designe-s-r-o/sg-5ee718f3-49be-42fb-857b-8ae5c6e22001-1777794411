"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Turnstile } from "@/components/portal/Turnstile";
import { CV_EXTENSIONS, CV_MAX_BYTES } from "@/lib/karieraApplication";

const STEP_TITLES = ["Kontakt", "Tvoja motivácia a čas", "Skúsenosti"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CV_ACCEPT = CV_EXTENSIONS.join(",");

type AutoChoice = "Firemné auto" | "Vlastné auto";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function cvError(file: File | null): string | null {
  if (!file) return null;
  if (file.size > CV_MAX_BYTES) return "Životopis môže mať najviac 5 MB.";
  const name = file.name.toLowerCase();
  if (!CV_EXTENSIONS.some((ext) => name.endsWith(ext))) {
    return "Životopis nahrajte ako PDF, DOC, DOCX, ODT alebo RTF.";
  }
  return null;
}

export function KarieraForm() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState<AutoChoice>("Firemné auto");
  const [cv, setCv] = useState<File | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const minDate = useMemo(() => todayIso(), []);

  const own = auto === "Vlastné auto";

  function validateStep(form: HTMLFormElement, index: number): string | null {
    const data = new FormData(form);
    if (index === 0) {
      if (!String(data.get("meno") || "").trim()) return "Vyplň meno a priezvisko.";
      if (String(data.get("telefon") || "").trim().length < 9) return "Vyplň telefónne číslo.";
      const email = String(data.get("email") || "").trim();
      if (!email || !EMAIL_RE.test(email)) return "Zadaj platný e-mail. Potrebujeme ho, aby sme ťa mohli kontaktovať.";
      if (!data.get("vodicak")) return "Vyber, ako dlho máš vodičák skupiny B.";
      if (data.get("vodicak") === "menej") {
        return "Ďakujeme za záujem. Vodičák skupiny B zatiaľ potrebuješ mať aspoň 3 roky. Ozvi sa nám, keď ich dovŕšiš.";
      }
      if (!data.get("gdpr")) return "Na odoslanie prihlášky potrebujeme súhlas so spracovaním údajov.";
    }
    if (index === 1) {
      if (!data.get("zdroj")) return "Vyber, odkiaľ si sa o nás dozvedel/a.";
      if (!String(data.get("preco") || "").trim()) return "Napíš, prečo chceš jazdiť práve s nami.";
      if (!data.get("hodiny")) return "Vyber, koľko hodín týždenne chceš jazdiť.";
      if (!data.get("zmeny")) return "Vyber, či ti vyhovuje krátky a dlhý týždeň.";
      if (!data.get("nastup")) return "Uveď, kedy môžeš najskôr nastúpiť.";
      if (!own && !String(data.get("mzda") || "").trim()) return "Napíš, či ti vyhovuje uvedená mzda, prípadne akú máš predstavu.";
    }
    if (index === 2) {
      if (!data.get("preukaz")) return "Uveď, či máš preukaz vodiča taxislužby.";
      if (!data.get("psychotesty")) return "Uveď, či máš psychotesty a lekársku prehliadku.";
      if (own && !data.get("koncesia")) return "Uveď, či máš koncesiu na taxi.";
      if (String(data.get("prax") || "") === "") return "Uveď počet rokov praxe za volantom.";
      if (!data.get("teraz")) return "Uveď, či teraz niekde jazdíš.";
      if (!String(data.get("skusenosti") || "").trim()) return "Opíš skúsenosť s prepravou osôb.";
      if (!String(data.get("situacia") || "").trim()) return "Napíš, ako by si riešil/a situáciu s cestujúcim.";
      const fileErr = cvError(cv);
      if (fileErr) return fileErr;
    }
    return null;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    const problem = validateStep(form, step);
    if (problem) {
      setError(problem);
      return;
    }
    if (step < 2) {
      setStep(step + 1);
      form.scrollIntoView({ block: "start" });
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData(form);
      payload.set("auto", auto);
      payload.set("gdpr", "true");
      if (cv) payload.set("cv", cv);
      if (turnstileToken) payload.set("turnstileToken", turnstileToken);
      const utm = new URLSearchParams(window.location.search).get("utm_source");
      if (utm) payload.set("utm", utm);

      const response = await fetch("/api/send-application", { method: "POST", body: payload });
      const result = (await response.json().catch(() => ({}))) as { message?: string; success?: boolean };
      if (!response.ok || !result.success) {
        setError(result.message || "Prihlášku sa nepodarilo odoslať. Skúste to neskôr alebo zavolajte na +421 911 606 206.");
        return;
      }
      setSuccess(result.message || "Prihláška bola odoslaná. Ozveme sa vám a dohodneme si stretnutie.");
      form.reset();
      setCv(null);
      setStep(0);
    } catch {
      setError("Prihlášku sa nepodarilo odoslať. Skúste to neskôr alebo zavolajte na +421 911 606 206.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-xl bg-white p-6 text-[#22222A] shadow-lg sm:p-8" role="status">
        <h3 className="font-display text-2xl font-bold text-[#261A70]">Ďakujeme</h3>
        <p className="mt-3 text-[#63636E]">{success}</p>
      </div>
    );
  }

  return (
    <form id="prihlaska-form" onSubmit={onSubmit} onChange={() => error && setError(null)} className="grid gap-4 rounded-xl bg-white p-5 text-[#22222A] shadow-lg sm:p-8" noValidate>
      <div>
        <p className="font-display font-semibold text-[#261A70]">
          Krok {step + 1} z 3: {STEP_TITLES[step]}
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E4E4EC]">
          <i className="block h-full rounded-full bg-[#FACC15] transition-all" style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
      </div>

      {/* Honeypot — ľudia ho nevidia, boti ho často vyplnia. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Web</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className={step === 0 ? "grid gap-4" : "hidden"}>
        <label className="grid gap-1.5 text-sm font-semibold">
          Meno a priezvisko
          <input name="meno" autoComplete="name" required className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Telefón
          <input name="telefon" type="tel" autoComplete="tel" placeholder="+421" required className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          E-mail *
          <input name="email" type="email" autoComplete="email" required className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal" />
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">V akom aute chceš jazdiť?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["Firemné auto", "Vlastné auto"] as const).map((value) => (
              <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-3 font-medium ${auto === value ? "border-[#261A70] bg-[#F2F1F8] shadow-[inset_0_0_0_1px_#261A70]" : "border-[#C9C9D3]"}`}>
                <input type="radio" name="auto" value={value} checked={auto === value} onChange={() => setAuto(value)} />
                {value === "Firemné auto" ? "Vo firemnom" : "Vo vlastnom"}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1.5 text-sm font-semibold">
          Ako dlho máš vodičák skupiny B?
          <select name="vodicak" required defaultValue="" className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal">
            <option value="">Vyber</option>
            <option>3 až 10 rokov</option>
            <option>Viac ako 10 rokov</option>
            <option value="menej">Menej ako 3 roky</option>
          </select>
        </label>
        <label className="flex items-start gap-2 text-sm text-[#63636E]">
          <input type="checkbox" name="gdpr" required className="mt-1" />
          <span>
            Súhlasím so spracovaním údajov na účel výberu vodiča.{" "}
            <Link href="/ochrana-osobnych-udajov" className="text-[#261A70] underline" target="_blank" rel="noopener">
              Ochrana osobných údajov
            </Link>
          </span>
        </label>
      </fieldset>

      <fieldset className={step === 1 ? "grid gap-4" : "hidden"}>
        <RadioGroup legend="Odkiaľ si sa o nás dozvedel/a?" name="zdroj" options={["Bazoš", "Facebook alebo Instagram", "Google", "Od známeho", "Auto E-TAXI v meste", "Inak"]} />
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Čo ťa na tejto práci láka? Vyber všetko, čo sedí.</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {["Lepší zárobok", "Jazda v Tesle", "Istota a pravidelné zmeny", "Práca s ľuďmi", "Zmena zamestnania", "Privyrobiť si"].map((value) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 rounded-md border border-[#C9C9D3] px-3 py-3 font-medium">
                <input type="checkbox" name="motiv" value={value} />
                {value}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1.5 text-sm font-semibold">
          Prečo chceš jazdiť práve s nami?
          <textarea name="preco" rows={3} required className="rounded-md border border-[#C9C9D3] px-3 py-2 font-normal" />
        </label>
        <RadioGroup legend="Koľko hodín týždenne chceš jazdiť?" name="hodiny" options={["Do 20 hodín", "20 až 40 hodín", "Nad 40 hodín", "Ešte neviem"]} />
        <RadioGroup legend="Vyhovuje ti krátky a dlhý týždeň, kde sa striedajú denné a nočné zmeny?" name="zmeny" options={["Áno", "Len denné", "Len nočné", "Potrebujem sa dohodnúť"]} />
        <label className="grid gap-1.5 text-sm font-semibold">
          Kedy môžeš najskôr nastúpiť?
          <input name="nastup" type="date" min={minDate} required className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal" />
        </label>
        {!own && (
          <label className="grid gap-1.5 text-sm font-semibold">
            Zodpovedá ti mzda 1 100 až 1 700 € brutto mesačne? Ak nie, akú máš predstavu?
            <input name="mzda" type="text" required className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal" />
          </label>
        )}
      </fieldset>

      <fieldset className={step === 2 ? "grid gap-4" : "hidden"}>
        <RadioGroup legend="Máš preukaz vodiča taxislužby?" name="preukaz" options={["Áno", "Nie"]} />
        <RadioGroup legend="Máš platné psychotesty a lekársku prehliadku pre taxi?" name="psychotesty" options={["Áno", "Nie"]} />
        {own && <RadioGroup legend="Máš na auto taxi koncesiu?" name="koncesia" options={["Áno", "Nie, chcem pomôcť"]} />}
        <label className="grid gap-1.5 text-sm font-semibold">
          Koľko rokov praxe máš za volantom?
          <input name="prax" type="number" min={0} max={60} inputMode="numeric" required className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 font-normal" />
        </label>
        <RadioGroup legend="Jazdíš teraz niekde?" name="teraz" options={["Bolt alebo iná platforma", "Iná taxislužba", "Iná práca vodiča", "Nie"]} />
        <label className="grid gap-1.5 text-sm font-semibold">
          Akú máš skúsenosť s prepravou osôb? Ako dlho a v akom rozsahu?
          <textarea name="skusenosti" rows={3} required className="rounded-md border border-[#C9C9D3] px-3 py-2 font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Cestujúci odmietne zaplatiť a začne byť agresívny. Čo urobíš? (3 až 5 viet)
          <textarea name="situacia" rows={5} required className="rounded-md border border-[#C9C9D3] px-3 py-2 font-normal" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Životopis (nepovinné)
          <input
            name="cv"
            type="file"
            accept={CV_ACCEPT}
            className="min-h-[50px] rounded-md border border-[#C9C9D3] px-3 py-2 font-normal file:mr-3 file:rounded file:border-0 file:bg-[#F2F1F8] file:px-3 file:py-1"
            onChange={(ev) => setCv(ev.target.files?.[0] ?? null)}
          />
          <span className="font-normal text-[#63636E]">PDF, DOC, DOCX, ODT alebo RTF, najviac 5 MB.</span>
        </label>
        <Turnstile onToken={setTurnstileToken} />
      </fieldset>

      {error && (
        <p className="rounded-md bg-red-50 px-4 py-3 text-sm font-medium text-red-800" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        {step > 0 && (
          <button type="button" className="min-h-[52px] rounded-md bg-[#F2F1F8] px-5 font-display font-semibold text-[#261A70]" onClick={() => { setError(null); setStep(step - 1); }}>
            Späť
          </button>
        )}
        <button type="submit" disabled={submitting} className="min-h-[52px] flex-1 rounded-md bg-[#FACC15] px-5 font-display font-semibold text-[#261A70] hover:bg-[#FFDB4D] disabled:opacity-60">
          {step < 2 ? "Pokračovať" : submitting ? "Odosielam…" : "Odoslať prihlášku"}
        </button>
      </div>
    </form>
  );
}

function RadioGroup({ legend, name, options }: { legend: string; name: string; options: string[] }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((value) => (
          <label key={value} className="flex cursor-pointer items-center gap-2 rounded-md border border-[#C9C9D3] px-3 py-3 font-medium">
            <input type="radio" name={name} value={value} required />
            {value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
