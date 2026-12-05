/* AatmikJoy chapter guides — progressive disclosure across main reading pages.
   Uses the existing responsive page markup, without changing hash routes. */
(function () {
  "use strict";
  function init() {
    const allGuides = Array.from(document.querySelectorAll(".aj-section-guide"));
    if (!allGuides.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const header = document.querySelector(".site-header");
    let pending = false;
    function headerOffset() {
      return header ? Math.ceil(header.getBoundingClientRect().height) + 12 : 12;
    }
    function close(guide) {
      guide.classList.remove("is-open");
      guide.querySelector(".aj-section-guide-toggle").setAttribute("aria-expanded", "false");
    }
    const guides = allGuides.map(guide => {
      const page = guide.closest(".page");
      const hero = page.querySelector(".aj-unified-hero, .aj-today-head");
      const toggle = guide.querySelector(".aj-section-guide-toggle");
      const name = guide.querySelector(".aj-guide-current");
      const links = Array.from(guide.querySelectorAll("[data-guide-target]")).map(button => {
        const target = document.getElementById(button.dataset.guideTarget);
        return target && {button, target};
      }).filter(Boolean);
      let manualUntil = 0;
      function select(item) {
        if (!item) return;
        const label = item.button.textContent.trim();
        name.textContent = label;
        links.forEach(link => {
          const active = link === item;
          link.button.classList.toggle("is-current",active);
          if (active) link.button.setAttribute("aria-current","location");
          else link.button.removeAttribute("aria-current");
        });
      }
      toggle.addEventListener("click", () => {
        const open = !guide.classList.contains("is-open");
        allGuides.forEach(close);
        if (open) {
          guide.classList.add("is-open");
          toggle.setAttribute("aria-expanded","true");
        }
      });
      links.forEach(item => item.button.addEventListener("click", () => {
        const offset = headerOffset();
        const top = Math.max(0, window.scrollY + item.target.getBoundingClientRect().top - offset);
        select(item);
        close(guide);
        manualUntil = Date.now() + (reducedMotion.matches ? 0 : 1100);
        window.scrollTo({top,behavior:reducedMotion.matches?"auto":"smooth"});
        if (!item.target.hasAttribute("tabindex") && !item.target.matches("a,button,input,summary")) {
          item.target.setAttribute("tabindex","-1");
        }
        item.target.focus({preventScroll:true});
      }));
      function refresh() {
        const visiblePage = !page.hidden && getComputedStyle(page).display !== "none";
        const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
        const nearReadingArea = window.scrollY > 80 && heroBottom < window.innerHeight * .65;
        const visible = visiblePage && nearReadingArea;
        guide.classList.toggle("is-visible",visible);
        if (!visible) {close(guide);return;}
        if (Date.now() < manualUntil) return;
        const limit = headerOffset()+65;
        let active = links[0];
        for (const link of links) {
          if (link.target.getBoundingClientRect().top <= limit) active = link;
        }
        select(active);
      }
      return {guide, refresh};
    });
    function update() {
      pending = false;
      guides.forEach(g => g.refresh());
    }
    function queue() {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    }
    document.addEventListener("pointerdown", event => {
      allGuides.forEach(guide => {
        if (guide.classList.contains("is-open") && !guide.contains(event.target)) close(guide);
      });
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      allGuides.forEach(guide => {
        if (guide.classList.contains("is-open")) {
          close(guide);
          guide.querySelector(".aj-section-guide-toggle").focus();
        }
      });
    });
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue,{passive:true});
    window.addEventListener("hashchange", () => {allGuides.forEach(close);queue();});
    window.addEventListener("pageshow",queue);
    queue();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded",init,{once:true});
  } else init();
})();
