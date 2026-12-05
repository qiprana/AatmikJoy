/* AatmikJoy Reflection articles: accessible scroll-aware chapter navigation.
   Works on the existing anchor sections without editing the original writing. */
(() => {
  'use strict';
  const init = () => {
    if (!document.body.classList.contains('reflection-article')) return;
    const toc = document.querySelector('.article-grid aside.toc');
    if (!toc) return;
    const items = Array.from(toc.querySelectorAll('a[href^="#"]')).map(link => {
      let id = link.getAttribute('href').slice(1);
      try { id = decodeURIComponent(id); } catch (_) {}
      return { link, heading:document.getElementById(id), id };
    }).filter(item => item.heading && item.heading.closest('.article'));
    if (!items.length) return;
    const label = toc.querySelector('h2');
    if (!label) return;

    // The existing sidebar remains a sticky table of contents on desktop.
    // Mobile gets the same links behind a small expandable reading control.
    const linkList = document.createElement('div');
    linkList.id = 'aj-article-toc-links';
    linkList.className = 'aj-article-toc-links';
    items.forEach(item => linkList.appendChild(item.link));
    toc.appendChild(linkList);

    const toggle = document.createElement('button');
    toggle.className = 'aj-article-toc-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-controls',linkList.id);
    toggle.setAttribute('aria-expanded','false');
    toggle.innerHTML = '<span class="aj-article-toc-toggle-label">ON THIS PAGE</span>' +
      '<span class="aj-article-toc-current"></span>' +
      '<svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    toc.insertBefore(toggle,label);
    const currentLabel = toggle.querySelector('.aj-article-toc-current');

    let activeId = '';
    const setActive = id => {
      if (!items.some(item => item.id === id)) return;
      if (id === activeId) return;
      activeId = id;
      items.forEach(item => {
        const current = item.id === id;
        item.link.classList.toggle('is-current',current);
        if (current) item.link.setAttribute('aria-current','location');
        else item.link.removeAttribute('aria-current');
      });
      const item = items.find(entry => entry.id === id);
      currentLabel.textContent = item.link.textContent.trim();
    };
    const closeMenu = () => {
      toc.classList.remove('is-open');
      toggle.setAttribute('aria-expanded','false');
    };

    const updateFromScroll = () => {
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 84;
      const threshold = Math.max(headerHeight + 50,Math.min(window.innerHeight * .28,270));
      let current = items[0];
      for (const item of items) {
        if (item.heading.getBoundingClientRect().top <= threshold) current = item;
        else break;
      }
      setActive(current.id);
    };
    let pending = false;
    const scheduleUpdate = () => {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(() => {
        pending = false;
        updateFromScroll();
      });
    };

    toggle.addEventListener('click',() => {
      const open = !toc.classList.contains('is-open');
      toc.classList.toggle('is-open',open);
      toggle.setAttribute('aria-expanded',String(open));
    });
    items.forEach(item => item.link.addEventListener('click',() => {
      setActive(item.id);
      closeMenu();
      scheduleUpdate();
    }));
    document.addEventListener('click',event => {
      if (!toc.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown',event => {
      if (event.key === 'Escape' && toc.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });
    window.addEventListener('scroll',scheduleUpdate,{passive:true});
    window.addEventListener('resize',scheduleUpdate,{passive:true});
    window.addEventListener('hashchange',scheduleUpdate);
    setActive(items[0].id);
    document.body.classList.add('has-article-toc');
    scheduleUpdate();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded',init,{once:true});
  } else init();
})();
