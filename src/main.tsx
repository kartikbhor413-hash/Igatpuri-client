import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import { Page } from "./components/Page";
import { Cursor } from "./components/Cursor";
import { Chapters } from "./components/Chapters";
import { Gallery } from "./components/Gallery";
import { Footer } from "./components/Footer";
import { Reserve } from "./components/Reserve";

const isReserve = /^\/reserve\/?$/.test(window.location.pathname);
if (isReserve) document.title = "Reserve Your Stay — Nature’s Trail Stays";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Cursor />
    {isReserve ? <Reserve /> : (
      <>
        <Page />
        <Chapters />
        <Gallery />
        <Footer />
      </>
    )}
  </StrictMode>
);
