export async function loadRoute(path: string) {
  if (/^\/reserve(?:\/index\.html|\/)?$/.test(path)) {
    return (await import("./components/Reserve")).Reserve;
  }
  if (path === "/" || path === "/index.html") {
    return (await import("./components/Home")).Home;
  }
  return (await import("./components/NotFound")).NotFound;
}
