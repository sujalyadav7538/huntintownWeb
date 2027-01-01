import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import type { Coordinates } from "@/src/shared/lib/geolocation";

interface UserMarkerProps {
  map: maplibregl.Map | null;
  location: Coordinates | null;
}

export default function UserMarker({
  map,
  location,
}: UserMarkerProps) {
  const markerRef = useRef<maplibregl.Marker | null>(null);

  useEffect(() => {
    if (!map || !location) return;

    // Create marker only once
    if (!markerRef.current) {
      const el = document.createElement("div");

      el.className =
        "w-5 h-5 rounded-full bg-(--app-accent) border-4 border-white shadow-lg";

      markerRef.current = new maplibregl.Marker(el)
        .setLngLat([location.lng, location.lat])
        .addTo(map);
    } else {
      // Move marker when location changes
      markerRef.current.setLngLat([
        location.lng,
        location.lat,
      ]);
    }

    return () => {
      // Cleanup only when component unmounts
      // (optional because map.remove() also clears markers)
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
    };
  }, [map, location]);

  return null;
}