/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Zabalenie ESM utility balíkov priamo do buildu. Bez tohto Next necháva v
  // serverovom výstupe (_document.js a pod.) externé importy typu `import 'clsx'`,
  // ktoré na hostingu Polar55 padajú na "Cannot find package 'clsx'" a zhodia
  // CELÝ web (verejný aj portál, lebo _document je zdieľaný). Transpiláciou sa
  // tieto balíky stanú súčasťou výstupných chunkov — žiadny runtime import.
  transpilePackages: [
    "clsx",
    "tailwind-merge",
    "class-variance-authority",
    "lucide-react",
    "tailwindcss-animate",
  ],
  // Obmedzenie počtu worker procesov pri builde — nutné na zdieľanom hostingu
  // (CloudLinux NPROC limit), inak `next build` padá s chybou spawn EAGAIN.
  experimental: {
    cpus: 1,
    workerThreads: false,
  },
  i18n: {
    // Nový jazyk: pridajte kód sem a vytvorte slovník v src/locales (pozri src/locales/index.ts).
    locales: ["sk", "en", "de", "hu", "pl"],
    defaultLocale: "sk",
    localeDetection: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  // Obrázky blogu sú na disku (data/blog-images) — verejná URL mimo /api/ (robots.txt blokuje /api/).
  // Poľština (pl) existuje len pre letiskové transfery; ostatné /pl/* -> /en/* (dočasne, 307).
  async redirects() {
    const plPages =
      "letiskove-transfery|taxi-letisko-kosice|transfer-kosice-budapest|transfer-kosice-krakow|transfer-kosice-katowice|transfer-kosice-viedna|transfer-kosice-debrecin|transfer-kosice-bratislava|transfer-kosice-rzeszow|transfer-kosice-poprad";
    return [
      { source: "/pl", destination: "/en", locale: false, permanent: false },
      { source: `/pl/:path((?!(?:${plPages})$).*)`, destination: "/en/:path", locale: false, permanent: false },
      // Stará cesta /drink-taxi (aj /en/drink-taxi atď. cez i18n) dnes vracia 404.
      // www.e-taxike.sk/drink-taxi ide 301 na túto 404; obsah drink taxi je na /cennik.
      { source: "/drink-taxi", destination: "/cennik", permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: "/blog/obrazky/:file", destination: "/api/blog/image/:file" }];
  },
  async headers() {
    const noIndex = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "private, no-store" },
    ];
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
      { source: "/interne/:path*", headers: noIndex },
      { source: "/:locale(en|de|hu|pl)/interne/:path*", headers: noIndex },
    ];
  },
};

export default nextConfig;
