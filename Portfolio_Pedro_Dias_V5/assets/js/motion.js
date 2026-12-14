(() => {
  const bar = document.getElementById('scroll-progress');
  const links = [...document.querySelectorAll('#menu a')];
  const sections = links.map(a => document.querySelector(a.hash));
  const filters = document.querySelectorAll('.filter');
  const projects = document.querySelectorAll('[data-project]');
  const status = document.getElementById('filter-status');
  let queued = false;
  function progress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const pos = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + pos + ')';
    let current = -1;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= innerHeight * .33) current = i;
    });
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    queued = false;
  }
  function queue() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(progress);
    }
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  filters.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    filters.forEach(item => {
      item.classList.toggle('active',item === button);
      item.setAttribute('aria-pressed',String(item === button));
    });
    let count = 0;
    projects.forEach(project => {
      project.hidden = selected !== 'all' && project.dataset.project !== selected;
      if (!project.hidden) count++;
    });
    status.textContent = count === 1 ? '1 projeto visível' : count + ' projetos visíveis';
    queue();
  }));
  progress();
})();
