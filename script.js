// ===== Utilitários =====
function qs(sel, root = document) {
  return root.querySelector(sel);
}
function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

// ===== Inicialização =====
document.addEventListener('DOMContentLoaded', () => {
  // Ano no footer
  const yearElement = qs('#y');
  if (yearElement) yearElement.textContent = new Date().getFullYear();

  // Inicializar componentes
  initScrollReveal();
  initThemeSwitcher();
  initServicesCarousel();
  renderCommitsDemo();
  applyTitleThemed();

  // Substitui a seção "Processo" existente (sem injetar nova)
  setupProcessSection();

  // Tema inicial
  setTheme(1);
});

// ===== Scroll Reveal =====
function initScrollReveal() {
  const elements = qsa('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('in'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in');
      else {
        entry.target.classList.remove('in');
        // retrigger
        void entry.target.offsetWidth;
      }
    });
  }, { threshold: 0.15, rootMargin: '-10% 0px -10% 0px' });
  elements.forEach(el => observer.observe(el));
}

// ===== Theme Switcher + Avatar + Neon =====
function initThemeSwitcher() {
  const b1 = qs('#t1'), b2 = qs('#t2'), b3 = qs('#t3'), b4 = qs('#t4');
  if (b1) b1.addEventListener('click', () => setTheme(1));
  if (b2) b2.addEventListener('click', () => setTheme(2));
  if (b3) b3.addEventListener('click', () => setTheme(3));
  if (b4) b4.addEventListener('click', () => setTheme(4));
}

function svgAvatar(initials, color1, color2) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>
    <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
      <stop offset='0%' stop-color='${color1}'/><stop offset='100%' stop-color='${color2}'/></linearGradient></defs>
    <rect width='256' height='256' rx='128' fill='url(#g)'/>
    <text x='50%' y='54%' text-anchor='middle' font-family='Inter, system-ui' font-size='110' fill='#fff' font-weight='800' dy='.35em'>${initials}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function setAvatar() {
  const img = qs('#avatarImg'); if (!img) return;
  const styles = getComputedStyle(document.body);
  const c1 = styles.getPropertyValue('--brand').trim();
  const c2 = styles.getPropertyValue('--brand2').trim();
  const fallback = svgAvatar('DL', c1, c2);
  img.onerror = () => { img.src = fallback; };
  img.srcset = 'https://github.com/cavluni.png?size=80 1x, https://github.com/cavluni.png?size=160 2x, https://github.com/cavluni.png?size=240 3x';
  img.src = 'https://github.com/cavluni.png?size=160';
}

// Neon particles (1x)
let neonInitialized = false;
function ensureNeon() {
  const container = qs('#neonParticles');
  if (!container || neonInitialized) return;
  const colors = ['#00ffff', '#ff00ff', '#ffff00'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('span');
    p.className = 'neon-particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDelay = (Math.random() * 20) + 's';
    p.style.animationDuration = (15 + Math.random() * 10) + 's';
    const c = colors[Math.floor(Math.random() * colors.length)];
    p.style.background = c;
    p.style.boxShadow = `0 0 12px ${c}`;
    container.appendChild(p);
  }
  neonInitialized = true;
}

function setTheme(n) {
  const buttons = [qs('#t1'), qs('#t2'), qs('#t3'), qs('#t4')];
  buttons.forEach(b => b && b.removeAttribute('aria-pressed'));
  document.body.classList.remove('theme-v1', 'theme-v2', 'theme-v3', 'theme-v4');
  if (n === 1) { document.body.classList.add('theme-v1'); buttons[0]?.setAttribute('aria-pressed','true'); }
  if (n === 2) { document.body.classList.add('theme-v2'); buttons[1]?.setAttribute('aria-pressed','true'); }
  if (n === 3) { document.body.classList.add('theme-v3'); buttons[2]?.setAttribute('aria-pressed','true'); }
  if (n === 4) { document.body.classList.add('theme-v4'); buttons[3]?.setAttribute('aria-pressed','true'); ensureNeon(); }
  setAvatar();
}

// ===== Serviços — Carousel =====
function initServicesCarousel() {
  const track = qs('#svcTrack'), prevBtn = qs('#svcPrev'), nextBtn = qs('#svcNext');
  if (!track || !prevBtn || !nextBtn) return;

  const fallbacks = [
    'https://images.unsplash.com/photo-1518779578993-ec3579fee39f',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
    'https://images.unsplash.com/photo-1527430253228-e93688616381'
  ];
  let fb = 0;
  qsa('#credenciais .svc-media img').forEach(img => {
    img.loading = 'lazy'; img.decoding = 'async';
    img.addEventListener('error', () => {
      const url = fallbacks[(fb++) % fallbacks.length] + '?auto=format&fit=crop&w=1200&q=80';
      if (img.src !== url) img.src = url;
    }, { once: true });
  });

  const getStep = () => {
    const card = qs('.svc-card', track);
    const gap = parseFloat(getComputedStyle(track).gap || 16);
    const w = card ? card.getBoundingClientRect().width + gap : 380 + gap;
    return w;
  };

  const isAtEnd = () => (track.scrollLeft + track.clientWidth) >= (track.scrollWidth - 2);
  const isAtStart = () => track.scrollLeft <= 1;

  const jumpToStart = () => {
    const prev = track.style.scrollBehavior; track.style.scrollBehavior = 'auto';
    track.scrollLeft = 0; requestAnimationFrame(()=>{ track.style.scrollBehavior = prev || 'smooth'; });
  };
  const jumpToEnd = () => {
    const prev = track.style.scrollBehavior; track.style.scrollBehavior = 'auto';
    track.scrollLeft = track.scrollWidth - track.clientWidth; requestAnimationFrame(()=>{ track.style.scrollBehavior = prev || 'smooth'; });
  };

  function advance(){ if (isAtEnd()) { setTimeout(jumpToStart, 250); return; } track.scrollBy({left:getStep(), behavior:'smooth'}); }
  function retreat(){ if (isAtStart()) { jumpToEnd(); return; } track.scrollBy({left:-getStep(), behavior:'smooth'}); }

  prevBtn.addEventListener('click', retreat);
  nextBtn.addEventListener('click', advance);

  let autoTimer;
  const startAuto = () => { stopAuto(); autoTimer = setInterval(advance, 5000); };
  const stopAuto  = () => { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } };
  startAuto();
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);
  track.addEventListener('touchstart', stopAuto, { passive:true });
  track.addEventListener('touchend', startAuto, { passive:true });

  qsa('[data-slide]').forEach(link => {
    link.addEventListener('click', () => {
      const i = parseInt(link.getAttribute('data-slide'), 10);
      if (Number.isInteger(i)) { stopAuto(); track.scrollTo({ left: i*getStep(), behavior:'smooth' }); startAuto(); }
    });
  });
}

// ===== Commits Demo + Sparkline =====
function renderCommitsDemo() {
  const list = qs('#cpList');
  if (list) {
    const commits = [
      { title: 'feat: estrutura inicial', hash: 'a1b2c3d', age: 'há 3d' },
      { title: 'style: tema dark + partículas', hash: 'd4e5f6a', age: 'há 2d' },
      { title: 'feat: seções fullscreen + snap', hash: 'b7c8d9e', age: 'há 36h' },
      { title: 'chore: otimização de imagens', hash: 'c0ffee1', age: 'há 22h' },
      { title: 'feat: menus glass/sunrise', hash: 'f00dbabe', age: 'há 14h' },
      { title: 'feat: painel de commits + gráfico', hash: '1dea5eed', age: 'há 2h' }
    ];
    list.innerHTML = commits.map(c =>
      `<li class="cp-item"><span class="dot"></span><a href="#">${c.title}</a><span class="hash">${c.hash}</span><span class="age">${c.age}</span></li>`
    ).join('');
  }

  const sparkline = qs('#sparkline');
  const sparkArea = qs('#spark-area');
  const sparkLast = qs('#spark-last');
  if (sparkline && sparkArea && sparkLast) {
    const W=360,H=140,P=10,data=[2,3,4,3,5,6,7,6,8,9,11,13],N=data.length;
    const X=i=>P+i*((W-2*P)/(N-1));
    const min=Math.min(...data), max=Math.max(...data);
    const Y=v=>H-P-((v-min)/((max-min)||1))*(H-2*P);
    let d=''; data.forEach((v,i)=>{ d+=(i?' L':'M')+X(i)+' '+Y(v); });
    sparkline.setAttribute('d', d);
    const area = d+` L ${X(N-1)} ${H-P} L ${X(0)} ${H-P} Z`;
    sparkArea.setAttribute('d', area);
    sparkLast.setAttribute('cx', X(N-1)); sparkLast.setAttribute('cy', Y(data[N-1]));
    const t = qs('#updTime'); if (t) t.textContent = new Date().toLocaleTimeString();
  }
}

// ===== Aplicar classe title-themed =====
function applyTitleThemed() {
  const titles = qsa('h1, h2, h3, .section-title');
  titles.forEach(el => {
    const text = (el.textContent || '').trim().toLowerCase();
    if (text === 'serviços') el.classList.add('title-themed');
  });
}

/* =========================================================
   PROCESSO (Ágil) — substitui a seção existente
   ========================================================= */
function setupProcessSection(){
  const host = qs('#processo');
  if (!host) return;

  const PHASES = [
    { key:'descoberta', titulo:'Descoberta & Planejamento',
      resumo:'Alinhamento com o negócio, objetivos, riscos e priorização inicial (product backlog).',
      detalhes:`Workshops rápidos com stakeholders, metas mensuráveis (OKRs), personas/jornadas,
priorização por valor/risco (MoSCoW/WSJF) e roadmap inicial focado em MVP.` },
    { key:'analise', titulo:'Análise & Design',
      resumo:'Refinamento de requisitos, UX/UI, arquitetura e decisões técnicas.',
      detalhes:`Refinement do backlog, protótipos navegáveis, contratos/APIs, arquitetura evolutiva,
ADRs registrados e critérios de aceite práticos (DoR/DoD).` },
    { key:'desenvolvimento', titulo:'Desenvolvimento (Sprints)',
      resumo:'Implementação incremental com versionamento e code review.',
      detalhes:`Sprints curtas (1–2 semanas), PRs pequenos, pair/mob quando útil, feature flags,
testes automatizados desde o início (TDD/ATDD) e integração contínua.` },
    { key:'qa', titulo:'Qualidade & Testes',
      resumo:'Automação, validação funcional e não-funcional.',
      detalhes:`Pirâmide de testes (unit, integração, e2e), cobertura crítica, performance básica, segurança (lint/scan),
ambientes efêmeros e dados realistas para QA.` },
    { key:'devops', titulo:'CI/CD & Integração',
      resumo:'Pipelines reproduzíveis e entregas frequentes.',
      detalhes:`Builds determinísticos, cache, testes em pipeline, IaC, releases automatizados,
migrações seguras e observabilidade embutida.` },
    { key:'homologacao', titulo:'Homologação',
      resumo:'Feedback do cliente/usuários antes do deploy.',
      detalhes:`Demonstrações por incremento, critérios de aceite objetivos, testes exploratórios,
ajustes finos e aprovação para produção.` },
    { key:'deploy', titulo:'Deploy & Release',
      resumo:'Publicação segura e rastreável.',
      detalhes:`Blue/Green ou Canary, rollback simples, versionamento semântico,
notas de release e comunicação clara.` },
    { key:'monitoramento', titulo:'Monitoramento & Feedback',
      resumo:'Métricas, logs e melhorias contínuas.',
      detalhes:`Dashboards e alertas com SLOs, análise de erros reais, telemetria de uso,
backlog de melhorias e priorização por dados.` },
    { key:'retro', titulo:'Retrospectiva',
      resumo:'Aprendizados e ações para a próxima iteração.',
      detalhes:`Ritos leves, foco em fluxo e colaboração, poucas ações com owner e prazo,
checagem no início do próximo ciclo.` }
  ];

  // Cabeçalho: título "Processo" ACIMA da pill "Processo • Ágil & Incremental"
  host.classList.add('screen');
  host.innerHTML = `
    <div class="container">
      <div class="proc-header stagger" data-reveal>
        <h2 class="section-title title-themed">Processo</h2>
        <span class="eyebrow"><span class="mini"></span> Processo • Ágil & Incremental</span>
        <p class="lead">Do briefing ao monitoramento — entregas pequenas, contínuas e com feedback real.</p>
      </div>

      <div class="proc-grid" data-reveal>
        ${PHASES.map(p => `
          <article class="proc-card" data-key="${p.key}">
            <button class="proc-head" type="button" aria-expanded="false">
              <span class="proc-badge" aria-hidden="true"></span>
              <span class="proc-title">${p.titulo}</span>
              <span class="proc-summary">${p.resumo}</span>
              <span class="proc-chevron" aria-hidden="true"></span>
            </button>
            <div class="proc-body" hidden>
              <div class="proc-body-inner"><p>${p.detalhes}</p></div>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `;

  bindProcessAccordions(host);
  observeProcessReset(host);  // fecha tudo ao sair/entrar na sessão
  initScrollReveal();         // reaplica reveal para os novos nós
}

// ===== Acordeões da seção Processo =====
function bindProcessAccordions(root = document){
  const cards = qsa('.proc-card', root);
  cards.forEach(card => {
    const head = qs('.proc-head', card);
    const body = qs('.proc-body', card);
    head.addEventListener('click', () => {
      const isOpen = head.getAttribute('aria-expanded') === 'true';
      isOpen ? collapseCard(card) : expandCard(card);
    });
    head.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); head.click(); }
    });
  });
}
function expandCard(card){
  const head = qs('.proc-head', card);
  const body = qs('.proc-body', card);
  const inner = qs('.proc-body-inner', card);
  head.setAttribute('aria-expanded', 'true');
  body.hidden = false;
  const h = inner.scrollHeight;
  body.style.maxHeight = '0px';
  requestAnimationFrame(()=>{ body.style.maxHeight = h+'px'; });
  card.classList.add('open');
  body.addEventListener('transitionend', () => { body.style.maxHeight = 'none'; }, {once:true});
}
function collapseCard(card){
  const head = qs('.proc-head', card);
  const body = qs('.proc-body', card);
  const inner = qs('.proc-body-inner', card);
  head.setAttribute('aria-expanded', 'false');
  body.style.maxHeight = inner.offsetHeight+'px';
  requestAnimationFrame(()=>{ body.style.maxHeight = '0px'; });
  body.addEventListener('transitionend', () => { body.hidden = true; }, {once:true});
  card.classList.remove('open');
}
function collapseAllProcess(root=document){
  qsa('.proc-card.open', root).forEach(c => collapseCard(c));
}

// Fecha TODOS os cards quando sai/retorna para a sessão Processo
function observeProcessReset(host){
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if (entry.target !== host) return;
      // Sempre que entrar na sessão, começa tudo fechado
      if (entry.isIntersecting) collapseAllProcess(host);
    });
  }, { threshold: 0.4 });
  io.observe(host);
}
