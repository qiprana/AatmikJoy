
/* Aatmik Joy - dependency-free front-end prototype.
 * Public navigation, filters, search and the sample member journey work offline.
 * IMPORTANT: This is NOT authentication. There is no API, database, persistence,
 * real approval, email delivery or health-record storage. Never add real intake
 * collection to this demo without a separately designed, secure backend.
 */
(() => {
 'use strict';
 const start = () => {
  /** @param {string} selector @returns {HTMLElement} */
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const asset = name => (window.AATMIK_ASSETS && window.AATMIK_ASSETS[name]) || `assets/${name}`;
  const icon = name => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalize = value => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  // Highlight text using escaped fragments. User input is never used as markup
  // or as a regular expression; queries such as "[" are safe.
  const highlight = (text, query) => {
   const needle = String(query).trim().toLowerCase();
   if (!needle) return escapeHTML(text);
   let result = '', cursor = 0;
   const haystack = String(text).toLowerCase();
   let index = haystack.indexOf(needle, cursor);
   while (index !== -1) {
    result += escapeHTML(text.slice(cursor,index)) + '<mark>' + escapeHTML(text.slice(index,index+needle.length)) + '</mark>';
    cursor = index + needle.length;
    index = haystack.indexOf(needle,cursor);
   }
   return result + escapeHTML(text.slice(cursor));
  };

  // These URLs and titles came from the material supplied for this website.
  // Short questions are editorial prompts, not claimed article quotations.
  const articles = [
   {id:'understanding-consultation',addedAt:'2026-12-03T05:16:20Z',category:'health',label:'Ayurveda & Yoga',title:'A conversation about your wellbeing',prompt:'What happens during a consultation, and how can Ayurveda and Yoga become part of everyday life?',image:'reflection-health.webp',alt:'A quiet morning with flowers and a cup',source:'Read on AatmikJoy',url:'reflections/understanding-a-consultation/',local:true},
   {id:'what-is-aatmikjoy',addedAt:'2026-11-19T01:33:01Z',category:'health',label:'Personal Reflections',title:'What is AatmikJoy?',prompt:'What does the joy within feel like? Three encounters that keep this question alive.',image:'reflection-equanimity.webp',alt:'Quiet landscape with flowers and balanced stones',source:'Read on AatmikJoy',url:'reflections/what-is-aatmikjoy/',local:true},
   {id:'health-healing',addedAt:'2026-11-05T01:23:47Z',category:'health',label:'Health & Healing',title:'What is Health and Healing?',prompt:'What does it mean to explore health and healing as a whole-person journey?',image:'reflection-health.webp',alt:'A cup and flowers on a table in the morning light',source:'Read on AatmikJoy',url:'reflections/what-is-health-and-healing/',local:true},
   {id:'ayurveda-living',addedAt:'2026-11-19T23:18:50Z',category:'ayurveda',label:'Ayurveda',title:'Ayurveda - A Pathway to Healthy Living',prompt:'How might Ayurvedic wisdom become part of the way we approach everyday life?',image:'reflection-ayurveda.webp',alt:'A mortar, herbs and a brass vessel on a sunlit table',source:'Read on AatmikJoy',url:'reflections/ayurveda-a-pathway-to-healthy-living/',local:true},
   {id:'yoga-identity',addedAt:'2026-11-19T23:18:52Z',category:'yoga',label:'Yoga & Inner Inquiry',title:'Yoga - What Are We Identified With?',prompt:'A question to sit with: what do we take ourselves to be?',image:'reflection-yoga.webp',alt:'A person sitting quietly with a view of sunrise hills',source:'Read on AatmikJoy',url:'reflections/yoga-what-are-we-identified-with/',local:true},
   {id:'ayurveda-professionals',category:'ayurveda',label:'Ayurveda',title:'Ayurveda for Professionals',prompt:'Explore the resource you shared from Kerala Ayurveda Academy - USA.',image:'reflection-professionals.webp',alt:'A stack of books with small flowers in warm light',source:'Resource linked through Notion',url:'https://app.notion.com/Ayurveda-for-Professionals-Sridevi-Nagaraj-Kerala-Ayurveda-Academy-USA-3864aeae774f80cd9045f22207957721?pvs=21'},
   {id:'equanimity',category:'yoga',label:'Yoga & Inner Inquiry',title:'Equanimity through Right Perspective',prompt:'An invitation to reflect on perspective and the way we meet life.',image:'reflection-equanimity.webp',alt:'Balanced stones and a small flower overlooking hills',source:'Yoga Bharati',url:'https://yogabharati.org/article-blog/equanimity-through-right-perspective-2024'},
   {id:'samyoga',category:'women',label:"Women's Wellbeing",title:"Samyoga for Women's Wellbeing",prompt:'Explore the shared resource on a whole-person approach to women\u2019s wellbeing.',image:'reflection-women.webp',alt:'A pink lotus opening in golden sunlight',source:'Original page on Notion',url:'https://app.notion.com/Samyoga-for-Women-s-Wellbeing-32e4aeae774f80d2ad90f51c0085d479?pvs=21'}
  ];


  // Editorial reading room: AatmikJoy writing first; external resources below.
  // Search and topic filters remain available without occupying the first screen.
  let selectedCategory = 'all';
  let reflectionView = 'latest';
  const viewSwitchers = Array.from(document.querySelectorAll('[data-reflection-view]'));
  // Dates represent when the articles were added to the preview site, not
  // necessarily when the author's original writing was first published.
  const newestFirst = (a,b) => (Date.parse(b.addedAt || '1970-01-01') || 0) - (Date.parse(a.addedAt || '1970-01-01') || 0);
  const articleThemes = [
    {category:'health',title:'Health & Healing'},
    {category:'ayurveda',title:'Ayurveda'},
    {category:'yoga',title:'Yoga & Inner Inquiry'},
    {category:'women',title:"Women's Wellbeing"}
  ];
  const reflectionSearch = $('#reflection-search');
  const topicSelect = $('#reflection-topic-select');
  const searchToggle = $('#reflection-search-toggle');
  const searchPanel = $('#reflection-search-panel');

  const makeReflectionCard = (a, query) =>
    '<a class="reflection-card" href="' + escapeHTML(a.url) + '" aria-label="Read ' + escapeHTML(a.title) + '">' +
      '<span class="reflection-image-wrap"><img class="reflection-image" src="' + asset(a.image) + '" alt="' + escapeHTML(a.alt) + '" loading="lazy" width="640" height="292"></span>' +
      '<div class="reflection-body"><span class="article-tag">' + highlight(a.label,query) + '</span><h2>' + highlight(a.title,query) + '</h2><p>' + highlight(a.prompt,query) + '</p>' +
      '<span class="aj-reading-card-action">Read reflection <span aria-hidden="true">↗</span></span></div></a>';

  const makeSharedResource = (a, query) =>
    '<a class="aj-reading-resource" href="' + escapeHTML(a.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + escapeHTML(a.title) + ' (opens in a new tab)">' +
      '<span class="aj-reading-resource-source">' + escapeHTML(a.source) + '</span>' +
      '<h3>' + highlight(a.title,query) + '</h3>' +
      '<p>' + highlight(a.prompt,query) + '</p>' +
      '<span class="aj-reading-resource-action">Explore resource <span aria-hidden="true">↗</span></span></a>';

  const renderReflections = () => {
    const query = reflectionSearch.value.trim().slice(0,120);
    const q = normalize(query);
    const matches = articles.filter(a =>
      (selectedCategory === 'all' || a.category === selectedCategory) &&
      normalize(a.title + ' ' + a.label + ' ' + a.prompt + ' ' + (a.local ? '' : (a.source || ''))).includes(q));
    const originals = matches.filter(a => a.local).sort(newestFirst);
    const resources = matches.filter(a => !a.local);
    const grid = $('#reflection-grid');
    grid.dataset.view = reflectionView;
    grid.innerHTML = reflectionView === 'themes'
      ? articleThemes.map(theme => {
          const items = originals.filter(a => a.category === theme.category);
          if (!items.length) return '';
          return '<div class="aj-reflection-theme-heading"><h3>' + escapeHTML(theme.title) + '</h3><span>' +
            items.length + ' ' + (items.length===1?'reflection':'reflections') + '</span></div>' +
            items.map(a => makeReflectionCard(a,query)).join('');
        }).join('')
      : originals.map(a => makeReflectionCard(a,query)).join('');
    $('#reflection-list-title').textContent = reflectionView === 'themes' ? 'Browse by theme' : 'Latest reflections';
    viewSwitchers.forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.reflectionView === reflectionView));
    });
    $('#reflection-resource-grid').innerHTML = resources.map(a => makeSharedResource(a,query)).join('');
    $('#reflections-further-reading').hidden = resources.length === 0;
    $('#no-reflections').hidden = matches.length !== 0;
    $('#reflection-count').textContent =
      originals.length + ' AatmikJoy ' + (originals.length === 1 ? 'reflection' : 'reflections') +
      ((q || selectedCategory !== 'all') ? ' · ' + resources.length + ' shared ' + (resources.length === 1 ? 'resource' : 'resources') : '');
    $('#clear-reflection-search').hidden = !query.length;
  };

  const setReflectionSearchOpen = (open, reset=false) => {
    searchPanel.hidden = !open;
    searchToggle.setAttribute('aria-expanded',String(open));
    searchToggle.setAttribute('aria-label',open ? 'Close reflection search' : 'Search reflections');
    searchToggle.querySelector('span').textContent = open ? 'Close search' : 'Search';
    if (!open && reset) {reflectionSearch.value=''; renderReflections();}
    if (open) reflectionSearch.focus();
  };
  searchToggle.addEventListener('click', () => {
    const open = searchToggle.getAttribute('aria-expanded') !== 'true';
    setReflectionSearchOpen(open,!open);
  });
  reflectionSearch.addEventListener('input', renderReflections);
  reflectionSearch.addEventListener('keydown', e => {
    if (e.key === 'Escape') {setReflectionSearchOpen(false,true);searchToggle.focus();}
  });
  $('#clear-reflection-search').addEventListener('click', () => {
    reflectionSearch.value='';renderReflections();reflectionSearch.focus();
  });
  viewSwitchers.forEach(button => button.addEventListener('click', () => {
    reflectionView = button.dataset.reflectionView === 'themes' ? 'themes' : 'latest';
    renderReflections();
  }));
  topicSelect.addEventListener('change', () => {
    selectedCategory=topicSelect.value;renderReflections();
  });
  $('#reset-reflections').addEventListener('click', () => {
    selectedCategory='all';topicSelect.value='all';reflectionSearch.value='';
    setReflectionSearchOpen(false,false);renderReflections();topicSelect.focus();
  });
  renderReflections();

  $('#jump-to-request').addEventListener('click',e => { e.preventDefault(); document.getElementById('journey-content').scrollIntoView({behavior:'smooth',block:'start'}); });
  // Mobile menu: all page links remain available at small widths.
  const menuButton = $('#menu-toggle'), nav = $('#primary-nav');
  const setMenu = open => {
   menuButton.setAttribute('aria-expanded',String(open));
   menuButton.setAttribute('aria-label',open?'Close menu':'Open menu');
   menuButton.querySelector('use').setAttribute('href',open?'#i-close':'#i-menu');
   nav.classList.toggle('is-open',open);
  };
  menuButton.addEventListener('click',() => setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e => {if (!e.target.closest('.site-header')) setMenu(false);});
  document.addEventListener('keydown',e => {
   if (e.key==='Escape' && menuButton.getAttribute('aria-expanded')==='true') {setMenu(false);menuButton.focus();}
  });
  window.matchMedia('(min-width: 931px)').addEventListener('change',e => {if(e.matches)setMenu(false);});

  // In-memory demo state only. Nothing is written to storage, cookies or a URL.
  const demo = {stage:'request',name:'Alex',approved:false,requested:false,memberOpen:false,intakePart:0,complete:false};
  const pageTitles = {home:'The Joy of Just Being',today:'Today · My Sanctuary',explore:'Explore Wisdom',glimpses:'What is AatmikJoy?',connect:'Connect',voice:'The Voice',journey:'My Journey of Learning & Healing',reflections:'My Reflections',products:'Explorations',vedini:'Vedini',bitbybit:'BitbyBit',swaadhaya:'Swaadhaya',join:'Join',member:'Member Preview'};
  let lastRoute = '';
  const focusHeading = container => {
   const heading = Array.from(container.querySelectorAll('h1,h2')).find(h => h.getClientRects().length);
   if (heading) {heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
  };
  const renderMember = () => {
   $('#member-gate').hidden = demo.memberOpen;
   $('#member-dashboard').hidden = !demo.memberOpen;
   $('#member-name').textContent = demo.name || 'Alex';
  };
  const parseRoute = () => {
   let hash = window.location.hash.replace(/^#\/?/,'');
   try { hash=decodeURIComponent(hash); } catch (_) { hash='home'; }
   const [rawPage='home',sub=''] = hash.split('/');
   // Backward-compatible old bookmarks now open Daily Rhythm under Connect.
   // Honor earlier bookmarks without reviving the retired Paths page.
   const page = (rawPage === 'spaces' || rawPage === 'explorations') ? 'products' : (rawPage === 'glimpses' ? 'reflections' : ((rawPage === 'paths' || (rawPage === 'home' && sub === 'rhythm')) ? 'explore' : rawPage));
   return {page:Object.hasOwn(pageTitles,page)?page:'home',sub};
  };
  const renderRoute = (initial=false) => {
   if (window.location.hash.replace(/^#\/?/,'').split('/')[0] === 'glimpses') { window.location.replace('reflections/what-is-aatmikjoy/'); return; }
   if($('#site-search-dialog').open) $('#site-search-dialog').close();
   const {page,sub} = parseRoute();
   const samePage = lastRoute === page;
   $$('.page').forEach(el => {el.hidden=el.dataset.page!==page;});
   $$('[data-nav]').forEach(link => {
    if(link.dataset.nav===page || (['today','vedini','bitbybit','swaadhaya'].includes(page) && link.dataset.nav==='products') || (page==='reflections' && link.dataset.nav==='reflections') || (page==='journey' && link.dataset.nav==='voice') || (page==='voice' && link.dataset.nav==='voice')) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
   });
   setMenu(false);
   if(page==='member') renderMember();
   document.title = `Aatmik Joy | ${pageTitles[page]}`;
   const view = $(`#page-${page}`);
   if(!initial) focusHeading(view);
   if(page==='explore' && sub) {
    // Deep links reveal the related subject on Explore, instead of a retired Paths accordion.
    const alias={rhythm:'ayurveda',food:'nutrition',emotions:'psychology',inner:'yoga',breath:'centering',presence:'centering',compassion:'counselling',music:'psychology',eft:'psychology',reflection:'yoga'};
    const topic=alias[sub]||sub;
    const detail=document.getElementById('explore-'+topic);
    if(detail && detail.matches('details.aj-explore-topic')) {
      detail.open=true;
      requestAnimationFrame(() => { detail.scrollIntoView({behavior:'instant',block:'start'}); });
    } else { window.scrollTo({top:0,behavior:'instant'}); }

   } else if(!initial || !window.location.hash) {
    window.scrollTo({top:0,behavior:'instant'});
   }
   lastRoute=page;
  };
  const go = page => {
   const hash=`#/${page}`;
   if(window.location.hash===hash) renderRoute();
   else window.location.hash=hash;
  };
  window.addEventListener('hashchange',() => renderRoute());
  $('.skip-link').addEventListener('click',e => {e.preventDefault();$('#main-content').focus();$('#main-content').scrollIntoView();});
  document.addEventListener('click',e => {
   const link=e.target.closest('a[href^="#/"]');
   if(!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
   if($('#site-search-dialog').open) $('#site-search-dialog').close();
   if(link.getAttribute('href')===window.location.hash) {e.preventDefault();renderRoute();}
  });

  // Day tabs support click, arrow keys, Home and End.
  const rhythmCopy = {
   morning:{kicker:'A gentle beginning',title:'Arrive before you rush.',text:"Notice the light. Take a quiet moment to check in with yourself before the day's demands begin.",prompt:'What kind of beginning would feel nourishing today?'},
   midday:{kicker:'A moment to nourish',title:'Make room for a pause.',text:'Step away from the rush for a moment. Notice your meal, your surroundings, and the pace at which you move through the middle of the day.',prompt:'Where could you create a little more space today?'},
   evening:{kicker:'A softer landing',title:'Let the day settle.',text:'Make a little space between doing and resting. A quiet page, a gentle stretch, or a moment of gratitude can become a personal evening ritual.',prompt:'What would help you leave the day with kindness?'}
  };
  const selectDay = day => {
   const copy=rhythmCopy[day];
   if(!copy)return;
   $$('[data-day]').forEach(tab => {const active=tab.dataset.day===day;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
   $('#rhythm-panel').setAttribute('aria-labelledby',`day-${day}`);
   for (const key of ['kicker','title','text','prompt']) $(`#rhythm-${key}`).textContent=copy[key];
   $('.rhythm-card').dataset.day=day;
  };
  const dayTabs=$$('[data-day]');
  dayTabs.forEach((tab,index) => {
   tab.addEventListener('click',() => selectDay(tab.dataset.day));
   tab.addEventListener('keydown',e => {
    let next;
    if(e.key==='ArrowRight') next=(index+1)%dayTabs.length;
    else if(e.key==='ArrowLeft') next=(index+dayTabs.length-1)%dayTabs.length;
    else if(e.key==='Home') next=0;
    else if(e.key==='End') next=dayTabs.length-1;
    else return;
    e.preventDefault();selectDay(dayTabs[next].dataset.day);dayTabs[next].focus();
   });
  });

  // Native <dialog> search: actual searchable links, no decorative dummy input.
  const searchPages = [
   {title:'Home',label:'AatmikJoy · The Joy of Just Being',url:'#/home',keywords:'joy wholeness wellbeing'},
   {title:'Explore',label:'Ayurveda, Yoga and the inner life',url:'#/explore',keywords:'ayurveda yoga therapy psychology wisdom'},
   {title:'Ayurvedic Wisdom',label:'Life, individuality, seasons and balance',url:'#/explore/ayurveda',keywords:'daily rhythm dinacharya individuality'},
   {title:'Ayurvedic Nutrition',label:'Food, digestion and nourishment',url:'#/explore/nutrition',keywords:'food digestion nourishment'},
   {title:'Herbs & the Living World',label:'Plants and nature',url:'#/explore/herbs',keywords:'plants herbs living world'},
   {title:'Yogic Wisdom',label:'Awareness, self-study, being',url:'#/explore/yoga',keywords:'yoga philosophy'},
   {title:'Yoga as Therapy',label:'Individualized Yoga practices',url:'#/explore/yoga-therapy',keywords:'yoga therapy movement breath rest individual'},
   {title:'Yoga as Dinacharya',label:'Yoga as part of daily living',url:'#/explore/yoga-dinacharya',keywords:'daily routine dinacharya yoga morning daily practice'},
   {title:'Centering Practices',label:'Mind, body and breath',url:'#/explore/centering',keywords:'meditation breath'},
   {title:'Ayurvedic & Yogic Psychology',label:'Mind and emotional patterns',url:'#/explore/psychology',keywords:'emotions psychology'},
   {title:'Self-Enquiry & Inner Work',label:'Reflection and emotional awareness',url:'#/explore/counselling',keywords:'self enquiry self inquiry inner work reflection emotions journaling counselling'},
   {title:'Energy & Subtle Awareness',label:'Prana, Yoga, Ayurveda and subtle practices',url:'#/explore/energy',keywords:'energy subtle awareness prana pranamaya kosha ayurveda yoga nadi shodhana bhramari pranic energization technique PET vata marma points acupressure EFT tapping emotional freedom techniques reiki thetahealing theta healing meditation'},
   {title:'Today',label:'Personal journal, emotion flush, practice timers',url:'#/today',keywords:'daily thought journal centering self-care'},
   {title:'What is AatmikJoy?',label:'Reflection - My Grandmom, My Ayurveda Teachers and An acquaintance',url:'reflections/what-is-aatmikjoy/',keywords:'inner joy stories grandmom teachers'},
   {title:'Reflections',label:'Articles and personal reflections',url:'#/reflections',keywords:'health healing writing reading'},
   {title:'What is Health and Healing?',label:'Full article on AatmikJoy',url:'reflections/what-is-health-and-healing/',keywords:'health healing balance'},
   {title:'Connect',label:'An open invitation, contact and personalized wellbeing',url:'#/connect',keywords:'contact email conversation connection personalized wellbeing ayurveda yoga'},
   {title:'Understanding a consultation',label:'Preparation, listening, assessment and everyday practice',url:'reflections/understanding-a-consultation/',keywords:'consultation preparation assessment personalized Ayurveda Yoga'},
   {title:'The Voice',label:'The person and questions behind AatmikJoy',url:'#/voice',keywords:'about aatmikjoy human voice software engineer personal reflections curiosity who are we'},
   {title:'My Journey of Learning & Healing',label:'Personal healing, training, curiosity, and continuing studies',url:'#/journey',keywords:'my journey about me the voice qualifications certifications basava acupuncture footzonology svyasa yoga bharati kerala ayurveda inner mba'},
   {title:'Personalized Ayurveda & Yoga',label:'Wellbeing guidance shaped around individual needs and rhythms',url:'#/connect',keywords:'personalization customization individual lifestyle nourishment yoga breath habits rest'},
   {title:'Explorations',label:'Tools, practices, and resources for everyday wellbeing and learning',url:'#/explorations',keywords:'spaces tools projects modules today wellbeing companion bitbybit swaadhaya vedini innerdivine ayurveda yoga practice learning'},
   {title:'Ayurveda & Yoga as Therapy',label:'Explore the approach to individual wellbeing',url:'#/connect',keywords:'ayurveda yoga therapy consultation lifestyle daily routine'},
   {title:'Vedini.stream',label:'Sacred chants and meanings',url:'https://vedini.stream/',keywords:'vedini chanting sanskrit verse meaning',external:true},
   {title:'InnerDivine',label:'Affirmations, intention, meditation',url:'https://qiprana.github.io/InnerDivine/',keywords:'affirmations inner connection meditation',external:true},
   {title:'Request to Join',label:'Prototype - request, profile and intake',url:'#/join',keywords:'join request membership'},
   {title:'Member Area',label:'Prototype - sample member space',url:'#/member',keywords:'member login'}
  ];
  const searchIndex = [...searchPages,...articles.map(a => ({title:a.title,label:`Reflection - ${a.label}`,url:a.url,keywords:a.prompt,external:!a.local}))];
  const dialog=$('#site-search-dialog');
  const updateSearch = () => {
   const query=$('#site-search-input').value.trim().slice(0,120), q=normalize(query);
   const matches=q?searchIndex.filter(item=>normalize(`${item.title} ${item.label} ${item.keywords}`).includes(q)):searchPages.filter(item=>['Home','Explore','Ayurvedic Nutrition','Reflections','Connect','Explorations','Today','Yoga as Dinacharya'].includes(item.title));
   $('#site-search-results').innerHTML=matches.length?matches.map(item=>`<a class="search-result" href="${escapeHTML(item.url)}" ${item.external?'target="_blank" rel="noopener noreferrer"':''}><span><strong>${highlight(item.title,query)}</strong><small>${highlight(item.label,query)}${item.external?' - opens original in a new tab':''}</small></span>${icon(item.external?'external':'arrow')}</a>`).join(''):'<p class="search-none">No matches. Try a topic such as Ayurveda, Yoga, rhythm or healing.</p>';
   $('#site-search-status').textContent=`${matches.length} ${q?'results':'suggestions'}`;
  };
  $('#open-site-search').addEventListener('click',() => {
   setMenu(false);updateSearch();dialog.showModal();document.body.classList.add('dialog-open');$('#site-search-input').focus();
  });
  $('#close-site-search').addEventListener('click',()=>dialog.close());
  $('#site-search-input').addEventListener('input',updateSearch);
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();}});
  dialog.addEventListener('close',()=>document.body.classList.remove('dialog-open'));
  dialog.addEventListener('click',e=> {if(e.target===dialog) {const r=dialog.getBoundingClientRect();if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();}});

  // Join progression is demonstrative, and must never be treated as an access
  // control boundary. Only a server can authorize real access in a live service.
  const setIntakePart = part => {
   demo.intakePart=Math.max(0,Math.min(2,part));
   $$('.intake-part').forEach(fieldset=> {const active=Number(fieldset.dataset.intakePart)===demo.intakePart;fieldset.hidden=!active;fieldset.disabled=!active;});
   $('#intake-progress-text').textContent=`Part ${demo.intakePart+1} of 3`;
   $('#intake-progress-fill').style.width=`${(demo.intakePart+1)/3*100}%`;
   $('#intake-back').hidden=demo.intakePart===0;
   $('#intake-next').hidden=demo.intakePart===2;
   $('#intake-finish').hidden=demo.intakePart!==2;
  };
  const showStage = (stage,shouldFocus=true) => {
   if(['profile','intake','complete'].includes(stage) && !demo.approved) stage='request';
   demo.stage=stage;
   $$('.journey-stage').forEach(el=> {el.hidden=el.dataset.stage!==stage;});
   const step={request:1,pending:2,approved:2,profile:3,intake:4,complete:4}[stage] || 1;
   $$('[data-journey-step]').forEach(el=> {
    const num=Number(el.dataset.journeyStep);
    if(num===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
    el.classList.toggle('completed',num<step || stage==='complete');
   });
   if(shouldFocus && !$('#page-join').hidden) {
    const active=$(`[data-stage="${stage}"]`);
    requestAnimationFrame(()=>{focusHeading(active);$('#journey-content').scrollIntoView({behavior:motion(),block:'start'});});
   }
  };
  const resetDemo = () => {
   Object.assign(demo,{stage:'request',name:'Alex',approved:false,requested:false,memberOpen:false,intakePart:0,complete:false});
   for(const id of ['#join-request-form','#profile-form','#intake-form']) $(id).reset();
   $('#join-name').setCustomValidity('');$('#profile-name').setCustomValidity('');
   $$('[data-practice]').forEach(input=>{input.checked=false;});
   $('#practice-count').textContent='0 of 3 sample practices explored';
   setIntakePart(0);showStage('request',false);renderMember();
  };
  $('#fill-sample').addEventListener('click',()=> {
   $('#join-name').value='Alex';$('#join-name').setCustomValidity('');$('#join-email').value='alex@example.com';
   $('#join-intention').value='I am exploring a gentler daily rhythm. These are sample details.';
   $('#join-interest').value='whole';$('#demo-consent').checked=true;
  });
  const validateName = input => {
   const valid=input.value.trim().length>0;
   input.setCustomValidity(valid?'':'Please enter a fictional name.');
   if(!valid)input.reportValidity();return valid;
  };
  $('#join-name').addEventListener('input',()=>$('#join-name').setCustomValidity(''));
  $('#profile-name').addEventListener('input',()=>$('#profile-name').setCustomValidity(''));
  $('#join-request-form').addEventListener('submit',e=> {
   e.preventDefault();
   if(!validateName($('#join-name')) || !e.currentTarget.reportValidity())return;
   demo.name=$('#join-name').value.trim().slice(0,80);demo.requested=true;demo.approved=false;
   showStage('pending');
  });
  $('#demo-approve').addEventListener('click',()=> {if(!demo.requested)return;demo.approved=true;showStage('approved');});
  $('#begin-profile').addEventListener('click',()=> {if(!demo.approved)return;$('#profile-name').value=demo.name;showStage('profile');});
  $('#profile-form').addEventListener('submit',e=> {
   e.preventDefault();if(!demo.approved || !validateName($('#profile-name')) || !e.currentTarget.reportValidity())return;
   demo.name=$('#profile-name').value.trim().slice(0,80);setIntakePart(0);showStage('intake');
  });
  $('#intake-next').addEventListener('click',()=> {if(!demo.approved)return;setIntakePart(demo.intakePart+1);});
  $('#intake-back').addEventListener('click',()=>setIntakePart(demo.intakePart-1));
  $('#intake-form').addEventListener('submit',e=> {
   e.preventDefault();
   if(!demo.approved || demo.intakePart!==2 || !e.currentTarget.reportValidity())return;
   demo.complete=true;showStage('complete');
  });
  $$('[data-restart-journey]').forEach(button=>button.addEventListener('click',()=> {resetDemo();showStage('request');}));
  $('#open-demo-space').addEventListener('click',()=> {demo.memberOpen=true;go('member');});
  $('#preview-member').addEventListener('click',()=> {demo.name=demo.name||'Alex';demo.approved=true;demo.memberOpen=true;renderMember();focusHeading($('#member-dashboard'));});
  $('#leave-demo').addEventListener('click',()=> {resetDemo();focusHeading($('#member-gate'));});
  $('#review-demo-profile').addEventListener('click',()=> {
   demo.approved=true;$('#profile-name').value=demo.name;showStage('profile',false);go('join');
   setTimeout(()=>showStage('profile'),80);
  });
  $$('[data-practice]').forEach(input=>input.addEventListener('change',()=> {
   const n=$$('[data-practice]').filter(el=>el.checked).length;
   $('#practice-count').textContent=`${n} of 3 sample practices explored`;
  }));

  // Clear browser-restored form controls on a fresh load. This application makes
  // zero network requests beyond local files, and uses no analytics or storage.
  resetDemo();renderReflections();renderRoute(true);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

