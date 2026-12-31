"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  CAR2_GROUPS,
  DEFAULTS,
  LISTINGS,
  calc,
  car1Comparables,
  carsFrom,
  distribute,
  eur,
  fmt,
  highest,
  kmf,
  laterValue,
  listing,
  listingNet,
  minus,
  nearestCar2Group,
  num,
  paybackLabel,
  pct,
  type Op,
  type Vals,
} from "@/lib/teslaTaxiCalc";

type Row = { label: ReactNode; cells: ReactNode[]; strong?: boolean };

function T({ heads, rows, first = "" }: { heads: string[]; rows: Row[]; first?: string }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-border bg-white">
      <table className="w-full min-w-[32rem] border-collapse text-sm sm:text-[15px]">
        <thead>
          <tr>
            <th className="w-[44%] bg-primary px-2 py-2.5 text-left font-display font-semibold text-primary-foreground sm:px-3">
              {first}
            </th>
            {heads.map((h, i) => (
              <th key={i} className="bg-primary px-2 py-2.5 text-right font-display font-semibold text-primary-foreground sm:px-3">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={r.strong ? "bg-[#eeedf7] font-semibold text-primary" : "bg-white"}>
              <td className="border-b border-border px-2 py-2.5 text-left align-middle sm:px-3">{r.label}</td>
              {r.cells.map((c, j) => (
                <td key={j} className="border-b border-border px-2 py-2.5 text-right align-middle tabular-nums sm:px-3">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="mt-2.5 rounded-lg border border-border bg-white px-4 py-3.5">
      <summary className="cursor-pointer font-display text-[17px] font-semibold text-primary">{title}</summary>
      <div className="mt-4 flex flex-col gap-3.5">{children}</div>
    </details>
  );
}

function Field({
  k,
  label,
  v,
  setV,
}: {
  k: string;
  label: string;
  v: Vals;
  setV: (fn: (prev: Vals) => Vals) => void;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-foreground">
      <span>{label}</span>
      <input
        type="text"
        inputMode="decimal"
        value={v[k]}
        onChange={(e) => {
          const value = e.target.value;
          setV((prev) => ({ ...prev, [k]: value }));
        }}
        className="min-h-11 w-full rounded-md border border-[#c9c8d6] bg-white px-3 py-2 text-base text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
      />
    </label>
  );
}

export function TeslaTaxiCalc() {
  const [v, setV] = useState<Vals>(DEFAULTS);
  const [selected, setSelected] = useState<number>(1);

  const n = (k: string) => num(v[k]);
  const utils = [n("u1") / 100, n("u2") / 100, n("u3") / 100];
  const cars = carsFrom(v);
  const heads = cars.map((c) => c.name);

  const featured = cars.map((c) => calc(c, 0.8, v));
  const fd = featured.map((o) => distribute(o, o.car.sale));
  const u = utils[selected];
  const chosen = cars.map((c) => calc(c, u, v));
  const cd = chosen.map((o) => distribute(o, o.resale));

  const saleTable = (list: Op[], own: boolean) => {
    const ds = list.map((o) => distribute(o, own ? o.car.sale : o.resale));
    const rows: Row[] = [
      { label: "Za koľko auto kúpime", cells: list.map((o) => eur(o.car.price)) },
      { label: "Koľko km bude mať auto po roku", cells: list.map((o) => kmf(o.endKm)) },
      { label: "Príjem od vodičov za rok", cells: list.map((o) => eur(o.rev)) },
      { label: "Elektrina", cells: list.map((o) => minus(o.el)) },
      { label: "Servis", cells: list.map((o) => minus(o.serv)) },
      { label: "PZP", cells: list.map((o) => minus(o.pzp)) },
      { label: "Havarijné poistenie (HP)", cells: list.map((o) => minus(o.hp)) },
      { label: "Pneumatiky", cells: list.map((o) => minus(o.tyres)) },
    ];
    if (n("other") !== 0) rows.push({ label: "Iné náklady", cells: list.map((o) => minus(o.other)) });
    rows.push(
      { label: "Zisk z jazdenia za rok", cells: list.map((o) => eur(o.profit)), strong: true },
      { label: "Za koľko auto po roku predáme (bez DPH)", cells: list.map((o) => eur(own ? o.car.sale : o.resale)), strong: true },
      { label: "Spolu: zisk z jazdenia + peniaze z predaja", cells: ds.map((d) => eur(d.total)), strong: true },
      { label: "Investorovi sa vráti za kúpu auta", cells: ds.map((d) => eur(d.returned)) },
      { label: "Zvyšok na rozdelenie 50/50", cells: ds.map((d) => eur(d.remainder)) },
      { label: "Investor zarobí", cells: ds.map((d) => eur(d.investor)), strong: true },
      { label: "Prevádzkovateľ zarobí", cells: ds.map((d) => eur(d.operator)), strong: true },
      { label: "Zisk investora v % z jeho vkladu", cells: ds.map((d) => pct(d.yield)), strong: true },
    );
    return <T heads={heads} rows={rows} />;
  };

  const listingTable = (ids: number[]) => (
    <T
      first="Tesla Model Y na Slovensku"
      heads={["Cena v inzeráte", "Cena vo výpočte"]}
      rows={ids.map((id) => {
        const l = listing(id);
        return {
          label: (
            <span>
              <a href={l.href} target="_blank" rel="noreferrer" className="text-primary underline hover:text-[#b85d0b]">
                {l.name + " · " + (l.id === 109 ? "cca " : "") + kmf(l.km)}
              </a>
              <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{l.vat}</span>
            </span>
          ),
          cells: [eur(l.gross), eur(listingNet(l))],
        };
      })}
    />
  );

  const maxPay = Math.max(5, ...chosen.map((o) => (Number.isFinite(o.payback) ? Math.ceil(o.payback) : 5)));
  const yearCount = Math.min(30, maxPay);
  const years = Array.from({ length: yearCount }, (_, i) => i + 1);

  const anyLoss = fd.some((d) => d.net < 0);
  const difference = Math.abs(fd[0].investor - fd[1].investor);

  let verdict: string;
  if (difference < 1 && Math.abs(fd[0].operator - fd[1].operator) < 1) {
    verdict =
      "Pri predaji po roku a vyťažení 80 % zarobí investor pri oboch autách " +
      eur(fd[0].investor) +
      " a prevádzkovateľ " +
      eur(fd[0].operator) +
      ".";
  } else {
    verdict =
      "Pri predaji po roku a vyťažení 80 % zarobí investor " +
      eur(fd[0].investor) +
      " pri vozidle 1 a " +
      eur(fd[1].investor) +
      " pri vozidle 2.";
  }

  const advIndex = fd[0].yield >= fd[1].yield ? 0 : 1;
  const otherIndex = 1 - advIndex;
  const car2Group = nearestCar2Group(chosen[1].endKm);
  const car2Highest = highest(car2Group.ids);

  const summary = useMemo(
    () => ({
      title:
        Math.abs(fd[0].yield - fd[1].yield) < 0.00001
          ? "Obe vozidlá majú rovnaký výnos pre investora"
          : "Podľa výnosu sa viac oplatí vozidlo " + (advIndex + 1),
    }),
    [fd, advIndex],
  );

  return (
    <div className="min-h-screen bg-[#f7f7fa] text-foreground">
      <main className="mx-auto flex max-w-[1040px] flex-col gap-4 px-2.5 pb-12 pt-0 sm:gap-6 sm:px-5">
        <header className="rounded-b-xl bg-primary px-4 pb-6 pt-5 text-white sm:px-8 sm:pb-8 sm:pt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-4">
            <div className="font-display text-[22px] font-bold tracking-tight">
              <span>E-</span>
              <b className="text-accent">TAXI</b>
              <span> Košice</span>
            </div>
            <span className="text-sm text-white/90">Kalkulácia vozidla</span>
          </div>
          <h1 className="font-display text-[29px] font-bold leading-tight text-white sm:text-[40px]">
            Tesla Model Y ako taxík – biznis kalkulácia
          </h1>
        </header>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary sm:text-[25px]">Vstupné predpoklady</h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-6 text-[15px] leading-relaxed">
            <li>
              <b>Uvažované vozidlá:</b> Vozidlo 1 – Tesla Model Y SR+/RWD (LFP), jazdené, 70 000 km, 27 000 € bez DPH;
              Vozidlo 2 – Tesla Model Y SR+/RWD (LFP), nové, 34 000 € bez DPH.
            </li>
            <li>
              <b>Prevádzka:</b> taxi 24/7, 2 zmeny × 12 h, poplatok 60 € za zmenu (tržba firmy bez DPH, vrátane
              elektriny), 300 km za zmenu, vyťaženie 100/80/50 %.
            </li>
            <li>
              <b>Náklady:</b> elektrina 6 €/100 km, servis 1 000 €/150 000 km, PZP 550 € (odhad), havarijné poistenie
              4 000 €/rok, pneumatiky 600 €/rok. Zisk je pred zdanením.
            </li>
            <li>
              <b>Variant A:</b> auto prevádzkujeme 1 rok a potom ho predáme. Investor dostane späť kúpnu cenu, zvyšok
              (zisk z prevádzky + predaj − kúpa) sa delí 50/50 medzi investora a prevádzkovateľa.
            </li>
            <li>
              <b>Variant B:</b> auto si necháme. 50 % zisku ide na splátku vkladu investora, zvyšných 50 % sa delí
              rovnako medzi investora a prevádzkovateľa (po 25 %). Zobrazená je návratnosť a zostatková hodnota auta po
              rokoch.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-[#f8d8b8] border-l-[5px] border-l-accent bg-[#fff7ee] p-4 sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary">{summary.title}</h2>
          <p className="mt-2 text-base leading-relaxed">{verdict}</p>
          <p className="mt-2 text-base leading-relaxed">
            {"Investor vloží " +
              eur(cars[0].price) +
              " do jazdeného auta alebo " +
              eur(cars[1].price) +
              " do nového. Jeho zisk je " +
              pct(fd[0].yield) +
              " alebo " +
              pct(fd[1].yield) +
              " z vkladu."}
            {fd[advIndex].yield > fd[otherIndex].yield && cars[advIndex].price < cars[otherIndex].price
              ? " Lacnejšie auto vyžaduje nižší vklad."
              : ""}
            {" Nové auto má naopak dlhšiu zostávajúcu záruku."}
          </p>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border border-t-4 border-t-accent bg-white p-4 shadow-md sm:p-6">
          <h2 className="border-b-2 border-[#202124] pb-2 font-display text-[21px] font-bold text-primary sm:text-[25px]">
            Predaj po 1 roku pri 80 %
          </h2>
          <p className="text-base leading-relaxed">
            Po predaji dostane investor späť peniaze za kúpu auta. Čo zostane, si investor a prevádzkovateľ rozdelia na
            polovicu.
          </p>
          <div className="grid gap-5 rounded-lg border border-[#f8d8b8] bg-[#fff7ee] p-3.5 sm:grid-cols-2">
            <Field k="sale1" label="Vozidlo 1: za koľko ho po roku predáme, bez DPH (€)" v={v} setV={setV} />
            <Field k="sale2" label="Vozidlo 2: za koľko ho po roku predáme, bez DPH (€)" v={v} setV={setV} />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {"Cena predaja je suma, ktorú zaplatí kupujúci za ojazdené auto po roku. Vozidlo 1 bude mať " +
              kmf(featured[0].endKm) +
              ", vozidlo 2 bude mať " +
              kmf(featured[1].endKm) +
              ". Tieto dve predajné ceny sú zadané ručne."}
          </p>
          {saleTable(featured, true)}
          {anyLoss ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pri strate investor nedostane späť celý vklad a na rozdelenie nezostane nič. Strata je započítaná
              investorovi.
            </p>
          ) : null}
          <p className="text-sm leading-relaxed text-muted-foreground">
            Všetky sumy sú pred daňou z príjmov. Zisk investora je iba jeho polovica zvyšku; vrátené peniaze za kúpu auta
            sa do zisku nepočítajú.
          </p>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary sm:text-[25px]">Zmeniť vstupné údaje</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Zmena sa hneď prejaví vo všetkých tabuľkách. Príjem od vodiča a sumy vozidiel rátame bez DPH.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {cars.map((c) => (
              <div key={c.id} className="flex flex-col gap-2.5">
                <h3 className="font-display text-[17px] font-bold text-primary">{c.name}</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Field k={"p" + c.id} label="Kúpna cena bez DPH (€)" v={v} setV={setV} />
                  <Field k={"km" + c.id} label="Najazdené km pri kúpe" v={v} setV={setV} />
                </div>
              </div>
            ))}
          </div>
          <h3 className="font-display text-[17px] font-bold text-primary">Spoločné pre obe vozidlá</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field k="fee" label="Poplatok za 12 h zmenu (€)" v={v} setV={setV} />
            <Field k="kmShift" label="Km za jednu zmenu" v={v} setV={setV} />
            <Field k="elec" label="Elektrina na 100 km (€)" v={v} setV={setV} />
            <Field k="servCost" label="Servis – cena (€)" v={v} setV={setV} />
            <Field k="servKm" label="Servis – na koľko km" v={v} setV={setV} />
            <Field k="hp" label="Havarijné poistenie / rok (€)" v={v} setV={setV} />
            <Field k="pzp" label="PZP / rok – odhad (€)" v={v} setV={setV} />
            <Field k="tyres" label="Pneumatiky / rok (€)" v={v} setV={setV} />
            <Field k="other" label="Iné náklady / rok (€)" v={v} setV={setV} />
          </div>
          <Fold title="Ďalšie nastavenia">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Field k="shiftsDay" label="Počet zmien za deň" v={v} setV={setV} />
              <Field k="days" label="Počet dní v roku" v={v} setV={setV} />
              <Field k="u1" label="Scenár 1 – vyťaženie (%)" v={v} setV={setV} />
              <Field k="u2" label="Scenár 2 – vyťaženie (%)" v={v} setV={setV} />
              <Field k="u3" label="Scenár 3 – vyťaženie (%)" v={v} setV={setV} />
              <Field k="repay" label="Ak si auto necháme: % zisku na splátku" v={v} setV={setV} />
            </div>
            <div>
              <button
                type="button"
                onClick={() => setV(() => DEFAULTS)}
                className="rounded-md border border-primary bg-white px-4 py-2.5 font-display text-sm font-semibold text-primary hover:bg-[#f0eff8]"
              >
                Obnoviť pôvodné hodnoty
              </button>
            </div>
          </Fold>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary sm:text-[25px]">Porovnanie pri inom vyťažení</h2>
          <p className="text-base leading-relaxed">
            {"Vyberte, koľko z možných zmien auto odjazdí. Pri 100 % je to " +
              fmt(n("shiftsDay") * n("days")) +
              " zmien za rok. Výber mení oba varianty nižšie."}
          </p>
          <div className="flex flex-wrap gap-2">
            {utils.map((x, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                className={
                  selected === i
                    ? "rounded-md border border-primary bg-primary px-5 py-2.5 font-display text-base font-semibold text-white"
                    : "rounded-md border border-primary bg-white px-5 py-2.5 font-display text-base font-semibold text-primary hover:bg-[#f0eff8]"
                }
              >
                {"Vyťaženie " + pct(x)}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary sm:text-[25px]">
            {"Variant A: po roku auto predáme – vyťaženie " + pct(u)}
          </h2>
          <p className="text-base leading-relaxed">
            {"Za koľko auto po roku predáme (bez DPH) je tu odhad iba podľa slovenských inzerátov pre " +
              kmf(chosen[0].endKm) +
              " pri vozidle 1 a " +
              kmf(chosen[1].endKm) +
              " pri vozidle 2. Preto sa môže líšiť od ručne zadanej ceny v prvej tabuľke."}
          </p>
          {saleTable(chosen, false)}
          <T
            heads={heads}
            rows={[
              { label: "Celkový zisk po predaji", cells: cd.map((d) => eur(d.net)), strong: true },
              {
                label: "Celkový zisk v % z kúpnej ceny",
                cells: cd.map((d, i) => pct(cars[i].price > 0 ? d.net / cars[i].price : 0)),
              },
            ]}
          />
          {cd.some((d) => d.net < 0) ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pri strate investor nedostane späť celý vklad a na rozdelenie nezostane nič. Strata je započítaná
              investorovi.
            </p>
          ) : null}

          <h3 className="mt-2 font-display text-[19px] font-bold text-primary">
            Podľa ktorých slovenských inzerátov je určená predajná cena
          </h3>
          <p className="text-base leading-relaxed">
            Použité sú iba autá nachádzajúce sa na Slovensku (Autobazar.eu, Bazoš.sk, Autovia.sk, 31. 12. 2026). Ak
            inzerát uvádza možnosť odpočtu DPH, jeho cena je vydelená číslom 1,23. Súkromné inzeráty a inzeráty, ktoré
            odpočet DPH neuvádzajú, sú započítané v plnej uvedenej cene.
          </p>
          <p className="text-base leading-relaxed">
            <b>{"Vozidlo 1: " + eur(chosen[0].resale) + ". "}</b>
            {"Typickú cenu určuje vyrovnávacia krivka zo 16 nepoškodených Model Y ponúkaných na Slovensku s nájazdom 150 000 až 295 000 km. Najbližšie k " +
              kmf(chosen[0].endKm) +
              " sú tieto tri autá:"}
          </p>
          {listingTable(car1Comparables(chosen[0].endKm))}
          <p className="text-base leading-relaxed">
            <b>{"Vozidlo 2: " + eur(chosen[1].resale) + ". "}</b>
            {CAR2_GROUPS.some((g) => Math.abs(g.km - chosen[1].endKm) < 1)
              ? "Najvyššia cena medzi slovenskými inzerátmi porovnateľných áut, pretože ročné auto s takýmto nájazdom sa v inzerátoch pravdepodobne nenájde. Porovnané boli "
              : "Hodnota je odvodená z najvyšších cien vozidla 2 pri základných scenároch. Najbližšia skupina: "}
            {car2Group.range + ". Najdrahší inzerát v tejto skupine: "}
            <a href={car2Highest.href} target="_blank" rel="noreferrer" className="text-primary underline hover:text-[#b85d0b]">
              {car2Highest.name + " · " + kmf(car2Highest.km) + " · " + eur(listingNet(car2Highest))}
            </a>
            .
          </p>
          {listingTable(car2Group.ids)}
          <p className="text-sm leading-relaxed text-muted-foreground">
            Pri vyššom nájazde sa na Slovensku nenašlo dosť verzií Standard / RWD (najvyšší nájazd nájdeného RWD bol 158
            000 km), preto sú doplnené Long Range a AWD. Tie môžu byť drahšie ako základné RWD. Pri vozidle 2 a vyťažení
            50 % sú porovnané iba RWD, pretože ich je dosť. Poškodené autá a duplicitné inzeráty sú vynechané.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {"Pri 219 000 km sa nenašiel žiadny inzerát medzi 185 000 a 236 000 km, preto sa pre vozidlo 2 porovnávajú tieto dve susedné autá. "}
            {"Dve AWD z roku 2024 so 163 000 km za "}
            <a href={listing(24).href} target="_blank" rel="noreferrer" className="text-primary underline hover:text-[#b85d0b]">
              34 000 €
            </a>
            {" a "}
            <a href={listing(130).href} target="_blank" rel="noreferrer" className="text-primary underline hover:text-[#b85d0b]">
              33 000 €
            </a>
            {" sú pod rozsahom 170 000 až 190 000 km použitým pre 175 200 km; do trendu vozidla 1 sú započítané."}
          </p>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary sm:text-[25px]">
            {"Variant B: auto si necháme – vyťaženie " + pct(u)}
          </h2>
          <p className="text-base leading-relaxed">
            {pct(Math.min(1, Math.max(0, n("repay") / 100))) +
              " zo zisku z jazdenia sa vracia investorovi ako splátka vkladu. Zvyšok si investor a prevádzkovateľ delia na polovicu."}
          </p>
          <T
            heads={heads}
            rows={[
              { label: "Zisk z jazdenia za rok", cells: chosen.map((o) => eur(o.profit)), strong: true },
              { label: "Zisk z jazdenia za mesiac", cells: chosen.map((o) => eur(o.profit / 12)) },
              { label: "Na splátku vkladu za rok", cells: chosen.map((o) => eur(o.repay)) },
              { label: "Investor zarobí za rok (navyše k splátke)", cells: chosen.map((o) => eur(o.split)) },
              { label: "Prevádzkovateľ zarobí za rok", cells: chosen.map((o) => eur(o.split)) },
              { label: "Kedy sa investorovi vráti celý vklad", cells: chosen.map((o) => paybackLabel(o.payback)), strong: true },
            ]}
          />
          {chosen.some((o) => o.profit < 0) ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pri strate sa nič nerozdeľuje; strata je uvedená v riadku zisku z jazdenia.
            </p>
          ) : null}
          <p className="text-sm leading-relaxed text-muted-foreground">
            Rozdelenie platí počas splácania. Čo sa bude diať po splatení vkladu, nebolo zadané.
          </p>
        </section>

        <section className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="font-display text-[21px] font-bold text-primary sm:text-[25px]">
            {"Koľko bude auto stáť po ďalších rokoch – vyťaženie " + pct(u)}
          </h2>
          <p className="text-base leading-relaxed">
            Variant B počíta s oboma autami ako SR / SR+ RWD s batériou LFP. Batéria LFP vydrží podľa Petra niekoľkonásobne
            viac. Podľa jeho skúseností môžu mať verzie Long Range chybné články LG so životnosťou približne 350 000 km,
            preto si RWD / SR+ s LFP pri vysokom nájazde drží hodnotu lepšie.
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field k="decline" label="Pokles hodnoty SR+ LFP (% na 100 000 km)" v={v} setV={setV} />
            <Field k="minValue" label="Minimálna hodnota auta (€)" v={v} setV={setV} />
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {"Odhad ceny na konci daného roka (bez DPH) a najazdené km. Prvý rok je rovnaký ako vo variante A. Od druhého roka hodnota oboch áut klesá o " +
              pct(Math.min(1, Math.max(0, n("decline") / 100))) +
              " na každých 100 000 km, ale neklesne pod minimálnu hodnotu " +
              eur(Math.max(0, n("minValue"))) +
              ". Predvolených 13 % je predpoklad, nie výsledok merania. Pôvodných 20,7 % vychádzalo najmä z áut Long Range a AWD. Na Slovensku sa nenašlo žiadne RWD nad približne 158 000 km a zo slovenských inzerátov RWD nevyšiel jednoznačný pomalší pokles, pretože výsledok veľmi závisel od výberu áut a odpočtu DPH."}
          </p>
          <T
            heads={heads}
            rows={years.map((y) => ({
              label: "Po " + y + ". roku",
              cells: chosen.map((o) => {
                const km = o.car.startKm + y * o.km;
                return (
                  <span key={o.car.id}>
                    {eur(laterValue(o, y, v))}
                    <span className="mt-0.5 block text-[13px] font-normal text-muted-foreground">{kmf(km)}</span>
                  </span>
                );
              }),
            }))}
          />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Podľa Petrovho pozorovania trhu sa aj 12 až 13 rokov staré Tesly s nájazdom 300 000 až 600 000 km predávajú za
            15 000 až 20 000 €. Pri vysokom nájazde sa preto pokles hodnoty spomaľuje a v tomto výpočte sa zastaví na
            nastavenej minimálnej hodnote. Pri vysokom vyťažení auto rýchlo prekročí 160 000 km, čo je limit záruky na
            batériu základného Model Y RWD.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-white p-4 shadow-sm sm:p-6">
          <h2 className="mb-3 font-display text-[21px] font-bold text-primary sm:text-[25px]">Podrobnosti a vysvetlenia</h2>

          <Fold title="Prehľad všetkých vyťažení">
            <T
              heads={["Zisk z jazdenia / rok", "Predaj podľa inzerátov", "Variant A: zisk spolu", "Variant B: návrat vkladu"]}
              first="Vozidlo a vyťaženie"
              rows={utils.flatMap((x) =>
                cars.map((c) => {
                  const o = calc(c, x, v);
                  return {
                    label: "Vozidlo " + c.id + " · " + pct(x),
                    cells: [eur(o.profit), eur(o.resale), eur(o.profit + o.resale - c.price), paybackLabel(o.payback)],
                  };
                }),
              )}
            />
          </Fold>

          <Fold title="Ako sa počítalo a čo vo výpočte chýba">
            <ul className="flex list-disc flex-col gap-2 pl-6 text-base leading-relaxed">
              <li>Poplatok od vodiča (predvolene 60 € za 12-hodinovú zmenu) je príjem firmy bez DPH. Elektrinu platí firma.</li>
              <li>Servis sa počíta pomerne podľa najazdených km. Havarijné poistenie 4 000 € a pneumatiky 600 € ročne sú zadané pre obe autá.</li>
              <li>
                PZP 550 € je odhad: stred rozsahu od 300 € do viac ako 800 € ročne za individuálne PZP pre taxislužbu podľa{" "}
                <a
                  href="https://eaq.sk/pzp-pri-preprave-osob-za-odplatu/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline hover:text-[#b85d0b]"
                >
                  eaq.sk
                </a>
                . Nie je to ponuka poisťovne pre konkrétnu Teslu.
              </li>
              <li>
                Odhad predaja vychádza z nájazdu a iba zo slovenských inzerátov. Zmena kúpnej ceny mení zisk a návratnosť,
                ale nemení trhovú cenu pri predaji.
              </li>
              <li>
                Vozidlo 1: vyrovnávacia krivka (regresia logaritmu ceny) zo 16 unikátnych nepoškodených Model Y s nájazdom
                150 000 až 295 000 km. Táto krivka (približne −20,7 % na 100 000 km) sa používa pre predaj vozidla 1 po
                prvom roku. Od druhého roka sa vo variante B pre obe autá používa nastaviteľný pokles SR+ LFP (predvolený
                predpoklad 13 % na 100 000 km) a minimálna hodnota auta (predvolene 15 000 €).
              </li>
              <li>
                Vozidlo 2: najvyššia cena v skupine slovenských inzerátov s porovnateľným nájazdom. Pri 50 % sú to RWD s 90
                000 až 130 000 km, pri 80 % autá so 170 000 až 190 000 km a pri 100 % najbližšie autá so 185 000 a 236 000
                km. Pri vlastnom vyťažení sa hodnota medzi týmito bodmi dopočíta.
              </li>
              <li>
                Inzeráty uvádzajú ponukové ceny. Iba ceny s možným odpočtom DPH sú vydelené číslom 1,23. Ceny súkromných
                predajcov a inzerátov bez uvedeného odpočtu DPH zostali nezmenené. Skutočná predajná cena môže byť nižšia.
              </li>
              <li>Návratnosť vo variante B závisí od zisku z jazdenia a splátok, nie od odhadovanej predajnej ceny.</li>
              <li>
                Záruka na batériu základného Model Y RWD je 8 rokov alebo 160 000 km; 192 000 km platí pre Long Range a
                Performance. Zdroj:{" "}
                <a
                  href="https://servicemode.ee/en/tesla-battery-warranty/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline hover:text-[#b85d0b]"
                >
                  ServiceMode
                </a>
                . Vozidlo 1 už má pri kúpe časť kilometrov najazdenú.
              </li>
              <li>
                Vo výpočte chýbajú umývanie, taxameter a výbava, STK, diaľničné poplatky, prestoje, financovanie a daň z
                príjmov. V ďalších rokoch môže byť servis a riziko batérie drahšie.
              </li>
            </ul>
          </Fold>

          <Fold title="Všetky použité slovenské inzeráty">{listingTable(LISTINGS.map((l) => l.id))}</Fold>
        </section>
      </main>
    </div>
  );
}
