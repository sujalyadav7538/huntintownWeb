// Keep city slugs in sync with backend/config/places.js.
export const CITIES = [
  { slug: "delhi", name: "Delhi", center: [77.209, 28.6139] },
  { slug: "noida", name: "Noida", center: [77.391, 28.5355] },
  { slug: "greater-noida", name: "Greater Noida", center: [77.504, 28.4744] },
  { slug: "ghaziabad", name: "Ghaziabad", center: [77.4538, 28.6692] },
  { slug: "gurugram", name: "Gurugram", center: [77.0266, 28.4595] },
  { slug: "faridabad", name: "Faridabad", center: [77.3178, 28.4089] },
  { slug: "meerut", name: "Meerut", center: [77.7064, 28.9845] },
];

// Cities and categories that get their own landing page.
export const LANDING_CITIES = CITIES.slice(0, 5);
export const LANDING_CATEGORIES = [
  { slug: "home-services", value: "home_services", label: "Home Services", examples: "electricians, plumbers and household help" },
  { slug: "personal", value: "personal", label: "Personal Help", examples: "errands, companionship and personal tasks" },
  { slug: "education", value: "education", label: "Tutors & Education", examples: "home tutors, exam coaching and lessons" },
  { slug: "business", value: "business", label: "Business Support", examples: "marketing, accounts and admin help" },
  { slug: "repairs", value: "repairs", label: "Repairs", examples: "appliance, furniture and gadget repairs" },
];

export const LOCAL_ROUTES = [
  "/local",
  ...LANDING_CITIES.flatMap((city) => [
    `/local/${city.slug}`,
    ...LANDING_CATEGORIES.map((category) => `/local/${city.slug}/${category.slug}`),
  ]),
];
