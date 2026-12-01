export const pages = [
  {
    path: "/", file: "index.html", component: "Home",
    title: "5 BHK Villa in Igatpuri with Indoor Pool | Nature’s Trail Stays",
    description: "Stay at Nature’s Trail Stays, a five-bedroom villa with an indoor pool and garden in Igatpuri, Nashik district. Explore the rooms and enquire about your stay.",
  },
  {
    path: "/reserve/", file: "reserve/index.html", component: "Reserve",
    title: "Book Your Villa Stay in Igatpuri | Nature’s Trail Stays",
    description: "Plan your stay at our five-bedroom villa in Igatpuri. Choose dates and the number of guests, then ask the villa host about availability and rates on WhatsApp.",
  },
  {
    path: "/404.html", file: "404.html", component: "NotFound", noindex: true,
    title: "Page Not Found | Nature’s Trail Stays",
    description: "This page is unavailable. Return to Nature’s Trail Stays to explore our Igatpuri villa or enquire about a booking.",
  },
];

export const socialImage = "/photos/villa-social.jpg";
export const socialAlt = "Paved courtyard and palm trees at Nature’s Trail Stays";

export function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export function productionOrigin(raw, { production = false } = {}) {
  raw ??= production ? "https://igatpuristay.com" : "";
  if (!raw.trim()) return null;
  const url = new URL(raw.trim());
  if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash ||
      url.username || url.password || url.port || !url.hostname.includes(".") ||
      !/[a-z]/i.test(url.hostname.split(".").at(-1)) ||
      /(?:^|\.)(?:localhost|example\.(?:com|org|net)|test|invalid)$/.test(url.hostname)) {
    throw new Error("SEO_SITE_URL must be the verified public HTTPS origin.");
  }
  return url.origin;
}
