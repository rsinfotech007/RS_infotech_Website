import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Phone, ChevronDown, LogIn } from "lucide-react";

const serviceLinks = [
  { name: "IT Services", path: "/services#it-services" },
  { name: "Staffing Solutions", path: "/services#staffing" },
  { name: "Software Development", path: "/services#software" },
  { name: "AI Automation", path: "/services#automation" },
];

const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || "https://app.example.com";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const { pathname } = useLocation();

  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  // Escape or a click outside the header closes any open menu.
  useEffect(() => {
    if (!menuOpen && !servicesOpen) return;
    const onKey = (e) => e.key === "Escape" && closeMenu();
    const onDown = (e) => !e.target.closest(".navbar") && closeMenu();
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [menuOpen, servicesOpen]);

  // Stop the page scrolling behind the open mobile menu.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={closeMenu}>
          <img
            src="/images/logo.png"
            alt="R&S Info Tech"
            className="company-logo"
            width="190"
            height="65"
          />
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>

        <nav
          id="primary-nav"
          aria-label="Primary"
          className={menuOpen ? "nav-links active" : "nav-links"}
        >
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/about" onClick={closeMenu}>
            About Us
          </NavLink>

          <div className="nav-dropdown">
            <button
              className={
                pathname === "/services"
                  ? "dropdown-trigger current"
                  : "dropdown-trigger"
              }
              onClick={() => setServicesOpen(!servicesOpen)}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
            >
              Services
              <ChevronDown
                size={16}
                className={servicesOpen ? "rotate-icon" : ""}
              />
            </button>

            <div className={servicesOpen ? "dropdown-menu show" : "dropdown-menu"}>
              {serviceLinks.map((service) => (
                <Link key={service.path} to={service.path} onClick={closeMenu}>
                  {service.name}
                </Link>
              ))}
              <Link to="/services" onClick={closeMenu}>
                View All Services →
              </Link>
            </div>
          </div>

          <NavLink to="/industries" onClick={closeMenu}>
            Industries
          </NavLink>
          <NavLink to="/contact" onClick={closeMenu}>
            Contact
          </NavLink>

          <a href={PORTAL_URL} className="nav-contact nav-login">
            <LogIn size={16} />
            Client Login
          </a>

          <a href="tel:9935719755" className="nav-contact">
            <Phone size={16} />
            Call Us
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
