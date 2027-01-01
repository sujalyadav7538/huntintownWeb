export interface Coordinates {
  lat: number;
  lng: number;
}

const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Asks for the visitor's position. Call it from a tap, not on page load. */
export function requestPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("This browser can't share your location. Search for an area instead."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      (error) => {
        if (error.code !== error.PERMISSION_DENIED) {
          reject(new Error("We couldn't find your location. Try again, or search for an area."));
          return;
        }
        reject(
          new Error(
            isAppleMobile()
              ? "Location is blocked. In iPhone Settings, open Privacy & Security, Location Services, then your browser, and choose While Using. Or search for an area."
              : "Location is blocked for this site. Allow it in your browser's site settings, or search for an area.",
          ),
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  });
}

/** True only when permission was already given, so checking never triggers a prompt. */
export async function hasLocationPermission(): Promise<boolean> {
  try {
    const status = await navigator.permissions.query({ name: "geolocation" });
    return status.state === "granted";
  } catch {
    return false;
  }
}
