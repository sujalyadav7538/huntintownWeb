import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl, { LngLatBoundsLike, LngLatLike } from "maplibre-gl";
import { MAP_OPTIONS } from "@/src/shared/lib/map";
import { reportAppError } from "@/src/shared/lib/appErrors";
import "maplibre-gl/dist/maplibre-gl.css";

const LOAD_TIMEOUT_MS = 20000;

export default function useMap() {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    // The constructor throws where WebGL is unavailable (old phones, iOS Lockdown Mode).
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
      container: mapContainer.current,

      ...MAP_OPTIONS,

      renderWorldCopies: false,

      cooperativeGestures: true,

      dragRotate: false,

      pitchWithRotate: false,

      maxZoom: 18,
      minZoom: 3,

      maxBounds: [
        [67.5, 6.5], // SW India
        [97.5, 37.5], // NE India
      ],
      });
    } catch {
      setMapFailed(true);
      return;
    }
    const loadTimer = window.setTimeout(() => setMapFailed(true), LOAD_TIMEOUT_MS);

    mapRef.current = map;

    const onLoad = () => {
      window.clearTimeout(loadTimer);
      setMapFailed(false);
      map.resize();

      const isMobile = window.innerWidth < 768;

      map.addControl(
        new maplibregl.NavigationControl({
          showCompass: !isMobile,
          showZoom: true,
        }),
        isMobile ? "top-right" : "bottom-right",
      );

      map.dragRotate.disable();

      try {
        map.touchZoomRotate.disableRotation();
      } catch (_) {}

      let hasReportedMapError = false;
      map.on("error", (event) => {
        if (hasReportedMapError) return;
        hasReportedMapError = true;
        reportAppError(
          event.error,
          "Some map data could not be loaded. Check your connection and try again.",
        );
      });

      setMapReady(true);
    };

    map.once("load", onLoad);

    resizeObserverRef.current = new ResizeObserver(() => {
      map.resize();
    });

    resizeObserverRef.current.observe(mapContainer.current);

    return () => {
      window.clearTimeout(loadTimer);
      resizeObserverRef.current?.disconnect();

      try {
        map.remove();
      } catch (_) {}

      mapRef.current = null;
      setMapReady(false);
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setMapFailed(false);
    setAttempt((value) => value + 1);
  }, []);

  const flyTo = useCallback(
    (
      center: LngLatLike,
      zoom = 14,
      duration = 1200,
      bearing = 0,
      pitch = 0,
    ) => {
      if (!mapRef.current) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      mapRef.current.flyTo({
        center,
        zoom,
        duration,
        bearing,
        pitch,
        essential: !prefersReducedMotion,
      });
    },
    [],
  );

  const easeTo = useCallback(
    (
      center: LngLatLike,
      zoom = 14,
      duration = 800,
      bearing = 0,
      pitch = 0,
    ) => {
      if (!mapRef.current) return;

      mapRef.current.easeTo({
        center,
        zoom,
        duration,
        bearing,
        pitch,
      });
    },
    [],
  );

  const fitBounds = useCallback(
    (
      bounds: LngLatBoundsLike,
      options?: Partial<maplibregl.FitBoundsOptions>,
    ) => {
      if (!mapRef.current) return;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      mapRef.current.fitBounds(bounds, {
        padding: {
          top: 80,
          right: 80,
          bottom: 120,
          left: 80,
        },
        maxZoom: 15,
        duration: prefersReducedMotion ? 0 : 1200,
        ...options,
      });
    },
    [],
  );

  const getCenter = useCallback(() => {
    return mapRef.current?.getCenter();
  }, []);

  const getZoom = useCallback(() => {
    return mapRef.current?.getZoom();
  }, []);

  return {
    mapContainer,
    map: mapRef,
    mapReady,
    mapFailed,
    retry,

    flyTo,
    easeTo,
    fitBounds,

    getCenter,
    getZoom,
  };
}