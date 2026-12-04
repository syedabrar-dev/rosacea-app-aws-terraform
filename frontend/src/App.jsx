import { useEffect, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Detect from "./pages/Detect.jsx";
import Contact from "./pages/Contact.jsx";
import About from "./pages/About.jsx";
import DermatologistReview from "./pages/DermatologistReview.jsx";
import Signup from "./pages/Signup.jsx";
import Login from "./pages/Login.jsx";
import Chatbot from "./components/Chatbot.jsx";
import { API } from "./config.js";

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);
  return null;
}

function RequireSignedIn({ user, authChecked, children }) {
  const location = useLocation();
  if (!authChecked) {
    return <section className="auth-page"><p className="auth-loading" role="status">Checking your sign-in…</p></section>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  const [authUser, setAuthUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch(`${API}/auth/me`, { credentials: "include" })
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (active && response.ok) setAuthUser(result.user);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => { active = false; };
  }, []);

  return (
    <>
      <ScrollToTop />
      <header className={`nav ${pathname === "/contact" ? "nav--contact" : ""}`}>
        <div className="wrap nav__in">
          <NavLink to="/" className="brand" aria-label="DermaLens home">
            <span className="brand__mark" aria-hidden="true" />
            <span>DermaLens</span>
          </NavLink>
          <button
            className={`nav__menu-toggle${mobileNavOpen ? " nav__menu-toggle--open" : ""}`}
            type="button"
            aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileNavOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <nav id="primary-navigation" className={`nav__links${mobileNavOpen ? " nav__links--open" : ""}`} aria-label="Main">
            <NavLink to="/" end onClick={() => setMobileNavOpen(false)}>Home</NavLink>
            <details className={`nav__dropdown ${["/detect", "/dermatologist-review"].includes(pathname) ? "nav__dropdown--active" : ""}`}>
              <summary>Services <span aria-hidden="true">⌄</span></summary>
              <div className="nav__menu">
                <NavLink to="/detect" onClick={(event) => { event.currentTarget.closest("details").open = false; setMobileNavOpen(false); }}>AI Skin Scan</NavLink>
                <NavLink to="/dermatologist-review" onClick={(event) => { event.currentTarget.closest("details").open = false; setMobileNavOpen(false); }}>Dermatologist Review</NavLink>
              </div>
            </details>
            <NavLink to="/about" onClick={() => setMobileNavOpen(false)}>About</NavLink>
            <NavLink to="/contact" onClick={() => setMobileNavOpen(false)}>Contact</NavLink>
            {!authChecked ? (
              <span className="nav__auth-loading" aria-label="Checking account">…</span>
            ) : authUser ? (
              <NavLink to="/login" className="nav__account" aria-label={`Account for ${authUser.name}`} onClick={() => setMobileNavOpen(false)}>
                Hi, {authUser.name?.trim().split(/\s+/)[0] || "there"}
              </NavLink>
            ) : (
              <NavLink to="/login" onClick={() => setMobileNavOpen(false)}>Sign in</NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/detect" element={<RequireSignedIn user={authUser} authChecked={authChecked}><Detect /></RequireSignedIn>} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/dermatologist-review" element={<DermatologistReview />} />
          <Route path="/signup" element={<Signup onSignedIn={setAuthUser} />} />
          <Route path="/login" element={<Login onSignedIn={setAuthUser} />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="wrap">
          <nav className="footer__nav" aria-label="Footer navigation">
            <NavLink to="/">Home</NavLink>
            <Link to="/#how">How it works</Link>
            <NavLink to="/detect">AI skin scan</NavLink>
            <NavLink to="/dermatologist-review">Dermatologist review</NavLink>
            <NavLink to="/about">About DermaLens</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <Link to="/about#responsible-use">Privacy &amp; safe use</Link>
            {authUser ? <NavLink to="/login">My account</NavLink> : <NavLink to="/login">Sign in</NavLink>}
          </nav>
          <div className="footer__in">
            <span>© 2026 DermaLens</span>
            <span>AI-assisted screening. Not a medical diagnosis.</span>
          </div>
        </div>
      </footer>

      <Chatbot />
    </>
  );
}
