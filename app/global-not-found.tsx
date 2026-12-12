import { SiteDocument } from "@/components/document/SiteDocument";
import NotFoundView from "@/components/document/NotFoundView";

export { metadata } from "@/components/document/NotFoundView";

/** With two root layouts, an address that matches no route needs its own complete document. */
export default function GlobalNotFound() {
  return (
    <SiteDocument locale="en">
      <NotFoundView />
    </SiteDocument>
  );
}
