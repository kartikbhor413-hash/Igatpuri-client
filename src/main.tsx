import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/global.css";
import { Cursor } from "./components/Cursor";
import { loadRoute } from "./routes";

const root = document.getElementById("root")!;
const Route = await loadRoute(window.location.pathname);
const app = <StrictMode><Cursor /><Route buildDate={root.dataset.buildDate} /></StrictMode>;

if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
