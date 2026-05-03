const state = {
  projects: [],
  selectedCategory: 'all'
};

const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
const projectsGrid = document.getElementById('projectsGrid');
const projectFilters = document.getElementById('projectFilters');
const projectModal = document.getElementById('projectModal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

init();

async function init() {
  setupCursor();
  setupNavbarAndMenu();
  setupObservers();
  setupSmoothScroll();
  setupParticles();
  setupTiltCard();
  setupModal();
  setupForm();
  await loadProjects();
}

function setupCursor() {
  if (!cursor || !cursorFollower || window.matchMedia('(max-width: 1024px)').matches) return;
  let mouseX = 0;
  let mouseY = 0;
  let followerX = 0;
  let followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = `${mouseX - 4}px`;
    cursor.style.top = `${mouseY - 4}px`;
  });

  const animateFollower = () => {
    followerX += (mouseX - followerX) * 0.15;
    followerY += (mouseY - followerY) * 0.15;
    cursorFollower.style.left = `${followerX - 16}px`;
    cursorFollower.style.top = `${followerY - 16}px`;
    requestAnimationFrame(animateFollower);
  };
  animateFollower();

  document.addEventListener('mouseover', (event) => {
    if (event.target.closest('a, button, input, textarea, select, .project-card')) {
      cursorFollower.classList.add('hovering');
    }
  });

  document.addEventListener('mouseout', (event) => {
    if (event.target.closest('a, button, input, textarea, select, .project-card')) {
      cursorFollower.classList.remove('hovering');
    }
  });
}

function setupNavbarAndMenu() {
  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.pageYOffset > 50);
  });

  if (!navToggle || !mobileMenu) return;
  navToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
  });
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => mobileMenu.classList.remove('active'));
  });
}

function setupObservers() {
  const revealElements = document.querySelectorAll('.reveal-text, .reveal-card');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  revealElements.forEach((el) => revealObserver.observe(el));

  const skillItems = document.querySelectorAll('.skill-item');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const level = entry.target.getAttribute('data-level');
      const fill = entry.target.querySelector('.skill-fill');
      if (fill && level) fill.style.width = `${level}%`;
      skillObserver.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  skillItems.forEach((item) => skillObserver.observe(item));

  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target, Number(entry.target.getAttribute('data-target') || 0));
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  counters.forEach((counter) => counterObserver.observe(counter));
}

function animateCounter(element, target) {
  if (!target) {
    element.textContent = '0+';
    return;
  }
  let current = 0;
  const increment = Math.max(target / 50, 1);
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      element.textContent = `${target}+`;
      clearInterval(timer);
    } else {
      element.textContent = `${Math.floor(current)}+`;
    }
  }, 25);
}

function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function onClick(e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function setupParticles() {
  const particlesContainer = document.getElementById('particles');
  if (!particlesContainer) return;
  for (let i = 0; i < 30; i += 1) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 8}s`;
    particle.style.animationDuration = `${6 + Math.random() * 6}s`;
    particlesContainer.appendChild(particle);
  }
}

function setupTiltCard() {
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = (y - rect.height / 2) / 20;
      const rotateY = (rect.width / 2 - x) / 20;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;

      const glow = card.querySelector('.card-glow');
      if (glow) {
        glow.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
        glow.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
}

async function loadProjects() {
  try {
    let response;
    // Try API first, fallback to static JSON
    try {
      response = await fetch('/api/projects');
      if (!response.ok) throw new Error('API not available');
    } catch {
      response = await fetch('./data/projects.json');
    }
    if (!response.ok) throw new Error('No se pudo cargar proyectos');
    state.projects = await response.json();
    renderProjectFilters();
    renderProjects();
  } catch (error) {
    if (projectsGrid) projectsGrid.innerHTML = `<p class="form-status error">${error.message}</p>`;
  }
}

function renderProjectFilters() {
  if (!projectFilters) return;
  const categories = ['all', ...new Set(state.projects.map((p) => p.category))];
  projectFilters.innerHTML = categories.map((category) => `
    <button class="filter-btn ${category === state.selectedCategory ? 'active' : ''}" data-category="${category}">
      ${category === 'all' ? 'Todos' : category}
    </button>
  `).join('');

  projectFilters.querySelectorAll('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedCategory = button.dataset.category || 'all';
      renderProjectFilters();
      renderProjects();
    });
  });
}

function renderProjects() {
  if (!projectsGrid) return;
  const filtered = state.selectedCategory === 'all'
    ? state.projects
    : state.projects.filter((project) => project.category === state.selectedCategory);

  projectsGrid.innerHTML = filtered.map((project, index) => `
    <article class="project-card ${index === 0 ? 'featured' : ''} reveal-card" style="--delay: ${0.1 + index * 0.05}s">
      ${project.featured ? '<div class="project-badge">Destacado</div>' : ''}
      <div class="project-num">${String(index + 1).padStart(2, '0')}</div>
      <div class="project-content">
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <div class="project-stack">${project.stack.map((tech) => `<span>${tech}</span>`).join('')}</div>
        <button class="project-link" data-id="${project.id}">
          <span>Ver caso completo</span>
        </button>
      </div>
      <div class="project-glow"></div>
    </article>
  `).join('');

  projectsGrid.querySelectorAll('.project-link').forEach((button) => {
    button.addEventListener('click', () => openProjectModal(button.dataset.id));
  });
}

function setupModal() {
  if (!projectModal || !closeModal) return;
  closeModal.addEventListener('click', closeProjectModal);
  projectModal.addEventListener('click', (e) => {
    if (e.target instanceof HTMLElement && e.target.dataset.closeModal !== undefined) {
      closeProjectModal();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });
}

function openProjectModal(projectId) {
  const project = state.projects.find((p) => String(p.id) === String(projectId));
  if (!project || !projectModal || !modalBody) return;

  modalBody.innerHTML = `
    <h3 class="modal-title">${project.title}</h3>
    <p class="modal-sub">${project.category} · ${project.timeline} · ${project.role}</p>
    <p>${project.longDescription}</p>
    <div class="modal-grid">
      <div class="modal-box">
        <h5>Backend</h5>
        <ul class="modal-list">${project.backend.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
      <div class="modal-box">
        <h5>Frontend</h5>
        <ul class="modal-list">${project.frontend.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
      <div class="modal-box">
        <h5>Impacto</h5>
        <ul class="modal-list">${project.results.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
      <div class="modal-box">
        <h5>DevOps</h5>
        <ul class="modal-list">${project.devops.map((item) => `<li>${item}</li>`).join('')}</ul>
      </div>
    </div>
  `;

  projectModal.classList.add('open');
  projectModal.setAttribute('aria-hidden', 'false');
}

function closeProjectModal() {
  if (!projectModal) return;
  projectModal.classList.remove('open');
  projectModal.setAttribute('aria-hidden', 'true');
}

function setupForm() {
  if (!contactForm || !formStatus) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.textContent = 'Enviando mensaje...';
    formStatus.className = 'form-status';

    const payload = Object.fromEntries(new FormData(contactForm).entries());
    payload.budget = Number(payload.budget || 0);

    // Try API first
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al enviar');
      formStatus.textContent = 'Mensaje enviado con éxito. Te responderé pronto.';
      formStatus.className = 'form-status success';
      contactForm.reset();
      return;
    } catch {
      // Fallback to mailto:
      const subject = `Consulta: ${payload.service}`;
      const body = `Nombre: ${payload.name}\nEmail: ${payload.email}\nServicio: ${payload.service}\nPresupuesto: USD ${payload.budget}\n\nMensaje:\n${payload.message}`;
      window.location.href = `mailto:shagosanabria@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      formStatus.textContent = 'Se abrirá tu cliente de email para enviar el mensaje.';
      formStatus.className = 'form-status success';
      setTimeout(() => contactForm.reset(), 2000);
    }
  });
}
  

