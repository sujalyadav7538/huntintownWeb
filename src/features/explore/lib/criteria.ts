import type { Coordinates } from "@/src/shared/lib/geolocation";
import { CITIES } from "../../../../scripts/places.mjs";

export type ListingFilter = "all" | "urgent" | "trending" | "premium" | "offers";
export type ListingSort = "nearest" | "recent";

export interface ListingCriteria {
  q: string;
  filter: ListingFilter;
  category: string;
  city: string;
  near: Coordinates | null;
  /** True when `near` is the visitor's own position rather than a place they searched for. */
  isMine: boolean;
  place: string;
  radius: number;
  sort: ListingSort;
}

export const RADIUS_OPTIONS = [2, 5, 10, 25, 50];
export const DEFAULT_RADIUS = 10;
const FILTERS: ListingFilter[] = ["all", "urgent", "trending", "premium", "offers"];

// The visitor's own position never goes in the URL: links get shared, and analytics log them.
const MY_LOCATION_KEY = "huntintown:my-location";

interface MyLocation extends Coordinates {
  place: string;
}

export function saveMyLocation(value: MyLocation): void {
  try {
    sessionStorage.setItem(MY_LOCATION_KEY, JSON.stringify(value));
  } catch {
    // Storage blocked: the search simply won't survive a reload.
  }
  myLocation = value;
}

let myLocation: MyLocation | null = null;

function readMyLocation(): MyLocation | null {
  if (myLocation) return myLocation;
  try {
    myLocation = JSON.parse(sessionStorage.getItem(MY_LOCATION_KEY) ?? "null");
  } catch {
    myLocation = null;
  }
  return myLocation;
}

const readNear = (value: string | null): Coordinates | null => {
  const match = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(value ?? "");
  if (!match) return null;
  const [lat, lng] = [Number(match[1]), Number(match[2])];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
};

export function readCriteria(params: URLSearchParams): ListingCriteria {
  const rawCategory = (params.get("category") ?? "").toLowerCase();
  // Older links used ?category=Urgent for what is now ?filter=urgent.
  const legacyFilter = FILTERS.find((filter) => filter === rawCategory);
  const mine = params.get("near") === "me" ? readMyLocation() : null;
  const near = mine ? { lat: mine.lat, lng: mine.lng } : readNear(params.get("near"));
  const radius = Number(params.get("radius"));
  const city = params.get("city") ?? "";

  return {
    q: params.get("q") ?? "",
    filter: FILTERS.find((item) => item === params.get("filter")) ?? legacyFilter ?? "all",
    category: legacyFilter || rawCategory === "nearby" ? "" : rawCategory,
    city: !near && CITIES.some((item) => item.slug === city) ? city : "",
    near,
    isMine: Boolean(mine),
    place: mine ? mine.place : near ? (params.get("place") ?? "") : "",
    radius: RADIUS_OPTIONS.includes(radius) ? radius : DEFAULT_RADIUS,
    sort: params.get("sort") === "recent" ? "recent" : "nearest",
  };
}

/** Query string for the address bar; defaults are left out. */
export function writeCriteria(criteria: ListingCriteria): URLSearchParams {
  const params = new URLSearchParams();
  if (criteria.q) params.set("q", criteria.q);
  if (criteria.filter !== "all") params.set("filter", criteria.filter);
  if (criteria.category) params.set("category", criteria.category);
  if (criteria.near) {
    if (criteria.isMine) {
      params.set("near", "me");
    } else {
      params.set("near", `${criteria.near.lat.toFixed(3)},${criteria.near.lng.toFixed(3)}`);
      if (criteria.place) params.set("place", criteria.place);
    }
    if (criteria.radius !== DEFAULT_RADIUS) params.set("radius", String(criteria.radius));
    if (criteria.sort === "recent") params.set("sort", "recent");
  } else if (criteria.city) {
    params.set("city", criteria.city);
  }
  return params;
}

/** Query string for GET /api/posts/search. */
export function toApiQuery(criteria: Partial<ListingCriteria>): string {
  const params = new URLSearchParams();
  if (criteria.q) params.set("q", criteria.q);
  if (criteria.filter && criteria.filter !== "all") params.set("filter", criteria.filter);
  if (criteria.category) params.set("category", criteria.category);
  if (criteria.near) {
    params.set("lat", String(criteria.near.lat));
    params.set("lng", String(criteria.near.lng));
    params.set("radius", String(criteria.radius ?? DEFAULT_RADIUS));
    params.set("sort", criteria.sort ?? "nearest");
  } else if (criteria.city) {
    params.set("city", criteria.city);
  }
  return params.toString();
}
