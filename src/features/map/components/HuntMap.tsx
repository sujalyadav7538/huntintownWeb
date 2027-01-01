import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import maplibregl from "maplibre-gl";
import { Crosshair, LoaderCircle, MapPinOff } from "lucide-react";
import useMap from "@/src/shared/hooks/useMap";
import type { Post } from "@/src/shared/types";
import {
  hasLocationPermission,
  requestPosition,
  type Coordinates,
} from "@/src/shared/lib/geolocation";
import UserMarker from "@/src/features/map/components/UserMarker";
import PostsLayer from "@/src/features/map/components/layers/PostsLayer";
import MapPostPreview from "@/src/features/map/components/MapPostPreview";

interface HuntMapProps {
  posts?: Post[];
  /** Area picked by the visitor; overrides the automatic view. */
  center?: [number, number] | null;
  className?: string;
}

export default function HuntMap({ posts = [], center = null, className = "h-full" }: HuntMapProps) {
  const { mapContainer, map, mapReady, mapFailed, retry } = useMap();
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const hasFramed = useRef(false);
  const navigate = useNavigate();

  // Never prompt on page load; only reuse a permission the visitor already gave.
  useEffect(() => {
    let cancelled = false;
    void hasLocationPermission().then(async (granted) => {
      if (!granted || cancelled) return;
      const found = await requestPosition().catch(() => null);
      if (!cancelled && found) setPosition(found);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!mapReady || !map.current || !center) return;
    hasFramed.current = true;
    map.current.flyTo({ center, zoom: 11, duration: 1000 });
  }, [mapReady, center, map]);

  useEffect(() => {
    if (!mapReady || !map.current || !position || center) return;
    hasFramed.current = true;
    map.current.flyTo({ center: [position.lng, position.lat], zoom: 13, duration: 1000 });
  }, [mapReady, position, center, map]);

  // Until the visitor chooses an area, show wherever the listings are.
  useEffect(() => {
    if (!mapReady || !map.current || hasFramed.current || posts.length === 0) return;
    const bounds = new maplibregl.LngLatBounds();
    posts.forEach((post) => {
      if (post.location?.coordinates?.length === 2) bounds.extend(post.location.coordinates);
    });
    if (bounds.isEmpty()) return;
    hasFramed.current = true;
    map.current.fitBounds(bounds, { padding: 48, maxZoom: 13, duration: 0 });
  }, [mapReady, posts, map]);

  const locate = async () => {
    setLocating(true);
    setLocationError("");
    try {
      const found = await requestPosition();
      setPosition(found);
      map.current?.flyTo({ center: [found.lng, found.lat], zoom: 13, duration: 1000 });
    } catch (cause) {
      setLocationError(cause instanceof Error ? cause.message : "We couldn't find your location.");
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <div ref={mapContainer} className="absolute inset-0 h-full w-full touch-auto" />

      {!mapReady && (
        <div
          role="status"
          className={`theme-explore-skeleton absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center ${
            mapFailed ? "" : "animate-pulse"
          }`}
        >
          {mapFailed ? (
            <>
              <MapPinOff className="theme-icon-muted h-6 w-6" aria-hidden="true" />
              <p className="theme-text-secondary text-sm">The map couldn't load on this connection.</p>
              <button type="button" onClick={retry} className="theme-btn-accent-soft h-9 rounded-lg border px-4 text-xs font-semibold">
                Try again
              </button>
            </>
          ) : (
            <>
              <LoaderCircle className="h-6 w-6 animate-spin text-(--app-accent)" aria-hidden="true" />
              <p className="theme-text-muted text-sm">Loading map…</p>
            </>
          )}
        </div>
      )}

      {mapReady && (
        <>
          <UserMarker map={map.current} location={position} />
          <PostsLayer
            map={map.current}
            posts={posts}
            onPostClick={(post) => {
              map.current?.easeTo({ center: post.location.coordinates });
              setSelectedPost(post);
            }}
          />

          <button
            type="button"
            onClick={() => void locate()}
            disabled={locating}
            className="theme-panel theme-text-primary absolute bottom-3 left-3 z-10 inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-semibold shadow"
          >
            {locating ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Crosshair className="h-4 w-4 text-(--app-accent)" aria-hidden="true" />
            )}
            Near me
          </button>
          {locationError && (
            <p role="alert" className="theme-panel theme-text-secondary absolute inset-x-3 top-3 z-20 rounded-lg border p-3 text-xs leading-5 shadow">
              {locationError}
            </p>
          )}

          {selectedPost && (
            <MapPostPreview
              post={selectedPost}
              onClose={() => setSelectedPost(null)}
              onView={() =>
                navigate(`/post/${encodeURIComponent(selectedPost.id ?? selectedPost._id)}`)
              }
            />
          )}
        </>
      )}
    </div>
  );
}
