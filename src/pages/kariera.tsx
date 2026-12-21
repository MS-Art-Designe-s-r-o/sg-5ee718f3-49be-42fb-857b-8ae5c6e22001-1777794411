import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { GetServerSideProps } from "next";
import Head from "next/head";
import {
  Briefcase,
  Calendar,
  Car,
  Check,
  ChevronDown,
  Coins,
  Headset,
  Wrench,
} from "lucide-react";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { KarieraForm } from "@/components/kariera/KarieraForm";
import { breadcrumbSchema, jsonLdScript } from "@/lib/schema";
import {
  COMPANY_ICO,
  GOOGLE_RATING_FALLBACK,
  LEGAL_NAME,
  billingLine,
  officeLine,
} from "@/lib/business";
import { SITE_URL } from "@/locales";
import styles from "@/styles/kariera.module.css";

// ─── Kalkulačka a porovnanie: všetky čísla na jednom mieste ───────────────────
// Výstupy sú vždy orientačný výpočet, nie garantovaný príjem.
export const KARIETA_CALC = {
  etaxi: {
    cenaKm: 1.75,
    provizia: 0.15,
    licenciaTyzden: 20,
  },
  bolt: {
    cenaKm: 0.65,
    provizia: 0.25,
    dph: 0.05,
  },
  tesla: { hodOd: 5, hodDo: 10 },
  priemernaJazdaKm: 8.25,
  porovnanieKm: [500, 1000, 1500, 2000] as const,
} as const;

const TITLE = "Kariéra: vodič taxi v Košiciach | E-TAXI Košice";
const DESCRIPTION =
  "Jazdi v Košiciach vo firemnej Tesle bez lízingu a bez investície. Dispečing 24/7, firemní klienti a každý druhý víkend voľno. Spočítaj si orientačný zárobok.";
const PAGE_URL = `${SITE_URL}/kariera`;

const NB = "\u00a0";
const n = (x: number, d = 0) => x.toLocaleString("sk-SK", { minimumFractionDigits: d, maximumFractionDigits: d });
const eur = (x: number) => `${n(Math.round(x))}${NB}€`;
const pct = (x: number) => `${n(x * 100)}${NB}%`;
const kmPrice = (x: number) => `${n(x, 2)}${NB}€`;

type GoogleReviewsSummary = {
  source?: string;
  rating?: number | null;
  total?: number | null;
};

function licenciaMesacne() {
  return (KARIETA_CALC.etaxi.licenciaTyzden * 52) / 12;
}

function porovnanie(km: number) {
  const trzbaE = km * KARIETA_CALC.etaxi.cenaKm;
  const e = trzbaE * (1 - KARIETA_CALC.etaxi.provizia) - licenciaMesacne();
  const b = km * KARIETA_CALC.bolt.cenaKm * (1 - KARIETA_CALC.bolt.provizia - KARIETA_CALC.bolt.dph);
  return { trzba: trzbaE, e, b };
}

export const getServerSideProps: GetServerSideProps = async ({ locale, res }) => {
  if (locale && locale !== "sk") return { redirect: { destination: "/kariera", permanent: false, locale: false } as never };
  res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
  return { props: {} };
};

export default function KarieraPage() {
  const [km, setKm] = useState<(typeof KARIETA_CALC.porovnanieKm)[number]>(1000);
  const [mode, setMode] = useState<"own" | "tesla">("own");
  const [jazdy, setJazdy] = useState(8);
  const [zmeny, setZmeny] = useState(15);
  const [dlzka, setDlzka] = useState<number>(KARIETA_CALC.priemernaJazdaKm);
  const [hodiny, setHodiny] = useState(12);
  const [googleRating, setGoogleRating] = useState<number>(GOOGLE_RATING_FALLBACK.rating);
  const [googleTotal, setGoogleTotal] = useState<number>(GOOGLE_RATING_FALLBACK.total);

  useEffect(() => {
    let active = true;
    fetch("/api/google-reviews?locale=sk")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: GoogleReviewsSummary | null) => {
        if (!active || !data || data.source !== "google") return;
        if (typeof data.rating === "number") setGoogleRating(data.rating);
        if (typeof data.total === "number") setGoogleTotal(data.total);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const cmp = useMemo(() => porovnanie(km), [km]);
  const cmpMax = Math.max(cmp.e, cmp.b, 1);
  const cmpDiff = Math.round(cmp.e) - Math.round(cmp.b);

  const ownKm = jazdy * zmeny * dlzka;
  const own = porovnanie(ownKm);
  const ownDiff = Math.round(own.e) - Math.round(own.b);
  const teslaHours = hodiny * zmeny;
  const avgRidePrice = KARIETA_CALC.priemernaJazdaKm * KARIETA_CALC.etaxi.cenaKm;

  const jobLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: "Vodič taxislužby",
    description: DESCRIPTION,
    datePosted: "2026-12-21",
    employmentType: ["FULL_TIME", "PART_TIME", "CONTRACTOR"],
    hiringOrganization: {
      "@type": "Organization",
      name: LEGAL_NAME,
      sameAs: SITE_URL,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Stará prešovská cesta 6",
        addressLocality: "Košice",
        postalCode: "040 01",
        addressCountry: "SK",
      },
    },
    identifier: { "@type": "PropertyValue", name: LEGAL_NAME, value: "VTX-001" },
  };

  return (
    <>
      <SEO
        title={TITLE}
        description={DESCRIPTION}
        keywords="práca vodič taxi Košice, kariéra E-TAXI Košice, vodič Tesla Košice, práca taxikár Košice, voľné miesto vodič"
        url={PAGE_URL}
        image={`${SITE_URL}/kariera/hero-desktop.webp`}
        singleLocale
      />
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema([
          { name: "E-TAXI Košice", url: `${SITE_URL}/` },
          { name: "Kariéra", url: PAGE_URL },
        ]))} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jobLd)} />
      </Head>
      <Header />

      <main className="bg-white text-[#22222A]">
        <section className="relative overflow-hidden bg-[#261A70] pt-20 text-white">
          <picture>
            <source media="(max-width:620px)" srcSet="/kariera/hero-mobile.webp" />
            <img src="/kariera/hero-desktop.webp" alt="Tesla E-TAXI Košice pripravená na jazdu v meste" className="absolute inset-0 h-full w-full object-cover object-[12%_50%]" width={1900} height={746} />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-r from-[#261A70]/90 via-[#261A70]/65 to-[#261A70]/30" />
          <div className="container relative z-10 flex min-h-[min(720px,calc(100svh-5rem))] flex-col justify-center py-16">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#FACC15]">Kariéra · VTX-001</p>
            <h1 className="max-w-[14em] font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Zarábaj v <em className="not-italic text-[#FACC15]">pohodlnej Tesle</em> a voz cestujúcich v Košiciach
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[#ECEBF7]">
              Auto, servis aj poistku riešime my. Ty si sadneš za volant a dispečing ti posiela jazdy: hotelových hostí, firemných klientov a cestujúcich na letisko.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#prihlaska" className="inline-flex min-h-[52px] items-center rounded-md bg-[#FACC15] px-6 font-display font-semibold text-[#261A70] hover:bg-[#FFDB4D]">
                Chcem sa prihlásiť
              </a>
              <a href="#kalkulacka" className="inline-flex min-h-[52px] items-center rounded-md bg-white px-6 font-display font-semibold text-[#261A70] hover:bg-[#EEEDF7]">
                Spočítať si zárobok
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-3 font-medium">
              {["Bez lízingu a bez investície", "1 100 až 1 700 € aj viac v hrubom", "Každý druhý víkend voľno"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-5 w-5 text-[#FACC15]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-b border-[#E4E4E7] py-8">
          <div className="container flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <b className="font-display text-3xl text-[#261A70]">{googleRating.toLocaleString("sk-SK")}</b>
              <span className="text-sm leading-snug text-[#63636E]">
                <span className="block tracking-widest text-[#E0A800]" aria-hidden="true">★★★★★</span>
                {googleTotal} recenzií na Google
              </span>
            </div>
            <p className="font-display font-semibold text-[#261A70]">Firmy, ktoré s nami spolupracujú</p>
            <div className="flex flex-wrap items-center gap-8">
              <img src="/partners/boutique-hotel-golden.png" alt="Boutique Hotel Golden" className="h-[58px] w-auto object-contain" />
              <img src="/partners/metro.png" alt="Metro" className="h-[34px] w-auto object-contain" />
              <img src="/partners/hotel-dalia.png" alt="Hotel Dália" className="h-[84px] w-auto object-contain" />
              <img src="/partners/ms-art.png" alt="MS Art Autokomplex" className="h-[34px] w-auto object-contain" />
            </div>
          </div>
        </section>

        <section id="vyhody" className="py-16 sm:py-20">
          <div className="container">
            <SectionHead title="Čo u nás získaš" text="Staráš sa o cestujúcich a o jazdu. Zvyšok je na nás." />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Benefit icon={Car} title="Moderné auto od nás" text="Jazdíš vo firemnom aute vrátane elektrickej Tesly Model 3. Nič nekupuješ a nesplácaš." />
              <Benefit icon={Wrench} title="Žiadne starosti s autom" text="Servis, poistku ani lízing neriešiš. Keď auto potrebuje opravu, zariadime ju." />
              <Benefit icon={Headset} title="Dispečing 24/7" text="Jazdy ti posiela živý človek, nie algoritmus. Keď niečo potrebuješ, máš komu zavolať." />
              <Benefit icon={Briefcase} title="Stáli firemní klienti" text="Hotely a firmy objednávajú pravidelne. Veľa jázd vieš predvídať a nečakáš na náhodu." />
              <Benefit icon={Calendar} title="Zmeny, ktoré poznáš vopred" text="Krátky a dlhý týždeň podľa rozpisu. Každý druhý víkend máš voľný." />
              <Benefit icon={Coins} title="Prémie a tringelty" text="Za výkon a dobré hodnotenia dostaneš prémiu. Tringelty ti zostávajú celé." />
            </div>
          </div>
        </section>

        <section className="bg-[#F8F8FA] py-16 sm:py-20">
          <div className="container">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <img src="/skoda_superb_combi_hotel.webp" alt="Vodič pomáha hosťom pred hotelom" className="aspect-[3/2] w-full rounded-xl object-cover shadow-lg" />
              <div>
                <h2 className="font-display text-3xl font-bold">Voz ľudí, s ktorými sa oplatí dať do reči</h2>
                <p className="mt-4 text-lg text-[#63636E]">Podnikateľ cestou na rokovanie, hosť hotela, rodina na ceste na dovolenku. Z krátkej jazdy býva dobrý rozhovor a z cestujúceho stály klient.</p>
                <ul className="mt-5 grid gap-3">
                  {["Transfery na letiská v Košiciach, Budapešti, Krakove či vo Viedni", "Hostia košických hotelov", "Firemné jazdy na faktúru"].map((item) => (
                    <li key={item} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[#F48C25]" />{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <Quote text="Naozaj veľmi príjemná cesta, šofér pozorný, slušný a neskutočne milý." author="Diana Švarcová" />
              <Quote text="Ďakujem (…) za príjemný pokec a ochotu, to sa už dnes tak často nevidí." author="Pavol Horváth" />
            </div>
          </div>
        </section>

        <section id="porovnanie" className="bg-[#261A70] py-16 text-white sm:py-20">
          <div className="container">
            <SectionHead light title="Rovnaké kilometre, viac peňazí pre teba" text="Porovnanie pre vodiča s vlastným autom. Vyber si, koľko kilometrov mesačne odjazdíš so zákazníkom. Ide o orientačný výpočet." />
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 text-[#22222A] sm:p-10">
              <div className="mb-7 flex flex-wrap justify-center gap-1 rounded-lg bg-[#F2F1F8] p-1">
                {KARIETA_CALC.porovnanieKm.map((value) => (
                  <button key={value} type="button" aria-pressed={km === value} onClick={() => setKm(value)} className={`min-h-[44px] rounded-md px-4 font-display font-semibold ${km === value ? "bg-[#FACC15] text-[#261A70]" : "text-[#261A70]"}`}>
                    {n(value)} km
                  </button>
                ))}
              </div>
              <Bar label="E-TAXI Košice" value={cmp.e} width={(cmp.e / cmpMax) * 100} accent />
              <Bar label="Bolt" value={cmp.b} width={(cmp.b / cmpMax) * 100} />
              <p className="rounded-lg bg-[#F2F1F8] px-5 py-4 text-center font-semibold text-[#261A70]">
                {cmpDiff > 0 ? `Pri ${n(km)} km ti u nás zostane o ${eur(cmpDiff)} mesačne viac` : `Pri ${n(km)} km vychádza zárobok podobne`}
              </p>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="font-display text-[#261A70]">
                      <th className="py-3 text-left font-bold">Z čoho to počítame</th>
                      <th className="py-3 text-right font-bold">E-TAXI</th>
                      <th className="py-3 text-right font-bold">Bolt</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t"><td className="py-3 text-[#63636E]">Priemerná cena za km</td><td className="py-3 text-right">{kmPrice(KARIETA_CALC.etaxi.cenaKm)}</td><td className="py-3 text-right">{kmPrice(KARIETA_CALC.bolt.cenaKm)}</td></tr>
                    <tr className="border-t"><td className="py-3 text-[#63636E]">Provízia z jazdy</td><td className="py-3 text-right">{pct(KARIETA_CALC.etaxi.provizia)}</td><td className="py-3 text-right">{pct(KARIETA_CALC.bolt.provizia)}</td></tr>
                    <tr className="border-t"><td className="py-3 text-[#63636E]">DPH z provízie do zahraničia</td><td className="py-3 text-right">0 %</td><td className="py-3 text-right">{pct(KARIETA_CALC.bolt.dph)}</td></tr>
                    <tr className="border-t"><td className="py-3 text-[#63636E]">Licencia za aplikáciu</td><td className="py-3 text-right">{KARIETA_CALC.etaxi.licenciaTyzden}{NB}€ týždenne</td><td className="py-3 text-right">0 €</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#63636E]">
                Orientačný výpočet. Sumy sú po provízii a licencii, pred nákladmi na auto, daňami a odvodmi. Pri E-TAXI počítame s províziou {pct(KARIETA_CALC.etaxi.provizia)} a licenciou {KARIETA_CALC.etaxi.licenciaTyzden}{NB}€ týždenne. Províziu Boltu uvádza{" "}
                <a className="text-[#261A70] underline" href="https://bolt.eu/en/support/articles/4405304689810/" target="_blank" rel="noopener noreferrer">Bolt na svojom webe</a>.
              </p>
            </div>
          </div>
        </section>

        <section id="kalkulacka" className="bg-[#F8F8FA] py-16 sm:py-20">
          <div className="container">
            <SectionHead title="Vypočítaj si, koľko zarobíš v E-TAXI" text="Kalkulačka vychádza zo skutočných jázd nášho dispečingu. Výsledok je orientačný výpočet, nie garantovaný príjem." />
            <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-lg lg:grid lg:grid-cols-[1.1fr_1fr]">
              <div className="p-6 sm:p-10">
                <div className="mb-7 flex rounded-lg bg-[#F2F1F8] p-1 text-[#261A70]">
                  <button type="button" aria-pressed={mode === "own"} onClick={() => setMode("own")} className={`min-h-[44px] flex-1 rounded-md font-display font-semibold ${mode === "own" ? "bg-[#261A70] text-white" : ""}`}>Mám vlastné auto</button>
                  <button type="button" aria-pressed={mode === "tesla"} onClick={() => setMode("tesla")} className={`min-h-[44px] flex-1 rounded-md font-display font-semibold ${mode === "tesla" ? "bg-[#261A70] text-white" : ""}`}>Chcem firemnú Teslu</button>
                </div>
                {mode === "own" ? (
                  <>
                    <Slider label="Jázd za zmenu" value={jazdy} min={4} max={12} display={String(jazdy)} onChange={setJazdy} />
                    <Slider label="Priemerná dĺžka jazdy" value={dlzka} min={4} max={12} step={0.25} display={`${n(dlzka, 2).replace(/,?0+$/, "")}${NB}km`} onChange={setDlzka} />
                  </>
                ) : (
                  <Slider label="Hodín za zmenu" value={hodiny} min={6} max={12} display={`${hodiny}${NB}h`} onChange={setHodiny} />
                )}
                <Slider label="Zmien za mesiac" value={zmeny} min={8} max={22} display={String(zmeny)} onChange={setZmeny} />
                <p className="text-sm leading-relaxed text-[#63636E]">
                  {mode === "own"
                    ? `Priemerná jazda u nás má ${n(KARIETA_CALC.priemernaJazdaKm, 2)} km a pri cene ${kmPrice(KARIETA_CALC.etaxi.cenaKm)} za km stojí približne ${n(avgRidePrice, 2)}${NB}€. Orientačný výpočet pred nákladmi na auto, daňami a odvodmi.`
                    : `Počítame s odmenou ${KARIETA_CALC.tesla.hodOd} až ${KARIETA_CALC.tesla.hodDo}${NB}€ v hrubom za hodinu jazdenia. Orientačný výpočet, presnú odmenu dohodneme na stretnutí.`}
                </p>
              </div>
              <div className="flex flex-col bg-[#261A70] p-6 text-white sm:p-10">
                <p className="font-medium text-[#D5D2EE]">{mode === "own" ? "Orientačný výpočet: v E-TAXI ti zostane" : "Orientačný výpočet: tvoja odmena v hrubom"}</p>
                <p className="mt-1 font-display text-5xl font-bold text-[#FACC15]">
                  {mode === "own" ? eur(own.e) : `${n(teslaHours * KARIETA_CALC.tesla.hodOd)} až ${eur(teslaHours * KARIETA_CALC.tesla.hodDo)}`}
                </p>
                <p className="text-[#D5D2EE]">{mode === "own" ? "mesačne po provízii a licencii" : "mesačne podľa tržby"}</p>
                <dl className="mt-5 grid">
                  {mode === "own" ? (
                    <>
                      <Row k="Jazdy a kilometre" v={`${n(jazdy * zmeny)} jázd, ${n(ownKm)} km`} />
                      <Row k="Tržba od zákazníkov" v={eur(own.trzba)} />
                      <Row k="Na Bolte by zostalo" v={eur(own.b)} />
                      {ownDiff > 0 && <Row k="Rozdiel mesačne" v={`+ ${eur(ownDiff)}`} hi />}
                      {ownDiff > 0 && <Row k="Rozdiel za rok" v={`+ ${eur(ownDiff * 12)}`} hi />}
                    </>
                  ) : (
                    <>
                      <Row k="Hodín za mesiac" v={`${n(teslaHours)}${NB}h`} />
                      <Row k="Lízing a kúpa auta" v={`0${NB}€`} hi />
                      <Row k="Servis auta" v={`0${NB}€`} hi />
                      <Row k="Poistka auta" v={`0${NB}€`} hi />
                      <Row k="Tringelty" v="zostávajú tebe" hi />
                    </>
                  )}
                </dl>
                <a href="#prihlaska" className="mt-auto inline-flex min-h-[52px] items-center justify-center rounded-md bg-[#FACC15] px-6 font-display font-semibold text-[#261A70] hover:bg-[#FFDB4D]">
                  Chcem sa prihlásiť
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="container">
            <SectionHead title="V čom budeš jazdiť" text="Moderné, čisté a klimatizované autá, ktoré pravidelne kontrolujeme." />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <CarCard src="/kariera/tesla-model-3.webp" alt="Modrá Tesla Model 3 s logom E-TAXI Košice" name="Tesla Model 3" text="Elektrická, tichá a plynulá" />
              <CarCard src="/tesla_model_s_letisko_kosice.webp" alt="Tesla Model S pred letiskom Košice" name="Tesla Model S" text="Na transfery a firemné jazdy" />
              <CarCard src="/kariera/toyota-corolla.webp" alt="Toyota Corolla kombi" name="Toyota Corolla" text="Úsporná a spoľahlivá" />
              <CarCard src="/skoda_superb_combi_hotel.webp" alt="Škoda Superb Combi pred hotelom" name="Škoda Superb" text="Priestor na dlhé trasy" />
            </div>
          </div>
        </section>

        <section id="podmienky" className="bg-[#F8F8FA] py-16 sm:py-20">
          <div className="container">
            <SectionHead title="Vyber si, ako chceš jazdiť" />
            <div className="grid gap-6 md:grid-cols-2">
              <Way title="Vo firemnom aute" featured items={[
                "Dohoda o pracovnej činnosti s odmenou 1 100 až 1 700 € aj viac v hrubom, podľa skúseností a výkonu",
                `Alebo prenájom auta a odmena podľa tržby, ${KARIETA_CALC.tesla.hodOd} až ${KARIETA_CALC.tesla.hodDo} € v hrubom za hodinu jazdenia`,
                "Servis, poistku a lízing neriešiš",
                "Krátky a dlhý týždeň podľa rozpisu",
              ]} />
              <Way title="Vo vlastnom aute" items={[
                `Provízia ${pct(KARIETA_CALC.etaxi.provizia)} podľa tržby. Keď nemáš tržbu, províziu neplatíš`,
                `Licencia za aplikáciu 0 až ${KARIETA_CALC.etaxi.licenciaTyzden} € týždenne`,
                "Ideálne auto do 8 rokov, elektrické alebo hybridné je výhodou",
                "Potrebuješ koncesiu. Ak ju nemáš, pomôžeme ti ju vybaviť",
              ]} />
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="container grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl font-bold">Koho hľadáme</h2>
              <p className="mt-4 text-lg text-[#63636E]">Cestujúci si zapamätá auto, ale hlavne človeka za volantom. Preto berieme vodičov, na ktorých sa dá spoľahnúť.</p>
              <ul className="mt-5 grid gap-3">
                {[
                  "Vodičský preukaz skupiny B aspoň 3 roky",
                  "Čistý výpis z registra trestov",
                  "Skúsenosti s jazdou v meste a znalosť Košíc a okolia",
                  "Slušné vystupovanie a chuť komunikovať",
                  "Ochota jazdiť aj v noci a cez víkend, podľa rozpisu",
                  "Angličtina je výhodou pri hoteloch a letiskách",
                ].map((item) => (
                  <li key={item} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[#F48C25]" />{item}</li>
                ))}
              </ul>
            </div>
            <img src="/kariera/hero-mobile.webp" alt="Tesla E-TAXI pred Dómom svätej Alžbety v Košiciach" className="aspect-[4/5] w-full rounded-xl object-cover object-bottom shadow-lg" />
          </div>
        </section>

        <section className="bg-[#F8F8FA] py-16 sm:py-20">
          <div className="container">
            <SectionHead title="Od prihlášky k prvej zmene" />
            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Prihlásiš sa", "Vyplníš formulár na tejto stránke. Má tri krátke kroky."],
                ["Ozveme sa ti", "Prejdeme tvoje skúsenosti a dohodneme si stretnutie."],
                ["Stretneme sa", "Ukážeme ti firmu a autá a dohodneme zmeny aj odmenu."],
                ["Sadneš za volant", "Podpíšeme zmluvu a dispečing ti pošle prvé jazdy."],
              ].map(([title, text], i) => (
                <li key={title} className="border-t-[3px] border-[#FACC15] pt-4">
                  <span className="font-display text-3xl font-bold text-[#261A70]">{i + 1}</span>
                  <h3 className="mt-1 font-display text-xl font-bold">{title}</h3>
                  <p className="mt-1 text-[#63636E]">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="otazky" className="py-16 sm:py-20">
          <div className="container max-w-3xl">
            <SectionHead title="Na čo sa vodiči pýtajú" />
            <div className="grid gap-3">
              <Faq open q="Potrebujem vlastné auto?" a={`Nie. Môžeš jazdiť vo firemnom aute vrátane Tesly Model 3. Ak vlastné auto máš a chceš jazdiť v ňom, ponúkame spoluprácu s províziou ${pct(KARIETA_CALC.etaxi.provizia)}.`} />
              <Faq q="Koľko naozaj zarobím?" a="Vo firemnom aute 1 100 až 1 700 € aj viac v hrubom podľa skúseností a výkonu. S vlastným autom záleží na počte jázd, orientačný výpočet ti ukáže kalkulačka vyššie." />
              <Faq q="Ako vyzerajú zmeny?" a="Jazdíme 24/7 v systéme krátky a dlhý týždeň. Rozpis poznáš vopred a každý druhý víkend máš voľno. Súčasťou sú aj nočné a víkendové zmeny." />
              <Faq q="Musím mať koncesiu na taxislužbu?" a="Na spoluprácu s vlastným autom áno. Ak ju ešte nemáš, pomôžeme ti ju vybaviť. Pri firemnom aute sa dá dohodnúť aj dohoda o pracovnej činnosti." />
              <Faq q="Ostávajú mi tringelty?" a="Áno, celé. Okrem nich môžeš dostať prémiu za výkon a hodnotenia od zákazníkov." />
            </div>
          </div>
        </section>

        <section id="prihlaska" className="bg-[#261A70] py-16 text-white sm:py-20">
          <div className="container grid items-start gap-10 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-4xl font-bold">Chceš jazdiť s nami? Ozvi sa nám</h2>
              <p className="mt-4 text-lg text-[#D5D2EE]">Nechaj nám kontakt, zavoláme ti a dohodneme si stretnutie v Košiciach.</p>
              <img src="/kariera/tesla-letisko.webp" alt="Tesla Model 3 pred letiskovým terminálom" className="mt-6 aspect-[3/2] w-full rounded-xl object-cover" />
              <div className="mt-6 space-y-1 text-sm text-[#D5D2EE]">
                <p className="font-semibold text-white">{LEGAL_NAME}, IČO {COMPANY_ICO}</p>
                <p>Kancelária: {officeLine}</p>
                <p>Fakturačná adresa: {billingLine}</p>
                <p>
                  Dispečing:{" "}
                  <a className="text-white underline" href="tel:+421911606206">+421 911 606 206</a>
                </p>
                <p>
                  Prihlášky:{" "}
                  <a className="text-white underline" href="mailto:etaxikosice@gmail.com">etaxikosice@gmail.com</a>
                </p>
              </div>
            </div>
            <KarieraForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function SectionHead({ title, text, light }: { title: string; text?: string; light?: boolean }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">{title}</h2>
      {text && <p className={`mt-3 text-lg ${light ? "text-[#D5D2EE]" : "text-[#63636E]"}`}>{text}</p>}
    </div>
  );
}

function Benefit({ icon: Icon, title, text }: { icon: typeof Car; title: string; text: string }) {
  return (
    <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 transition-shadow hover:shadow-lg">
      <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-[#F2F1F8] text-[#261A70]">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <p className="mt-2 text-[#63636E]">{text}</p>
    </div>
  );
}

function Quote({ text, author }: { text: string; author: string }) {
  return (
    <blockquote className="rounded-lg border border-[#E4E4E7] bg-white p-6">
      <p>„{text}“</p>
      <footer className="mt-3 text-sm text-[#63636E]"><b className="text-[#22222A]">{author}</b>, recenzia na Google</footer>
    </blockquote>
  );
}

function Bar({ label, value, width, accent }: { label: string; value: number; width: number; accent?: boolean }) {
  return (
    <div className="mb-5 grid gap-2">
      <div className="flex items-baseline justify-between gap-3 font-semibold">
        <span className={accent ? "" : "text-[#63636E]"}>{label}</span>
        <b className={`font-display text-2xl tabular-nums ${accent ? "text-[#261A70]" : "text-[#63636E]"}`}>{eur(value)}</b>
      </div>
      <div className="h-6 overflow-hidden rounded-md bg-[#EEEEF2]">
        <i className={`block h-full rounded-md ${accent ? "bg-[#FACC15]" : "bg-[#A6A6B4]"}`} style={{ width: `${Math.max(0, width)}%` }} />
      </div>
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, display, onChange }: { label: string; value: number; min: number; max: number; step?: number; display: string; onChange: (v: number) => void }) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-7">
      <label className="flex items-baseline justify-between gap-3 font-medium">
        {label}
        <output className="font-display text-xl font-bold tabular-nums text-[#261A70]">{display}</output>
      </label>
      <input className={styles.range} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ "--p": `${p}%` } as CSSProperties} />
    </div>
  );
}

function Row({ k, v, hi }: { k: string; v: string; hi?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-t border-white/15 py-3">
      <dt className="text-[#D5D2EE]">{k}</dt>
      <dd className={`text-right font-semibold tabular-nums ${hi ? "text-[#FACC15]" : ""}`}>{v}</dd>
    </div>
  );
}

function CarCard({ src, alt, name, text }: { src: string; alt: string; name: string; text: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
      <img src={src} alt={alt} className="aspect-[4/3] w-full object-cover" />
      <div className="p-4">
        <h3 className="font-display text-lg font-bold">{name}</h3>
        <p className="text-sm text-[#63636E]">{text}</p>
      </div>
    </div>
  );
}

function Way({ title, items, featured }: { title: string; items: string[]; featured?: boolean }) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
      <h3 className={`px-6 py-4 font-display text-xl font-bold ${featured ? "bg-[#261A70] text-white" : "bg-[#F2F1F8] text-[#261A70]"}`}>{title}</h3>
      <ul className="grid gap-3 p-6">
        {items.map((item) => (
          <li key={item} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[#F48C25]" />{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Faq({ q, a, open }: { q: string; a: string; open?: boolean }) {
  return (
    <details className="rounded-lg border border-[#E4E4E7] bg-white" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display font-semibold">
        {q}
        <ChevronDown className="h-5 w-5 text-[#261A70]" />
      </summary>
      <p className="px-5 pb-5 text-[#63636E]">{a}</p>
    </details>
  );
}
