import { Page } from "./Page";
import { Chapters } from "./Chapters";
import { Amenities } from "./Amenities";
import { Gallery } from "./Gallery";
import { Footer } from "./Footer";
import { BookingPanel } from "./VillaShowcase";
import { ScrollReveals } from "./ScrollReveals";
import { ExploreIgatpuri } from "./ExploreIgatpuri";

export function Home({ buildDate }: { buildDate?: string }) {
  return (
    <>
      <main id="villa">
        <Page />
        <Chapters />
        <Amenities />
        <Gallery />
        <ExploreIgatpuri />
        <BookingPanel />
      </main>
      <Footer year={buildDate?.slice(0, 4)} />
      <ScrollReveals />
    </>
  );
}
