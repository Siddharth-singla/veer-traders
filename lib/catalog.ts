import { groups } from "./shop";
import data from "../products.json";
export type Product = {
  slug: string;
  category: string;
  icon?: string;
  name: string;
  brand: string;
  verified: boolean;
  checked: string;
  model?: string;
  description?: string;
  photo?: string;
  specs?: string[];
  price?: number;
  availability?: string;
  offer?: string;
  until?: string;
};
export const products = (data as Product[]).filter((p) => p.verified);
export const paths = [
  "",
  "products",
  "brands",
  "contact",
  ...[...groups, ...products].map((c) => "products/" + c.slug),
];
