(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  menu.hidden = false;
  const closeMenu = () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  });
  const mobile = matchMedia('(max-width: 640px)');
  const updateMenu = () => { menu.hidden = !mobile.matches; closeMenu(); };
  mobile.addEventListener('change', updateMenu); updateMenu();

  // Un même objet traverse le planning, l’affectation et l’accueil personnel.
  // Le lecteur garde la main ; aucune annonce automatique au lecteur d’écran.
  const story = document.querySelector('.story');
  const storyButtons = [...document.querySelectorAll('[data-story-step]')];
  const play = document.querySelector('#story-play');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const captions = [
    ['Regarder avant d’ajouter.', 'Les projets et le quotidien occupent les mêmes personnes.'],
    ['Donner une place à la demande.', 'Une responsable, une date. Même sans projet associé.'],
    ['Retrouver son travail. Avancer.', 'Ana retrouve la tâche dans son accueil et la passe en cours.'],
    ['Garder le fil, ensemble.', 'Le nouvel état se retrouve dans le planning partagé.']
  ];
  let storyStep = 0;
  let playing = !reducedMotion.matches;
  let storyVisible = false;
  let storyTimer;
  const showStoryStep = step => {
    storyStep = step;
    story.dataset.step = String(step);
    storyButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === step)));
    const title = document.createElement('strong');
    title.textContent = captions[step][0];
    document.querySelector('#story-text').replaceChildren(title, document.createTextNode(` ${captions[step][1]}`));
    document.querySelector('.story-count').textContent = `0${step + 1}`;
    document.querySelector('.story-indicator').textContent = `0${step + 1} — 04`;
    document.querySelector('.dg-state').textContent = step === 3 ? 'En cours' : 'À faire';
  };
  const scheduleStory = () => {
    clearTimeout(storyTimer);
    story.classList.toggle('is-playing', playing && storyVisible && !document.hidden);
    play.setAttribute('aria-label', playing ? 'Mettre la démonstration en pause' : 'Lire la démonstration');
    play.firstElementChild.textContent = playing ? 'Ⅱ' : '▶';
    if (playing && storyVisible && !document.hidden) {
      storyTimer = setTimeout(() => { showStoryStep((storyStep + 1) % captions.length); scheduleStory(); }, 5200);
    }
  };
  storyButtons.forEach((button, index) => button.addEventListener('click', () => {
    playing = false;
    showStoryStep(index);
    scheduleStory();
  }));
  play.addEventListener('click', () => { playing = !playing; scheduleStory(); });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) { playing = false; scheduleStory(); }
  });
  document.addEventListener('visibilitychange', scheduleStory);
  new IntersectionObserver(entries => {
    storyVisible = entries[0].isIntersecting;
    scheduleStory();
  }, {threshold: 0.25}).observe(story);
  document.querySelector('.story-controls').hidden = false;
  scheduleStory();

  document.querySelector('.demo-controls').hidden = false;
  const insight = document.querySelector('#demo-insight');
  const initialInsight = insight.innerHTML;
  document.querySelectorAll('[data-layer]').forEach(button => button.addEventListener('click', () => {
    const all = button.dataset.layer === 'all';
    document.querySelector('.week-demo').classList.toggle('projects-only', !all);
    document.querySelectorAll('[data-layer]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (all) insight.innerHTML = initialInsight;
    else insight.textContent = 'Seules les tâches de projet sont affichées. Une case vide ne signifie pas que la personne est disponible : révélez le quotidien pour compléter la lecture.';
  }));

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const selectTab = (id, focus = false) => {
    tabs.forEach(tab => {
      const selected = tab.id === `tab-${id}`;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
      if (selected && focus) tab.focus();
    });
  };
  document.querySelector('.product-tabs').hidden = false;
  selectTab('planning');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab.id.replace('tab-', '')));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target !== undefined) { event.preventDefault(); selectTab(tabs[target].id.replace('tab-', ''), true); }
    });
  });
  document.querySelectorAll('[data-show-tab]').forEach(link => link.addEventListener('click', () => {
    selectTab(link.dataset.showTab);
    // L'ancre fait défiler la section ; le focus accompagne le changement de vue.
    document.getElementById(`tab-${link.dataset.showTab}`).focus({preventScroll:true});
  }));
  const dialog = document.querySelector('#capture-dialog');
  let trigger;
  document.querySelectorAll('.zoom-button').forEach(button => { button.hidden = false; });
  document.querySelectorAll('[data-image]').forEach(control => control.addEventListener('click', event => {
    event.preventDefault(); trigger = control;
    const original = document.querySelector(`.screenshot-link[data-image="${control.dataset.image}"] img`);
    const image = document.querySelector('#capture-image');
    image.src = original.src; image.alt = original.alt;
    document.querySelector('#capture-titre').textContent = document.querySelector(`#tab-${control.dataset.image} span`).textContent;
    dialog.showModal(); document.body.classList.add('dialog-open');
    document.querySelector('#fermer-capture').focus();
    document.querySelector('.dialog-image-wrap').scrollTo(0,0);
  }));
  document.querySelector('#fermer-capture').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => { document.body.classList.remove('dialog-open'); trigger?.focus({preventScroll:true}); });
})();
