import { lazy, Suspense, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PageMeta } from "./components/layout/PageMeta.jsx";
import { SiteLayout } from "./components/layout/SiteLayout.jsx";
import { pages } from "./data/pages.js";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const ServicesPage = lazy(() => import("./pages/ServicesPage.jsx"));
const SolutionsPage = lazy(() => import("./pages/SolutionsPage.jsx"));
const ProcessPage = lazy(() => import("./pages/ProcessPage.jsx"));
const GlobalPage = lazy(() => import("./pages/GlobalPage.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const BlogPage = lazy(() => import("./pages/BlogPage.jsx"));
const FaqPage = lazy(() => import("./pages/FaqPage.jsx"));
const EstimatePage = lazy(() => import("./pages/EstimatePage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const ProjectInquiryPage = lazy(() => import("./pages/ProjectInquiryPage.jsx"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage.jsx"));
const TermsPage = lazy(() => import("./pages/TermsPage.jsx"));
const ServiceLandingPage = lazy(() => import("./pages/ServiceLandingPage.jsx"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage.jsx"));
const MarketLandingPage = lazy(() => import("./pages/MarketLandingPage.jsx"));
const AdminAIPage = lazy(() => import("./pages/AdminAIPage.jsx"));
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage.jsx"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage.jsx"));
const AdminContentPage = lazy(() => import("./pages/AdminContentPage.jsx"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage.jsx"));
const PortfolioProjectPage = lazy(() => import("./pages/PortfolioProjectPage.jsx"));
const routeComponents = {
  "/": HomePage,
  "/services": ServicesPage,
  "/solutions": SolutionsPage,
  "/process": ProcessPage,
  "/global": GlobalPage,
  "/about": AboutPage,
  "/blog": BlogPage,
  "/faq": FaqPage,
  "/estimate": EstimatePage,
  "/contact": ContactPage,
  "/start-project": ProjectInquiryPage,
  "/privacy": PrivacyPolicyPage,
  "/terms": TermsPage,
  "/portfolio": PortfolioPage,
};

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="min-h-[55vh]" aria-label="Loading page" />}>
      <Routes>
        <Route path="/admin" element={<Navigate replace to="/admin/login" />} />
        <Route
          path="/admin/login"
          element={
            <PageTransition>
              <PageMeta
                page={{
                  title: "Admin Sign In | Qordic Technologies",
                  description: "Private Qordic Technologies administrator sign-in.",
                  noindex: true,
                }}
              />
              <AdminLoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <PageTransition>
              <PageMeta
                page={{
                  title: "Admin Dashboard | Qordic Technologies",
                  description: "Private Qordic Technologies performance dashboard.",
                  noindex: true,
                }}
              />
              <AdminDashboardPage />
            </PageTransition>
          }
        />
        <Route path="/admin/content" element={<Navigate replace to="/admin/content/blog" />} />
        <Route
          path="/admin/content/:section"
          element={
            <PageTransition>
              <PageMeta
                page={{
                  title: "Website Content | Qordic Admin",
                  description: "Private Qordic Technologies content manager.",
                  noindex: true,
                }}
              />
              <AdminContentPage />
            </PageTransition>
          }
        />
        <Route
          path="/admin/ai"
          element={
            <PageTransition>
              <PageMeta
                page={{
                  title: "Private AI Console | Qordic Technologies",
                  description: "Private administration page.",
                  noindex: true,
                }}
              />
              <AdminAIPage />
            </PageTransition>
          }
        />
        <Route element={<SiteLayout />}>
          {pages.map((page) => {
            let content;
            if (page.kind === "service") content = <ServiceLandingPage slug={page.slug} />;
            else if (page.kind === "post") content = <BlogPostPage slug={page.slug} />;
            else if (page.kind === "market") content = <MarketLandingPage slug={page.slug} />;
            else if (page.kind === "portfolio") content = <PortfolioProjectPage slug={page.slug} />;
            else {
              const Page = routeComponents[page.path];
              content = <Page />;
            }

            return (
              <Route
                key={page.path}
                path={page.path}
                element={
                  <PageTransition>
                    <PageMeta page={page} />
                    {content}
                  </PageTransition>
                }
              />
            );
          })}
          <Route
            path="*"
            element={
              <PageTransition>
                <PageMeta
                  page={{
                    title: "Page not found | Qordic Technologies",
                    description: "The requested page could not be found.",
                    noindex: true,
                  }}
                />
                <main id="main" className="flex-1 px-4 py-24 text-center">
                  <h1 className="text-4xl font-bold">Page not found</h1>
                </main>
              </PageTransition>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
}

// The first page a visitor (or crawler) lands on is prerendered HTML: render it
// visible immediately so it can paint before JavaScript loads (better LCP / Core
// Web Vitals). Only later client-side navigations get the fade-in transition.
let hasCompletedFirstRender = false;

function PageTransition({ children }) {
  const reduceMotion = useReducedMotion();
  const [isFirstRender] = useState(() => !hasCompletedFirstRender);

  useEffect(() => {
    hasCompletedFirstRender = true;
  }, []);

  return (
    <motion.div
      className="route-page-transition"
      initial={reduceMotion || isFirstRender ? false : { opacity: 0, y: 36, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
