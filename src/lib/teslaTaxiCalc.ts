export type Vals = Record<string, string>;

export const DEFAULTS: Vals = {
  fee: "60",
  kmShift: "300",
  shiftsDay: "2",
  days: "365",
  elec: "6",
  servCost: "1000",
  servKm: "150000",
  other: "0",
  pzp: "550",
  hp: "4000",
  tyres: "600",
  u1: "100",
  u2: "80",
  u3: "50",
  p1: "27000",
  km1: "70000",
  p2: "34000",
  km2: "0",
  sale1: "23000",
  sale2: "30000",
  decline: "13",
  minValue: "15000",
  repay: "50",
};

export type Listing = {
  id: number;
  name: string;
  km: number;
  gross: number;
  deduct: boolean;
  vat: string;
  trend: boolean;
  href: string;
};

export const LISTINGS: Listing[] = [
  {
    id: 141,
    name: "RWD 2023",
    km: 94000,
    gross: 30250,
    deduct: false,
    vat: "Bez možnosti odpočtu DPH – bez zmeny",
    trend: false,
    href: "https://auto.bazos.sk/inzerat/198673712/tesla-model-yrwd2023lfp-akkuai-groktazneamd-ryzen.php",
  },
  {
    id: 10,
    name: "RWD 2023",
    km: 94156,
    gross: 29750,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: false,
    href: "https://www.autobazar.eu/detail/tesla-model-y-50kwh-220kw/Aezg8kBnCn3/",
  },
  {
    id: 109,
    name: "RWD 2023",
    km: 95000,
    gross: 29500,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: false,
    href: "https://auto.bazos.sk/inzerat/198894369/tesla-model-y-sr-lfp-2023.php",
  },
  {
    id: 2,
    name: "RWD 2023",
    km: 96386,
    gross: 30990,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: false,
    href: "https://www.autobazar.eu/detail/tesla-model-y-standart-range-rwd-60kwh-amd-ryzen-soh-938-percent/Am7iWC0-Sf0/",
  },
  {
    id: 19,
    name: "RWD 2023",
    km: 98000,
    gross: 32500,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: false,
    href: "https://www.autobazar.eu/detail/tesla-model-y-rwd-2023-sk-povod-nehavarovana-zaruka-na-bateriu/AesAE_rWdGp/",
  },
  {
    id: 11,
    name: "RWD 2023",
    km: 113948,
    gross: 29990,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: false,
    href: "https://www.autobazar.eu/detail/tesla-model-y-standard-range-rwd-60kwh-220kw300ps/Am3ecEzkrTD/",
  },
  {
    id: 73,
    name: "RWD 2023",
    km: 117932,
    gross: 27750,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: false,
    href: "https://auto.bazos.sk/inzerat/198922549/tesla-model-y-60kwh-rwd-220kw-ryzen.php",
  },
  {
    id: 6,
    name: "RWD 2023",
    km: 129527,
    gross: 28270,
    deduct: true,
    vat: "S odpočtom DPH ÷ 1,23",
    trend: false,
    href: "https://www.autobazar.eu/detail/tesla-model-y-2023-standard-range-servis-5-rocna-zaruka/AmPFMrm1JL4/",
  },
  {
    id: 8,
    name: "Long Range 2021",
    km: 150160,
    gross: 29000,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-long-range-awd-75kwh-4x4-automat-servkniha/AelYOLtSEmq/",
  },
  {
    id: 107,
    name: "Long Range 2022",
    km: 157300,
    gross: 26999,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/198902399/tesla-model-y-long-range-dual-motor-4x4-amd-ryzen-378kw.php",
  },
  {
    id: 7,
    name: "RWD 2023",
    km: 158000,
    gross: 28990,
    deduct: true,
    vat: "S odpočtom DPH ÷ 1,23",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-2023-black/AenI4edMumr/",
  },
  {
    id: 13,
    name: "Long Range 2023",
    km: 158509,
    gross: 30990,
    deduct: true,
    vat: "S odpočtom DPH ÷ 1,23",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-long-range-dual-motor-4wd-378-kw/AmET9PfKurg/",
  },
  {
    id: 218,
    name: "Long Range 2022",
    km: 159000,
    gross: 31100,
    deduct: true,
    vat: "S odpočtom DPH ÷ 1,23",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/197266112/tesla-model-y-long-range-dual-motor-procesor-amd-ryzen-grok.php",
  },
  {
    id: 220,
    name: "Long Range 2021",
    km: 159200,
    gross: 28500,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/197225088/tesla-model-y.php",
  },
  {
    id: 5,
    name: "Long Range 2022",
    km: 159988,
    gross: 27490,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-75-kwh-long-range-dual-motor-awd-378kw-513ps-ryzen/AelF5b8Gmh6/",
  },
  {
    id: 3,
    name: "Long Range 2024",
    km: 161500,
    gross: 27840,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-long-range-dual-motor/AezhigLX6Go/",
  },
  {
    id: 24,
    name: "AWD 2024",
    km: 163000,
    gross: 34000,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-awd/Ae0nI7oNdlB/",
  },
  {
    id: 130,
    name: "AWD 2024",
    km: 163000,
    gross: 33000,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/198720816/tesla-y-awd-012024.php",
  },
  {
    id: 4,
    name: "Long Range 2021",
    km: 172000,
    gross: 24900,
    deduct: false,
    vat: "Súkromný predajca, bez odpočtu DPH – bez zmeny",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-elektromotor-378kw-automat-prevodovka-4x4/AeF2z0yTOXm/",
  },
  {
    id: 51,
    name: "Long Range 2023",
    km: 177000,
    gross: 26900,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/198551187/tesla-y-2023-long-range-facelift.php",
  },
  {
    id: 0,
    name: "Long Range 2023",
    km: 181000,
    gross: 27900,
    deduct: true,
    vat: "S odpočtom DPH ÷ 1,23",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-long-range-4x4-2023/Ae9aTKA4Seo/",
  },
  {
    id: 63,
    name: "Long Range 2022",
    km: 185000,
    gross: 31000,
    deduct: false,
    vat: "Súkromný predajca, DPH neuvedená – bez zmeny",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/197709559/tesla-y.php",
  },
  {
    id: 1,
    name: "Long Range 2022",
    km: 236000,
    gross: 25740,
    deduct: true,
    vat: "S odpočtom DPH ÷ 1,23",
    trend: true,
    href: "https://www.autobazar.eu/detail/tesla-model-y-model-y-2022-long-range-biely-interier-soh-86-servis-5-rocna-zaruka/AevJtwZO_3T/",
  },
  {
    id: 42,
    name: "Long Range 2023",
    km: 295000,
    gross: 21000,
    deduct: false,
    vat: "Odpočet DPH neuvedený – bez zmeny",
    trend: true,
    href: "https://auto.bazos.sk/inzerat/198780170/tesla-y-dual-max-range.php",
  },
];

export const listingNet = (l: Listing) => (l.deduct ? l.gross / 1.23 : l.gross);
export function listing(id: number): Listing {
  const found = LISTINGS.find((l) => l.id === id);
  if (!found) throw new Error("Neznámy inzerát " + id);
  return found;
}
export const trendListings = LISTINGS.filter((l) => l.trend);

const marketFit = (() => {
  const xs = trendListings.map((l) => l.km / 100000);
  const ys = trendListings.map((l) => Math.log(listingNet(l)));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return { slope, intercept: my - slope * mx };
})();

export function marketValue(km: number): number {
  return Math.exp(marketFit.intercept + (marketFit.slope * km) / 100000);
}

export const CAR2_GROUPS = [
  { km: 109500, range: "RWD s nájazdom 90 000 až 130 000 km", ids: [141, 10, 109, 2, 19, 11, 73, 6] },
  { km: 175200, range: "autá s nájazdom 170 000 až 190 000 km", ids: [4, 51, 0, 63] },
  { km: 219000, range: "dve najbližšie autá pod a nad 219 000 km", ids: [63, 1] },
];

export function highest(ids: number[]): Listing {
  return ids.map(listing).reduce((a, b) => (listingNet(b) > listingNet(a) ? b : a));
}

export function car1Comparables(km: number): number[] {
  return [...trendListings]
    .sort((a, b) => Math.abs(a.km - km) - Math.abs(b.km - km))
    .slice(0, 3)
    .sort((a, b) => a.km - b.km)
    .map((l) => l.id);
}

export function nearestCar2Group(km: number) {
  return [...CAR2_GROUPS].sort((a, b) => Math.abs(a.km - km) - Math.abs(b.km - km))[0];
}

export function newCarValue(km: number): number {
  const p = CAR2_GROUPS.map((g) => ({ km: g.km, value: listingNet(highest(g.ids)) }));
  if (km <= p[0].km) return p[0].value;
  for (let i = 1; i < p.length; i++) {
    if (km <= p[i].km) {
      const t = (km - p[i - 1].km) / (p[i].km - p[i - 1].km);
      return p[i - 1].value + t * (p[i].value - p[i - 1].value);
    }
  }
  const last = p[p.length - 1];
  return (last.value * marketValue(km)) / marketValue(last.km);
}

export function num(s: string): number {
  const n = Number(String(s).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export function fmt(n: number): string {
  return new Intl.NumberFormat("sk-SK", { maximumFractionDigits: 0, useGrouping: "always" }).format(Math.round(n) || 0);
}

export function eur(n: number): string {
  return (Math.round(n) < 0 ? "−" : "") + fmt(Math.abs(Math.round(n))) + " €";
}

export function minus(n: number): string {
  return n === 0 ? eur(0) : "−" + eur(n);
}

export function kmf(n: number): string {
  return fmt(n) + " km";
}

export function pct(n: number): string {
  return new Intl.NumberFormat("sk-SK", { maximumFractionDigits: 1 }).format(n * 100) + " %";
}

export function paybackLabel(years: number): string {
  if (!Number.isFinite(years) || years <= 0) return "vklad sa nevráti";
  const months = Math.round(years * 12);
  const y = Math.floor(months / 12);
  const m = months % 12;
  const ys = y === 1 ? "1 rok" : y >= 2 && y <= 4 ? y + " roky" : y + " rokov";
  if (y === 0) return m + " mes.";
  if (m === 0) return ys;
  return ys + " a " + m + " mes.";
}

export type Car = { id: 1 | 2; name: string; price: number; startKm: number; sale: number };

export function carsFrom(v: Vals): Car[] {
  const n = (k: string) => num(v[k]);
  return [
    { id: 1, name: "Vozidlo 1 – jazdené", price: n("p1"), startKm: n("km1"), sale: n("sale1") },
    { id: 2, name: "Vozidlo 2 – nové", price: n("p2"), startKm: n("km2"), sale: n("sale2") },
  ];
}

export function valueAt(car: Car, km: number): number {
  const raw = car.id === 1 ? marketValue(km) : newCarValue(km);
  return Math.max(0, Math.round(raw));
}

export function laterValue(
  o: { car: Car; km: number; resale: number },
  y: number,
  v: Vals,
): number {
  if (y <= 1) return valueAt(o.car, o.car.startKm + y * o.km);
  const decline = Math.min(1, Math.max(0, num(v.decline) / 100));
  const value = o.resale * Math.pow(1 - decline, ((y - 1) * Math.max(0, o.km)) / 100000);
  const minimum = Math.min(o.resale, Math.max(0, num(v.minValue)));
  return Math.max(minimum, value);
}

export function calc(car: Car, u: number, v: Vals) {
  const n = (k: string) => num(v[k]);
  const shifts = n("shiftsDay") * n("days") * u;
  const km = shifts * n("kmShift");
  const rev = shifts * n("fee");
  const el = (km / 100) * n("elec");
  const serv = n("servKm") > 0 ? (km / n("servKm")) * n("servCost") : 0;
  const pzp = n("pzp");
  const hp = n("hp");
  const tyres = n("tyres");
  const other = n("other");
  const cost = el + serv + pzp + hp + tyres + other;
  const profit = rev - cost;
  const endKm = car.startKm + km;
  const resale = valueAt(car, endKm);
  const repayShare = Math.min(1, Math.max(0, n("repay") / 100));
  const repay = profit > 0 ? profit * repayShare : 0;
  const split = profit > 0 ? (profit * (1 - repayShare)) / 2 : 0;
  const payback = car.price <= 0 ? 0 : repay > 0 ? car.price / repay : Infinity;
  return { car, u, shifts, km, rev, el, serv, pzp, hp, tyres, other, cost, profit, endKm, resale, repay, split, payback };
}

export type Op = ReturnType<typeof calc>;

export function distribute(o: Op, sale: number) {
  const price = o.car.price;
  const total = o.profit + sale;
  const net = total - price;
  const returned = Math.max(0, Math.min(price, total));
  const remainder = Math.max(0, net);
  const investor = net >= 0 ? net / 2 : net;
  const operator = net >= 0 ? net / 2 : 0;
  return { total, net, returned, remainder, investor, operator, yield: price > 0 ? investor / price : 0 };
}

export function featuredAt80(v: Vals = DEFAULTS) {
  const cars = carsFrom(v);
  const featured = cars.map((c) => calc(c, 0.8, v));
  const fd = featured.map((o) => distribute(o, o.car.sale));
  return { cars, featured, fd };
}
