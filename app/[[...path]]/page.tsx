import Script from "next/script";
import {contactEnabled} from "@/lib/callback";
import { storeMetadata } from "@/lib/store-meta";
import CatalogSync from "../catalog-sync";
import { notFound } from "next/navigation";
import Store from "../store";
import { catalogue } from "@/lib/public-data";
import { origin, number } from "@/lib/shop";
type Props = { params: Promise<{ path?: string[] }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  const { version, groups, paths, products } = await catalogue();
  const path = (await params).path?.join("/") || "";
  if (!paths.includes(path))
    return version < 0 ? { robots: { index: false } } : {};
  return storeMetadata(path, { groups, products }) ?? {};
}
export default async function Page({ params }: Props) {
  const { version, groups, brands, paths, products } = await catalogue();
  const path = (await params).path?.join("/") || "";
  if (!paths.includes(path) && version >= 0) notFound();
  // Cap initial page size as the catalogue grows. Larger catalogues use server navigation.
  const complete = JSON.stringify(products).length < 96000;
  const rows =
    complete || path === "products" || path === "brands"
      ? products
      : !path
        ? products.slice(0, 4)
        : products.filter(
            (p) =>
              "products/" + p.slug === path ||
              "products/" + p.category === path,
          );
  return (
    <>
      {process.env.ENABLE_ANALYTICS==="yes" && <>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-78XWMJGR5D" strategy="afterInteractive"/>
        <Script id="google-analytics" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-78XWMJGR5D');`}</Script>
      </>}
      <CatalogSync version={version} />
      <Store
        key={path}
        origin={origin}
        phone={number}
        complete={complete}
        entries={products.map((p) => ({
          slug: p.slug,
          name: [p.brand, p.name, p.model].filter(Boolean).join(" "),
        }))}
        groups={groups}
        brands={brands}
        products={rows}
        path={paths.includes(path) ? path : "products"}
        offline={version < 0}
        form={contactEnabled()}
      />
    </>
  );
}
