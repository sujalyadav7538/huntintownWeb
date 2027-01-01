import { useEffect, useState } from "react";
import { ChevronDown, Crosshair, LoaderCircle, MapPin, Search, X } from "lucide-react";
import useDebounce from "@/src/shared/hooks/useDebounce";
import { apiFetchJSON } from "@/src/shared/lib/api";
import { requestPosition, type Coordinates } from "@/src/shared/lib/geolocation";
import { CITIES } from "../../../../scripts/places.mjs";
import { RADIUS_OPTIONS, saveMyLocation, type ListingCriteria } from "../lib/criteria";

interface Place extends Coordinates {
  label: string;
}

type LocationPatch = Partial<
  Pick<ListingCriteria, "city" | "near" | "isMine" | "place" | "radius" | "sort">
>;

interface LocationPickerProps {
  criteria: ListingCriteria;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (patch: LocationPatch) => void;
}

export async function locateVisitor(): Promise<LocationPatch> {
  const near = await requestPosition();
  const place = await apiFetchJSON<{ label: string | null }>(
    `/api/location/reverse?lat=${near.lat.toFixed(3)}&lng=${near.lng.toFixed(3)}`,
  ).then(
    (data) => data.label,
    () => null,
  );
  const label = place || "your location";
  saveMyLocation({ ...near, place: label });
  return { near, isMine: true, place: label, city: "" };
}

export function describeLocation(criteria: ListingCriteria): string {
  if (criteria.near) {
    return `${criteria.radius} km of ${criteria.place || "your location"}`;
  }
  return CITIES.find((city) => city.slug === criteria.city)?.name ?? "";
}

export default function LocationPicker({
  criteria,
  open,
  onOpenChange,
  onChange,
}: LocationPickerProps) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [searchedFor, setSearchedFor] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const term = useDebounce(query.trim(), 300);
  const summary = describeLocation(criteria);

  useEffect(() => {
    if (!open || term.length < 2) {
      setPlaces([]);
      setSearchedFor("");
      return;
    }
    const controller = new AbortController();
    apiFetchJSON<{ places: Place[] }>(
      `/api/location/search?q=${encodeURIComponent(term)}`,
      { signal: controller.signal },
    )
      .then((data) => {
        setPlaces(data.places);
        setSearchedFor(term);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Place search is unavailable. Pick a city below.");
        }
      });
    return () => controller.abort();
  }, [open, term]);

  const apply = (patch: LocationPatch) => {
    setError("");
    setQuery("");
    onChange(patch);
    onOpenChange(false);
  };

  const choosePlace = (place: Place) => {
    const city = CITIES.find((item) => item.name === place.label);
    if (city) apply({ city: city.slug, near: null, place: "" });
    else {
      apply({
        near: { lat: place.lat, lng: place.lng },
        isMine: false,
        place: place.label,
        city: "",
      });
    }
  };

  const locate = async () => {
    setLocating(true);
    setError("");
    try {
      apply(await locateVisitor());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't find your location.");
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-controls="location-panel"
          className={`inline-flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border px-3 text-xs font-semibold ${
            summary ? "theme-chip-active" : "theme-chip theme-divider"
          }`}
        >
          <MapPin className="h-4 w-4 shrink-0 text-(--app-accent)" aria-hidden="true" />
          <span className="truncate">{summary || "Any location"}</span>
          <ChevronDown
            className={`ml-auto h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {summary && (
          <button
            type="button"
            onClick={() => apply({ city: "", near: null, place: "" })}
            aria-label="Clear location"
            className="theme-icon-muted flex h-10 w-9 shrink-0 items-center justify-center rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (
        <div
          id="location-panel"
          className="theme-panel mt-2 space-y-3 rounded-xl border p-3 shadow-lg"
        >
          <button
            type="button"
            onClick={() => void locate()}
            disabled={locating}
            className="theme-btn-accent-soft inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border text-sm font-semibold disabled:opacity-60"
          >
            {locating ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Crosshair className="h-4 w-4" aria-hidden="true" />
            )}
            {locating ? "Finding you…" : "Use my current location"}
          </button>

          {error && (
            <p role="alert" className="text-xs leading-5 text-red-400">{error}</p>
          )}

          <div className="relative">
            <Search
              className="theme-icon-muted pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && places[0]) choosePlace(places[0]);
                if (event.key === "Escape") onOpenChange(false);
              }}
              aria-label="Search for an area or landmark"
              placeholder="Area, sector or landmark"
              autoComplete="off"
              className="theme-input h-11 w-full rounded-lg border pl-9 pr-3 text-sm outline-none"
            />
          </div>

          {places.length > 0 && (
            <ul className="max-h-56 overflow-y-auto">
              {places.map((place) => (
                <li key={`${place.label}-${place.lat}`}>
                  <button
                    type="button"
                    onClick={() => choosePlace(place)}
                    className="theme-hover-soft theme-text-primary flex min-h-10 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm"
                  >
                    <MapPin className="theme-icon-muted h-4 w-4 shrink-0" aria-hidden="true" />
                    {place.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {searchedFor && searchedFor === term && places.length === 0 && (
            <p className="theme-text-muted text-xs">No place found for “{searchedFor}”.</p>
          )}

          <div>
            <p className="theme-text-muted mb-2 text-xs font-semibold">Cities</p>
            <div className="flex flex-wrap gap-1.5">
              {CITIES.map((city) => (
                <button
                  key={city.slug}
                  type="button"
                  aria-pressed={criteria.city === city.slug}
                  onClick={() => apply({ city: city.slug, near: null, place: "" })}
                  className={`h-9 rounded-full border px-3 text-xs font-semibold ${
                    criteria.city === city.slug
                      ? "theme-chip-active"
                      : "theme-chip theme-divider"
                  }`}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {criteria.near && (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className="theme-text-muted flex items-center gap-1.5 text-xs">
            Within
            <select
              value={criteria.radius}
              onChange={(event) => onChange({ radius: Number(event.target.value) })}
              className="theme-input h-9 rounded-lg border px-2 text-xs"
            >
              {RADIUS_OPTIONS.map((radius) => (
                <option key={radius} value={radius}>{radius} km</option>
              ))}
            </select>
          </label>
          <label className="theme-text-muted flex items-center gap-1.5 text-xs">
            Sort
            <select
              value={criteria.sort}
              onChange={(event) =>
                onChange({ sort: event.target.value === "recent" ? "recent" : "nearest" })
              }
              className="theme-input h-9 rounded-lg border px-2 text-xs"
            >
              <option value="nearest">Nearest first</option>
              <option value="recent">Newest first</option>
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
