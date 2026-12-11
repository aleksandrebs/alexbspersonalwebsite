/**
 * Progressive enhancements: sticky header state + section scrollspy.
 * Native CSS features when available; IntersectionObserver fallbacks otherwise.
 */

const header = document.querySelector(".site-header");
const stickySentinel = document.querySelector("[data-sticky-sentinel]");
const nav = document.querySelector(".nav");
const navLinks = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];

function setStuck(isStuck) {
  if (!header) return;
  header.classList.toggle("is-stuck", isStuck);
}

if (header && stickySentinel && "IntersectionObserver" in window) {
  const stuckObserver = new IntersectionObserver(
    ([entry]) => setStuck(!entry.isIntersecting),
    { threshold: [1] }
  );
  stuckObserver.observe(stickySentinel);
}

function setCurrentLink(activeLink) {
  navLinks.forEach((link) => {
    const isActive = link === activeLink;
    link.classList.toggle("target-current", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function syncNativeScrollspy() {
  const current = nav?.querySelector("a:target-current");
  setCurrentLink(current || null);
}

const supportsScrollTargetGroup = CSS.supports("scroll-target-group: auto");

if (supportsScrollTargetGroup) {
  syncNativeScrollspy();
  document.addEventListener("scrollend", syncNativeScrollspy);
} else if (navLinks.length && "IntersectionObserver" in window) {
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      const id = visible.target.id;
      const active = navLinks.find((link) => link.getAttribute("href") === `#${id}`);
      setCurrentLink(active || null);
    },
    { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}
