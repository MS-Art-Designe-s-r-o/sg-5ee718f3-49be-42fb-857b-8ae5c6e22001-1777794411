import type { GetServerSideProps } from "next";
import Head from "next/head";
import { TeslaTaxiCalc } from "@/components/interne/TeslaTaxiCalc";
import { HIDDEN_TESLA_CALC_PATH } from "@/lib/hiddenTeslaCalc";

const TITLE = "Tesla Model Y ako taxík – biznis kalkulácia";

export const getServerSideProps: GetServerSideProps = async ({ locale, res }) => {
  if (locale && locale !== "sk") {
    return { redirect: { destination: HIDDEN_TESLA_CALC_PATH, permanent: false, locale: false } as never };
  }
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  res.setHeader("Cache-Control", "private, no-store");
  return { props: {} };
};

export default function HiddenTeslaCalcPage() {
  return (
    <>
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content="Interná biznis kalkulácia Tesla Model Y ako taxík." />
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <meta name="googlebot" content="noindex, nofollow, noarchive" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <TeslaTaxiCalc />
    </>
  );
}
