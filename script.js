
"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// INTRO

const intro = $("#intro");
const main = $("#main");

const background = [
  $(".site-header"),
  main,
  $(".site-footer")
].filter(Boolean);

let introFinished = false;

function focusMain() {
  if (!main) return;

  main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: true });

  main.addEventListener("blur", () => {
    main.removeAttribute("tabindex");
  }, { once: true });
}

function closeIntro(immediately = false) {
  if (!intro || introFinished) return;

  introFinished = true;
  document.body.classList.remove("intro-active");

  try {
    sessionStorage.setItem("ng-intro-seen", "yes");
  } catch {}

  const focusWasInside = intro.contains(document.activeElement);

  background.forEach(element => {
    element.inert = false;
  });

  if (immediately) {
    intro.hidden = true;
  } else {
    intro.classList.add("is-exiting");
    intro.inert = true;

    setTimeout(() => {
      intro.hidden = true;
    }, 900);
  }

  if (focusWasInside) focusMain();
}

function setupIntro() {
  if (!intro) return;

  let seen = false;

  try {
    seen = sessionStorage.getItem("ng-intro-seen") === "yes";
  } catch {}

  if (reduceMotion || seen) {
    closeIntro(true);
    return;
  }

  document.body.classList.add("intro-active");

  background.forEach(element => {
    element.inert = true;
  });

  const timer = setTimeout(() => closeIntro(), 3800);

  $("#skip-intro")?.addEventListener("click", () => {
    clearTimeout(timer);
    closeIntro();
  });

  $(".skip-link")?.addEventListener("click", () => {
    clearTimeout(timer);
    closeIntro(true);
  });
}

// NAVIGATION

function setupNavigation() {
  const toggle = $("#menu-toggle");
  const links = $("#nav-links");

  if (!toggle || !links) return;

  function setMenu(open) {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  }

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  links.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (toggle.getAttribute("aria-expanded") !== "true") return;

    const focusWithin = links.contains(document.activeElement);
    setMenu(false);

    if (focusWithin) toggle.focus();
  });

  document.addEventListener("click", event => {
    if (!links.contains(event.target) && !toggle.contains(event.target)) {
      setMenu(false);
    }
  });
}

// PROJECT DATA

const projects = [
  {
    title: "SupplySight",
    category: "ENTERPRISE WEB APPLICATION",
    label: "UNDERSTANDING COMPLEX PROBLEMS",
    artTitle: "SUPPLY<br>SIGHT",
    description:
      "Simplifying inventory processes through organized information, interactive workflows, and actionable feedback.",
    tags: ["HTML", "CSS", "JavaScript"],
    theme: "supply",
    link: "supplysight/index.html",
    caseStudy: "case-study.html?project=supplysight"
  },
  {
    title: "Event Clarity",
    category: "CONSUMER WEB EXPERIENCE",
    label: "DESIGNING THE USER JOURNEY",
    artTitle: "EVENT<br>CLARITY",
    description:
      "Guiding users from event discovery to checkout with intuitive filtering, transparent pricing, and a clear user journey.",
    tags: ["HTML", "CSS", "JavaScript", "UI/UX"],
    theme: "event",
    link: "event-clarity/index.html",
    caseStudy: "case-study.html?project=event-clarity"
  },
  {
    title: "TaskFlow",
    category: "REACT APPLICATION",
    label: "BUILDING MODERN APPLICATIONS",
    artTitle: "TASK<br>FLOW",
    description:
      "A responsive task-management application using React components, TypeScript, and interactive state management.",
    tags: ["React", "TypeScript", "CSS", "Vite"],
    theme: "task",
    link: "taskflow-demo/index.html",
    caseStudy: "case-study.html?project=taskflow"
  },
  {
    title: "Hat Lab",
    category: "INTERACTIVE E-COMMERCE CONCEPT",
    label: "CREATING INTERACTIVE PRODUCTS",
    artTitle: "HAT<br>LAB",
    description:
      "An interactive streetwear experience featuring hat customization, color selection, embroidered text effects, and saved designs.",
    tags: ["HTML", "CSS", "JavaScript", "SVG", "UI/UX"],
    theme: "kick",
    link: "hat-lab/index.html",
    caseStudy: "case-study.html?project=hat-lab"
  },
  {
    title: "Solace Sanctum Studio",
    category: "WORDPRESS WELLNESS WEBSITE",
    label: "DESIGNING FOR RESTORATION",
    artTitle: "SOLACE<br>SANCTUM",
    description:
      "A responsive wellness studio website featuring service discovery, personalized experience recommendations, and a demonstration booking inquiry.",
    tags: ["WordPress", "PHP", "JavaScript", "Figma", "UI/UX"],
    theme: "solace",
    link: "https://visitsolace.wpcomstaging.com/",
    caseStudy: "case-study.html?project=solace"
  },
  {
    title: "SecureMeter",
    category: "CYBERSECURITY FRONT-END APPLICATION",
    label: "VISUALIZING PASSWORD SECURITY",
    artTitle: "SECURE<br>METER",
    description:
      "An interactive password strength visualizer that evaluates basic password characteristics and provides real-time security feedback through a responsive interface.",
    tags: ["HTML", "CSS", "JavaScript", "Security", "UI/UX"],
    theme: "secure",
    link: "securemeter/index.html",
    caseStudy: "case-study.html?project=securemeter"
  }
];

// PROJECT EXPLORER

function setupProjectExplorer() {
  const buttons = $$(".project-select");

  const elements = {
    art: $("#feature-art"),
    kicker: $("#feature-kicker"),
    artTitle: $("#feature-art-title"),
    index: $("#feature-art-index"),
    category: $("#feature-category"),
    title: $("#feature-title"),
    description: $("#feature-description"),
    tags: $("#feature-tags"),
    link: $("#feature-link"),
    caseStudy: $("#feature-case-study"),
    unavailable: $("#feature-unavailable")
  };

  if (!elements.art) return;

  function setLink(element, href, projectTitle) {
    if (!element) return;

    element.hidden = !href;

    if (!href) {
      element.removeAttribute("href");
      element.removeAttribute("aria-label");
      element.removeAttribute("target");
      element.removeAttribute("rel");
      return;
    }

    element.href = href;

    const external = /^https?:\/\//i.test(href);

    if (external) {
      element.target = "_blank";
      element.rel = "noopener noreferrer";
    } else {
      element.removeAttribute("target");
      element.removeAttribute("rel");
    }

    const action = element.id === "feature-link"
      ? "Launch project"
      : "View case study";

    element.setAttribute(
      "aria-label",
      `${action}: ${projectTitle}${external ? ", opens in a new tab" : ""}`
    );
  }

  function selectProject(index) {
    const project = projects[index];
    if (!project) return;

    buttons.forEach(button => {
      const active = Number(button.dataset.project) === index;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    elements.art.dataset.theme = project.theme;
    elements.kicker.textContent = project.label;
    elements.artTitle.innerHTML = project.artTitle;

    elements.index.textContent =
      `${String(index + 1).padStart(3, "0")} / ${String(projects.length).padStart(3, "0")}`;

    elements.category.textContent = `${project.category} / 2026`;
    elements.title.textContent = project.title;
    elements.description.textContent = project.description;

    elements.tags.replaceChildren(
      ...project.tags.map(tag => {
        const span = document.createElement("span");
        span.textContent = tag;
        return span;
      })
    );

    setLink(elements.link, project.link, project.title);
    setLink(elements.caseStudy, project.caseStudy, project.title);

    if (elements.unavailable) {
      elements.unavailable.hidden = Boolean(project.link);
    }
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      selectProject(Number(button.dataset.project));
    });
  });

  selectProject(0);
}

// SCROLL ANIMATIONS

function setupScrollReveals() {
  const elements = $$(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -40px 0px"
  });

  elements.forEach(element => observer.observe(element));

  document.addEventListener("focusin", event => {
    const element = event.target.closest(".reveal");

    if (element && !element.classList.contains("visible")) {
      element.classList.add("visible");
      observer.unobserve(element);
    }
  });
}

// INITIALIZATION

setupIntro();
setupNavigation();
setupProjectExplorer();
setupScrollReveals();

