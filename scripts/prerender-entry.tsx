import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { rootReducer } from "../src/store/rootReducer";
import { SeoRenderContext, type SeoOptions } from "../src/shared/hooks/useSeo";
import { absoluteUrl, buildDescription, buildTitle } from "../src/shared/lib/seo";
import LandingPage from "../src/features/home/pages/LandingPage";
import ExplorePage from "../src/features/explore/pages/ExplorePage";
import AboutPage from "../src/features/home/pages/AboutPage";
import HelpCenterPage from "../src/features/home/pages/HelpCenterPage";
import ContactPage from "../src/features/home/pages/ContactPage";
import TermsAndConditionsPage from "../src/features/auth/pages/TermsAndConditionsPage";

export function renderPage(path: string) {
  let seo: SeoOptions | undefined;
  const noop = () => {};
  const pages = {
    "/": <LandingPage onExplore={noop} onPostRequirement={noop} onExplorePost={noop} onInitiateChat={noop} />,
    "/explore": <ExplorePage />,
    "/about": <AboutPage />,
    "/help": <HelpCenterPage />,
    "/contact": <ContactPage />,
    "/legal": <TermsAndConditionsPage mode="page" />,
  };
  const page = pages[path as keyof typeof pages];
  if (!page) throw new Error(`No prerender page for ${path}`);
  const content = renderToStaticMarkup(
    <Provider store={configureStore({ reducer: rootReducer })}>
      <StaticRouter location={path}>
        <SeoRenderContext.Provider value={(options) => { seo = options; }}>
          {page}
        </SeoRenderContext.Provider>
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
