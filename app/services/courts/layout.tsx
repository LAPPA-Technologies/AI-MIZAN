import type { ReactNode } from "react";
import { pageMetadata } from "../../../lib/seo";

// Not in search yet: the addresses and phone numbers in data/courts.ts are placeholders.
export const generateMetadata = () => pageMetadata("/services/courts", { index: false });

export default function CourtsLayout({ children }: { children: ReactNode }) {
  return children;
}
