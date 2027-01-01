import { renderToStaticMarkup } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { rootReducer } from "../src/store/rootReducer";
import AppDialogProvider from "../src/shared/components/layout/AppDialogProvider";
import { SeoRenderContext, type SeoOptions } from "../src/shared/hooks/useSeo";
import { absoluteUrl, buildDescription, buildTitle } from "../src/shared/lib/seo";
import LandingPage from "../src/features/home/pages/LandingPage";
import ExplorePage from "../src/features/explore/pages/ExplorePage";
import AboutPage from "../src/features/home/pages/AboutPage";
import HelpCenterPage from "../src/features/home/pages/HelpCenterPage";
import ContactPage from "../src/features/home/pages/ContactPage";
import HowItWorksPage from "../src/features/home/pages/HowItWorksPage";
import BecomeHelperPage from "../src/features/home/pages/BecomeHelperPage";
import PricingPage from "../src/features/home/pages/PricingPage";
import TrustPage from "../src/features/home/pages/TrustPage";
import SafetyPage from "../src/features/home/pages/SafetyPage";
import LocalPage from "../src/features/home/pages/LocalPage";
import HelpersPage from "../src/features/profile/pages/HelpersPage";
import TermsAndConditionsPage from "../src/features/auth/pages/TermsAndConditionsPage";

export function renderPage(path: string) {
  let seo: SeoOptions | undefined;
  const noop = () => {};
  const pages = {
    "/": <LandingPage onExplore={noop} onPostRequirement={noop} onExplorePost={noop} />,
    "/explore": <ExplorePage />,
    "/about": <AboutPage />,
    "/help": <HelpCenterPage />,
    "/contact": <ContactPage />,
    "/helpers": <HelpersPage />,
    "/how-it-works": <HowItWorksPage />,
    "/become-a-helper": <BecomeHelperPage />,
    "/pricing": <PricingPage />,
    "/trust": <TrustPage />,
    "/safety": <SafetyPage />,
    "/legal": <TermsAndConditionsPage mode="page" />,
  };
  const page = path.startsWith("/local")
    ? <Routes><Route path="/local/:city?/:category?" element={<LocalPage />} /></Routes>
    : pages[path as keyof typeof pages];
  if (!page) throw new Error(`No prerender page for ${path}`);
  const content = renderToStaticMarkup(
    <Provider store={configureStore({ reducer: rootReducer })}>
      <StaticRouter location={path}>
        <AppDialogProvider>
          <SeoRenderContext.Provider value={(options) => { seo = options; }}>
            {page}
          </SeoRenderContext.Provider>
        </AppDialogProvider>
      </StaticRouter>
    </Provider>,
  );
  if (path === "/legal") {
    seo = {
      title: "Terms & Privacy",
      description: "Read the HuntInTown Terms & Conditions and Privacy Policy, including how the platform handles accounts, user content, safety, and personal information.",
    };
  }
  if (!seo) throw new Error(`No SEO metadata for ${path}`);
  return {
    content,
    title: buildTitle(seo.title),
    description: buildDescription(seo.description),
    canonical: absoluteUrl(path),
    image: absoluteUrl(seo.image || "/logo.png"),
    jsonLd: seo.jsonLd,
  };
}
