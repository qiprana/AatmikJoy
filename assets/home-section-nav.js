/* AatmikJoy homepage section rail: view-aware, keyboard-friendly and mobile-expandable.
   Never changes the site's hash router; each button targets an existing section heading. */
(function () {
  "use strict";
  function init() {
    const home = document.getElementById("page-home");
    const rail = home && home.querySelector(".aj-home-quicknav");
    const hero = home && home.querySelector(".home-v8-hero");
    if (!home || !rail || !hero) return;
    const toggle = rail.querySelector(".aj-home-nav-toggle");
    const chapterTitle = rail.querySelector(".aj-chapter-current");

    const buttons = Array.from(rail.querySelectorAll("[data-home-section]"));
    const items = buttons.map(button => {
      const heading = document.getElementById(button.dataset.homeSection);
      return heading && {button, heading, section: heading.closest(".aj-home-chapter")};
    }).filter(Boolean);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const visibleMapButtons = Array.from(home.querySelectorAll(".aj-home-reading-map-card [data-home-chapter]"));
    visibleMapButtons.forEach(button => button.addEventListener("click", () => {
      const target = buttons.find(entry => entry.dataset.homeSection === button.dataset.homeChapter);
      if (target) target.click();
    }));
    let rafPending = false;
    let userScrollLock = 0;
    function setCurrent(item) {
      if (!item) return;
      const label = item.button.querySelector("span:last-child")?.textContent || item.button.textContent.trim();
      if (chapterTitle) chapterTitle.textContent = label;
      items.forEach(entry => {
        const current = entry === item;
        entry.button.classList.toggle("is-current",current);
        if(current) entry.button.setAttribute("aria-current","location"); else entry.button.removeAttribute("aria-current");
      });
      visibleMapButtons.forEach(button => {
        const current = button.dataset.homeChapter === item.heading.id;
        button.classList.toggle("is-current",current);
        if (current) button.setAttribute("aria-current","location");
        else button.removeAttribute("aria-current");
      });
    }
    const close = () => {
      rail.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    function isHomeVisible() {
      return !home.hidden && window.getComputedStyle(home).display !== "none";
    }
    function refresh() {
      rafPending = false;
      const visible = isHomeVisible() && hero.getBoundingClientRect().bottom < window.innerHeight * 0.72;
      rail.classList.toggle("is-visible", visible);
      if (!visible) { close(); return; }
      const guideline = 136;
      let active = items[0];
      for (const item of items) {
        if (item.section && item.section.getBoundingClientRect().top <= guideline) active = item;
      }
      if (Date.now() >= userScrollLock) {
        setCurrent(active);
      }
    }
    function scheduleRefresh() {
      if (!rafPending) { rafPending = true; requestAnimationFrame(refresh); }
    }
    toggle.addEventListener("click", () => {
      const open = !rail.classList.contains("is-open");
      rail.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (open) rail.querySelector(".aj-home-quicknav-links button.is-current")?.focus({preventScroll:true});
    });
    items.forEach(item => item.button.addEventListener("click", () => {
      const header = document.querySelector(".site-header");
      const offset = window.innerWidth <= 930 && header ? Math.ceil(header.getBoundingClientRect().height) + 9 : 90;
      const top = item.section.getBoundingClientRect().top + window.scrollY - offset;
      setCurrent(item);
      close();
      userScrollLock = Date.now() + (reducedMotion.matches ? 0 : 1100);
      window.scrollTo({top:Math.max(0, top), behavior:reducedMotion.matches?"instant":"smooth"});
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && rail.classList.contains("is-open")) {
        close();
        toggle.focus();
      }
    });
    document.addEventListener("pointerdown", event => {
      if (rail.classList.contains("is-open") && !rail.contains(event.target)) close();
    });
    window.addEventListener("scroll",scheduleRefresh,{passive:true});
    window.addEventListener("resize",() => { close(); scheduleRefresh(); },{passive:true});
    window.addEventListener("hashchange", () => { close(); scheduleRefresh(); });
    window.addEventListener("pageshow",scheduleRefresh);
    scheduleRefresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
