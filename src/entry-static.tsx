import { renderToString } from "react-dom/server";
import { Cursor } from "./components/Cursor";
import { loadRoute } from "./routes";
import { BRAND, IGATPURI_MAP_URL, VILLA_TEL, VILLA_EMAIL, VILLA_INSTAGRAM_URL, LOGO_SRC } from "./config";

export const property = {
  name: BRAND,
  telephone: VILLA_TEL.slice(4),
  email: VILLA_EMAIL,
  instagram: VILLA_INSTAGRAM_URL,
  map: IGATPURI_MAP_URL,
  logo: LOGO_SRC,
};

export async function render(path: string, buildDate: string) {
  const Route = await loadRoute(path);
  return renderToString(<><Cursor /><Route buildDate={buildDate} /></>);
}
