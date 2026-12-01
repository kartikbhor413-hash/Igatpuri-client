import photosData from "../photos.json";

export const BRAND = "Nature’s Trail Stays";
export const VILLA_PHONE = "+91 95797 00212";
export const VILLA_EMAIL = "naturestrail.igatpuri@gmail.com";
export const VILLA_INSTAGRAM_URL = "https://www.instagram.com/naturestrailvilla_0074?gwpx=ZDNlZDc0MzIxNw==";
export const IGATPURI_MAP_URL = "https://maps.app.goo.gl/qjAf7xSg3hJsMori7";
const villaPhoneDigits = VILLA_PHONE.replace(/\D/g, "");
export const VILLA_TEL = `tel:+${villaPhoneDigits}`;
export const VILLA_ENQUIRY_MESSAGE = `Hello, I'd like to enquire about a stay at ${BRAND}. I’m contacting you from the Nature’s Trail Stays website.`;

export function villaWhatsAppUrl(message = VILLA_ENQUIRY_MESSAGE) {
  const url = new URL(`https://wa.me/${villaPhoneDigits}`);
  url.searchParams.set("text", message);
  return url.href;
}

export const LOGO_SRC = "/nature-gold.png";
export const TAGLINE = photosData.type;

export interface PhotoEntry {
  file: string;
  src: string;
  w: number;
  h: number;
  caption: string;
  alt: string;
  srcSet: string;
  fullSrc: string;
  chapter: string;
  note?: string;
}

export const PHOTOS: PhotoEntry[] = photosData.photos.map((p) => ({
  ...p,
  src: `/photos/${p.variants[1].file}`,
  srcSet: p.variants.map(({ file, w }) => `/photos/${file} ${w}w`).join(", "),
  fullSrc: `/photos/${p.variants.find(({ w }) => w === p.w)?.file ?? p.file}`,
}));

const byFile = new Map(PHOTOS.map((p) => [p.file, p]));

export function getPhoto(file: string): PhotoEntry {
  const entry = byFile.get(file);
  if (!entry) {
    throw new Error(`Missing photo in photos.json: ${file}`);
  }
  return entry;
}

export const POOL_PHOTO = getPhoto("photo-08.jpg");

export const ROOM_PHOTOS: PhotoEntry[] = [
  getPhoto("photo-05.jpg"),
  getPhoto("photo-12.jpg"),
  getPhoto("photo-13.jpg"),
  getPhoto("photo-11.jpg"),
];

export const SPACE_PHOTOS: Array<{ photo: PhotoEntry; span: number }> = [
  { photo: getPhoto("photo-03.jpg"), span: 7 },
  { photo: getPhoto("photo-04.jpg"), span: 5 },
  { photo: getPhoto("photo-07.jpg"), span: 4 },
  { photo: getPhoto("photo-09.jpg"), span: 4 },
  { photo: getPhoto("photo-10.jpg"), span: 4 },
];

export const navLinks = [
  { id: "overview", label: "Overview", primary: true },
  { id: "highlights", label: "Highlights", primary: true },
  { id: "pool", label: "Pool", primary: false },
  { id: "rooms", label: "Rooms", primary: false },
  { id: "spaces", label: "Shared spaces", primary: false },
  { id: "gallery", label: "Gallery", primary: true },
] as const;

export type NavActive = (typeof navLinks)[number]["id"];
