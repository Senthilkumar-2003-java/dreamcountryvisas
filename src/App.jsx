import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Destinations from './components/Destinations.jsx';
import Services from './components/Services.jsx';
import Properties from './components/Properties.jsx';
import SuccessStory from './components/success_story.jsx';
import About from './components/About.jsx';
import Testimonials from './components/Testimonials.jsx';
import Team from './components/Team.jsx';
import FAQ from './components/FAQ.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import ConsultationModal from './components/ConsultationModal.jsx';
import AdminNavbar from './components/AdminNavbar.jsx';
import ChatBot from './components/ChatBot.jsx';
import SEO_DATA from './seoData.js';
import { isKnownPage, normalizePagePath, getLegacyRedirect } from '../removedUrls.js';

const CountryPage = lazy(() => import('./Citizenship/CitizenshipPage.jsx'));
const CitizenshipOverview = lazy(() => import('./Citizenship/CitizenshipOverview.jsx'));
const ResidencyPage = lazy(() => import('./Residency/ResidencyPage.jsx'));
const ResidencyOverview = lazy(() => import('./Residency/ResidencyOverview.jsx'));
const RealEstatePage = lazy(() => import('./Real Estate/RealEstatePage.jsx'));
const RealEstateOverview = lazy(() => import('./Real Estate/RealEstateOverview.jsx'));
const OtherservicePage = lazy(() => import('./OtherService/OtherservicePage.jsx'));
const OtherServiceOverview = lazy(() => import('./OtherService/OtherServiceOverview.jsx'));
const PRPage = lazy(() => import('./PR/PR_page.jsx'));
const PROverview = lazy(() => import('./PR/PROverview.jsx'));
const PolicyPage = lazy(() => import('./components/PolicyPage.jsx'));
const ContactPage = lazy(() => import('./components/ContactPage.jsx'));
const LicensePage = lazy(() => import('./components/LicensePage.jsx'));
const LoginPage = lazy(() => import('./components/LoginPage.jsx'));

function getCanonicalOrigin() {
  if (typeof window === 'undefined') return 'https://dreamcountryvisas.com';
  const hostname = (window.location.hostname || '').toLowerCase();
  if (/(^|\.)dreamcountryvisas\.in$/.test(hostname)) {
    return 'https://dreamcountryvisas.in';
  }
  return 'https://dreamcountryvisas.com';
}
const AdminPanel = lazy(() => import('./components/AdminPanel.jsx'));


function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Human-readable label from a URL slug, e.g. "united-arab-emirates" -> "United Arab Emirates"
function titleFromSlug(slug) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const STATIC_PAGE_TITLES = {
  '/': 'Home',
  '/about': 'About Us',
  '/citizenship': 'Citizenship by Investment',
  '/residency': 'Residency by Investment',
  '/realestate': 'Real Estate Investment',
  '/other-services': 'Other Services',
  '/pr': 'Permanent Residency (PR)',
  '/licenses': 'Licenses & Accreditations',
  '/license': 'Licenses & Accreditations',
  '/contact': 'Contact Us',
  '/login': 'Admin Login',
  '/admin': 'Admin Dashboard',
};

const DYNAMIC_PAGE_PREFIXES = [
  { prefix: '/citizenship/', suffix: ' Citizenship by Investment' },
  { prefix: '/residency/', suffix: ' Residency' },
  { prefix: '/realestate/', suffix: ' Real Estate' },
  { prefix: '/pr/', suffix: ' PR' },
  { prefix: '/services/', suffix: '' },
  { prefix: '/policies/', suffix: '' },
];

function pageTitleForPath(pathname) {
  if (STATIC_PAGE_TITLES[pathname]) return STATIC_PAGE_TITLES[pathname];

  for (const { prefix, suffix } of DYNAMIC_PAGE_PREFIXES) {
    if (pathname.startsWith(prefix)) {
      const slug = pathname.slice(prefix.length).replace(/\/$/, '');
      if (slug) return `${titleFromSlug(slug)}${suffix}`;
    }
  }
  return null;
}

function setMetaTag(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(href) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function setHreflangLinks(cleanPath) {
  const path = cleanPath === '/' ? '/' : cleanPath;
  const inOrigin = 'https://dreamcountryvisas.in';
  const comOrigin = 'https://dreamcountryvisas.com';

  const hreflangs = document.querySelectorAll('link[rel="alternate"][hreflang]');
  hreflangs.forEach((el) => {
    const lang = el.getAttribute('hreflang');
    if (lang === 'en-in') {
      el.setAttribute('href', `${inOrigin}${path}`);
    } else {
      el.setAttribute('href', `${comOrigin}${path}`);
    }
  });
}

// Keeps the tab title, meta description/keywords and canonical link in sync
// with the current route. Canonical always points at dreamcountryvisas.com —
// even when the site is served from dreamcountryvisas.in — since both
// domains serve identical content and .com is the single indexed version.
function SEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isKnownPage(pathname)) {
      return;
    }
    setMetaTag('robots', pathname === '/login' || pathname === '/admin' ? 'noindex, nofollow' : 'index, follow');
    const entry = SEO_DATA[pathname];
    const fallbackPage = pageTitleForPath(pathname);

    document.title = entry
      ? entry.title
      : fallbackPage
      ? `${fallbackPage} | Dream Country Visas`
      : 'Dream Country Visas';

    setMetaTag(
      'description',
      entry
        ? entry.description
        : 'Dream Country Visas — Residency, Citizenship and Real Estate Investment solutions across 50+ countries.'
    );

    setMetaTag('keywords', entry?.keywords || '');

    const origin = getCanonicalOrigin();
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '');
    setCanonicalLink(`${origin}${cleanPath}`);
    setHreflangLinks(cleanPath);
  }, [pathname]);

  return null;
}

// /login and /admin get their own minimal navbar and no footer —
// the rest of the site keeps the full marketing Navbar + Footer.
function Chrome({ children }) {
  const { pathname } = useLocation();
  const pageExists = isKnownPage(pathname);
  const isAdminArea = pageExists && (pathname === '/login' || pathname.startsWith('/admin'));

  return (
    <>
      {isAdminArea ? <AdminNavbar /> : <Navbar />}
      <Suspense fallback={<main className="container section" role="status">Loading page…</main>}>
        {pageExists ? children : <Navigate to="/" replace />}
      </Suspense>
      {!isAdminArea && <Footer />}
      {!isAdminArea && pageExists && <ChatBot />}
    </>
  );
}

function Home() {
  const [showAutoPopup, setShowAutoPopup] = useState(false);

  // Auto-open the consultation popup 7 seconds after landing on the
  // home page. Only runs once per visit to this page.
  useEffect(() => {
    const timer = setTimeout(() => setShowAutoPopup(true), 7000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <main>
      <Hero />
      <Destinations />
      <Services />
      <Properties />
      <SuccessStory />
      <Testimonials />
            <Team />
            <FAQ />
      <Contact />
      <ConsultationModal
        open={showAutoPopup}
        onClose={() => setShowAutoPopup(false)}
      />
    </main>
  );
}

function NormalizePagePath({ children }) {
  const location = useLocation();
  const legacyTarget = getLegacyRedirect(location.pathname);
  if (legacyTarget) {
    return <Navigate to={{ pathname: legacyTarget, search: location.search, hash: location.hash }} replace />;
  }
  if (!isKnownPage(location.pathname)) {
    return <Navigate to="/" replace />;
  }
  const normalized = normalizePagePath(location.pathname);
  if (normalized !== location.pathname) {
    return <Navigate to={{ pathname: normalized, search: location.search, hash: location.hash }} replace />;
  }
  return children;
}

export default function App() {
  return (
        <BrowserRouter>
      <NormalizePagePath>
      <ScrollToTop />
      <SEO />
      <Chrome>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/citizenship/:slug" element={<CountryPage />} />
          <Route path="/citizenship" element={<CitizenshipOverview />} />
          <Route path="/residency/:slug" element={<ResidencyPage />} />
          <Route path="/residency" element={<ResidencyOverview />} />
          <Route path="/realestate/:slug" element={<RealEstatePage />} />
          <Route path="/realestate" element={<RealEstateOverview />} />
          <Route path="/services/:slug" element={<OtherservicePage />} />
          <Route path="/other-services" element={<OtherServiceOverview />} />
          <Route path="/pr/:slug" element={<PRPage />} />
          <Route path="/pr" element={<PROverview />} />
          <Route path="/policies/:slug" element={<PolicyPage />} />
          <Route path="/licenses" element={<LicensePage />} />
          <Route path="/license" element={<LicensePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Chrome>
      </NormalizePagePath>
    </BrowserRouter>
  );
}
