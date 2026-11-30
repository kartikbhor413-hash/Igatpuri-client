import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import { Page } from "./components/Page";
import { Cursor } from "./components/Cursor";
import { Chapters } from "./components/Chapters";
import { Amenities } from "./components/Amenities";
import { Gallery } from "./components/Gallery";
import { Footer } from "./components/Footer";
import { NotFound } from "./components/NotFound";
import { Reserve } from "./components/Reserve";
import { BookingPanel } from "./components/VillaShowcase";
import { ScrollReveals } from "./components/ScrollReveals";
import { ExploreIgatpuri } from "./components/ExploreIgatpuri";

const path = window.location.pathname;
const isHome = path === "/" || path === "/index.html";
const isReserve = /^\/reserve(?:\/index\.html|\/)?$/.test(path);
if (!isHome && !isReserve) document.title = "Page Not Found — Nature’s Trail Stays";
if (isReserve) document.title = "Reserve Your Stay — Nature’s Trail Stays";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Cursor />
    {isReserve ? <Reserve /> : isHome ? (
      <>
        <Page />
        <Chapters />
        <Amenities />
        <Gallery />
        <ExploreIgatpuri />
        <BookingPanel />
        <Footer />
        <ScrollReveals />
      </>
    ) : <NotFound />}
  </StrictMode>
);
