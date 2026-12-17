(() => {
  const WHATSAPP_BASE = "https://api.whatsapp.com/send?phone=556934517869";
  const PREFERS_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SERVICES = {
    computadores: {
      code: "PC 01",
      label: "Computadores",
      category: "Desktops em bancada",
      lead: "Assistência técnica completa em computadores de mesa para residências e escritórios.",
      items: [
        "Formatação e reinstalação do sistema com preservação de arquivos",
        "Upgrades de memória RAM, HD e SSD",
        "Montagem personalizada de equipamentos",
        "Limpeza interna completa e prevenção térmica",
        "Diagnóstico e reparo de componentes",
      ],
      cta: "Orçar computador no WhatsApp",
      waText: "Olá! Preciso de atendimento técnico para Computador.",
    },
    notebooks: {
      code: "NB 02",
      label: "Notebooks",
      category: "Equipamentos portáteis",
      lead: "Serviços especializados para notebooks com análise detalhada antes de qualquer substituição.",
      items: [
        "Troca de tela, teclado e touchpad",
        "Limpeza interna e substituição de pasta térmica",
        "Otimização de desempenho e upgrades",
        "Reparo de conectores e portas",
        "Substituição de bateria e fontes",
      ],
      cta: "Orçar notebook no WhatsApp",
      waText: "Olá! Preciso de atendimento técnico para Notebook.",
    },
    nobreaks: {
      code: "UPS 03",
      label: "Nobreaks",
      category: "Proteção elétrica e autonomia",
      lead: "Revisão eletrônica e testes de carga para manter seus equipamentos protegidos contra quedas de energia.",
      items: [
        "Troca de bateria e teste de autonomia",
        "Reparos eletrônicos e calibração",
        "Testes de carga e estabilização",
        "Limpeza interna e revisão de placas",
        "Suporte técnico especializado",
      ],
      cta: "Orçar nobreak no WhatsApp",
      waText: "Olá! Preciso de atendimento técnico para Nobreak.",
    },
    impressoras: {
      code: "PRT 04",
      label: "Impressoras",
      category: "Jato de tinta e laser",
      lead: "Manutenção mecânica, limpeza de cabeçotes e configuração em rede para uso doméstico ou corporativo.",
      items: [
        "Reparo de mecanismos e sensores",
        "Troca de peças e componentes",
        "Configuração e instalação em rede",
        "Limpeza completa dos cabeçotes",
        "Desobstrução e ajuste mecânico",
      ],
      cta: "Orçar impressora no WhatsApp",
      waText: "Olá! Preciso de atendimento técnico para Impressora.",
    },
  };

  const TRIAGE_CHIPS = {
    Computador: [
      "Formatação preservando arquivos",
      "Upgrade de SSD ou memória RAM",
      "Limpeza interna e pasta térmica",
      "Diagnóstico em bancada",
    ],
    Notebook: [
      "Troca de tela, teclado ou touchpad",
      "Limpeza interna e pasta térmica",
      "Upgrade de desempenho",
      "Bateria, fonte ou conector",
    ],
    Nobreak: [
      "Troca de bateria",
      "Teste de autonomia e carga",
      "Reparo eletrônico e calibração",
      "Revisão de placa",
    ],
    Impressora: [
      "Limpeza de cabeçotes",
      "Reparo de mecanismo ou sensor",
      "Configuração em rede",
      "Desobstrução e ajuste mecânico",
    ],
    Outro: [
      "Avaliação técnica na loja",
      "Orçamento para escritório",
      "Dúvida sobre equipamento",
    ],
  };

  const SERVICE_KEYS = Object.keys(SERVICES);
  let lenisInstance = null;
  let bancadaApi = null;
  let activeServiceKey = "computadores";
  let navController = null;

  /* 1. Smooth scroll unificado com transicao suave na chegada da secao */
  function animateSectionArrival(targetEl) {
    if (PREFERS_REDUCED || typeof gsap === "undefined" || !targetEl) return;
    const inner = targetEl.querySelector(".container") || targetEl;
    gsap.fromTo(
      inner,
      { opacity: 0.72, y: 14 },
      {
        opacity: 1,
        y: 0,
        duration: 0.56,
        delay: 0.14,
        ease: "power3.out",
        overwrite: "auto",
        clearProps: "transform,opacity",
      }
    );
  }

  function scrollToTarget(hash) {
    if (!hash || hash === "#") return;
    const targetEl = document.querySelector(hash);
    if (!targetEl) return;

    if (navController) {
      navController.lockAndSelect(hash, 1100);
    }

    if (lenisInstance) {
      lenisInstance.scrollTo(targetEl, {
        offset: -92,
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 4),
        onComplete: () => {
          if (navController) navController.unlock();
        },
      });
    } else {
      targetEl.scrollIntoView({
        behavior: PREFERS_REDUCED ? "auto" : "smooth",
        block: "start",
      });
    }

    animateSectionArrival(targetEl);

    if (history.replaceState) {
      history.replaceState(null, "", hash);
    }
  }

  /* 2. Renderizar Dossie Tecnico e sincronizar bancada + abas + indice */
  function selectService(key, syncBancada = true) {
    const data = SERVICES[key];
    if (!data) return;
    activeServiceKey = key;

    const codeEl = document.querySelector("[data-dossier-code]");
    const catEl = document.querySelector("[data-dossier-category]");
    const titleEl = document.querySelector("[data-dossier-title]");
    const leadEl = document.querySelector("[data-dossier-lead]");
    const listEl = document.querySelector("[data-dossier-list]");
    const ctaEl = document.querySelector("[data-dossier-cta]");
    const ctaTextEl = document.querySelector("[data-dossier-cta-text]");

    if (codeEl) codeEl.textContent = data.code;
    if (catEl) catEl.textContent = data.category;
    if (titleEl) titleEl.textContent = data.label;
    if (leadEl) leadEl.textContent = data.lead;
    if (listEl) {
      listEl.innerHTML = data.items
        .map((item) => `<li><i class="ph ph-check-circle" aria-hidden="true"></i><span>${item}</span></li>`)
        .join("");
    }
    if (ctaEl) ctaEl.href = `${WHATSAPP_BASE}&text=${encodeURIComponent(data.waText)}`;
    if (ctaTextEl) ctaTextEl.textContent = data.cta;

    document.querySelectorAll("[data-bancada-tab]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.bancadaTab === key));
    });

    document.querySelectorAll("[data-catalog-card]").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.catalogCard === key);
    });

    if (syncBancada && bancadaApi?.stage) {
      bancadaApi.stage.dispatchEvent(new CustomEvent("bancada:sync", { detail: { key } }));
    }
  }

  /* 3. Host Hairline da Bancada */
  window.hairline = (def) => {
    const mountHost = () => {
      const stage = document.querySelector("[data-bancada-mount]");
      if (!stage || typeof HL === "undefined") return;
      HL.inject(document);
      const read = document.querySelector("[data-bancada-read]") || document.createElement("span");
      const svg = HL.mk(
        "svg",
        {
          viewBox: "0 0 400 320",
          class: "system-diagram",
          role: "img",
          "aria-label": "Diagrama isométrico dos equipamentos: computadores, notebooks, nobreaks e impressoras",
        },
        stage
      );
      stage.setAttribute("data-hairline", "");

      const handle = def.mount({ stage, svg, read }, def.range[1]);
      let runningTour = null;

      const tourBtn = document.querySelector("[data-bancada-tour]");
      const stopTour = () => {
        if (runningTour) {
          runningTour.stop();
          runningTour = null;
        }
        if (tourBtn) {
          tourBtn.textContent = "Demonstrar";
          tourBtn.setAttribute("aria-pressed", "false");
        }
      };

      if (tourBtn && def.tour) {
        tourBtn.addEventListener("click", () => {
          if (runningTour) {
            stopTour();
            return;
          }
          tourBtn.textContent = "Parar";
          tourBtn.setAttribute("aria-pressed", "true");
          let steps = 0;
          runningTour = HL.tour(stage, def.tour, (idx) => {
            steps++;
            if (idx >= 0 && idx < SERVICE_KEYS.length) {
              selectService(SERVICE_KEYS[idx], false);
            }
            if (idx === def.tour.length - 1 || steps > def.tour.length) {
              setTimeout(stopTour, 500);
            }
          });
        });

        stage.addEventListener("pointerdown", () => {
          if (runningTour) stopTour();
        });
      }

      stage.addEventListener("bancada:select", (e) => {
        if (e.detail?.key) selectService(e.detail.key, false);
      });

      bancadaApi = { stage, handle, read };
      selectService(activeServiceKey, true);
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", mountHost);
    } else {
      mountHost();
    }
  };

  /* 4. Header sempre visivel, Marcador deslizante de secao, Drawer e Botao WhatsApp contextual */
  function initNav() {
    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".nav-toggle");
    const drawer = document.getElementById("mobileDrawer");
    const waFloat = document.querySelector(".wa-float");
    const navLinksWrap = document.querySelector(".nav-links-wrap");
    const marker = document.querySelector("[data-nav-marker]");
    const desktopLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const drawerLinks = Array.from(document.querySelectorAll(".mobile-drawer-link[href^='#']"));
    const allNavLinks = [...desktopLinks, ...drawerLinks];

    let activeSectionId = null;
    let hoveredLink = null;
    let lockUntil = 0;

    const getActiveDesktopLink = () =>
      activeSectionId ? desktopLinks.find((a) => a.getAttribute("href") === activeSectionId) || null : null;

    const moveMarkerTo = (link, animate = true) => {
      if (!marker) return;

      if (!link || link.offsetWidth === 0) {
        marker.style.opacity = "0";
        return;
      }

      const x = link.offsetLeft;
      const width = link.offsetWidth;
      const currentOpacity = parseFloat(getComputedStyle(marker).opacity) || 0;
      const shouldSnapPlace = currentOpacity <= 0.08 || !animate;

      if (shouldSnapPlace) {
        marker.style.transition = animate ? "opacity 220ms var(--curve)" : "none";
      }

      marker.style.transform = `translate3d(${x}px, 0, 0)`;
      marker.style.width = `${width}px`;

      if (shouldSnapPlace) {
        void marker.offsetWidth;
        marker.style.transition = "";
      }

      marker.style.opacity = "1";
    };

    const syncMarker = (animate = true) => {
      moveMarkerTo(hoveredLink || getActiveDesktopLink(), animate);
    };

    const setActiveNav = (id, animate = true) => {
      const normalized = desktopLinks.some((a) => a.getAttribute("href") === id) ? id : null;
      if (normalized === activeSectionId && animate) return;
      activeSectionId = normalized;

      allNavLinks.forEach((link) => {
        if (normalized && link.getAttribute("href") === normalized) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      syncMarker(animate);
    };

    // Deslizamento continuo ao passar o mouse ou navegar por teclado entre as opcoes
    if (navLinksWrap) {
      desktopLinks.forEach((link) => {
        link.addEventListener("pointerenter", () => {
          hoveredLink = link;
          syncMarker(true);
        });
        link.addEventListener("focus", () => {
          hoveredLink = link;
          syncMarker(true);
        });
      });

      navLinksWrap.addEventListener("pointerleave", () => {
        hoveredLink = null;
        syncMarker(true);
      });

      navLinksWrap.addEventListener("focusout", (e) => {
        const stillInside = e.relatedTarget instanceof Node && navLinksWrap.contains(e.relatedTarget);
        if (!stillInside && !navLinksWrap.matches(":hover")) {
          hoveredLink = null;
          syncMarker(true);
        }
      });
    }

    navController = {
      lockAndSelect: (hash, ms = 1100) => {
        lockUntil = performance.now() + ms;
        setActiveNav(hash, true);
      },
      unlock: () => {
        lockUntil = 0;
      },
    };

    const closeDrawer = () => {
      if (!drawer || !toggle) return;
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      document.body.classList.remove("drawer-open");
      if (lenisInstance) lenisInstance.start();
    };

    if (toggle && drawer) {
      toggle.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("is-open");
        drawer.setAttribute("aria-hidden", String(!isOpen));
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
        document.body.classList.toggle("drawer-open", isOpen);
        if (isOpen) {
          if (lenisInstance) lenisInstance.stop();
        } else if (lenisInstance) {
          lenisInstance.start();
        }
      });

      drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          closeDrawer();
          toggle.focus();
        }
      });
    }

    // Mapeamento deterministico da secao ativa (header sempre visivel)
    const sectionBands = [
      { id: "#processo", el: document.getElementById("processo") },
      { id: "#servicos", el: document.getElementById("servicos") },
      { id: "#sobre", el: document.getElementById("sobre") },
      { id: "#faq", el: document.getElementById("faq") },
      { id: null, el: document.getElementById("contato") },
    ].filter((item) => item.el);

    const syncScrollState = () => {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle("is-scrolled", y > 24);
      }
      if (performance.now() < lockUntil) return;

      const probe = y + Math.min(200, window.innerHeight * 0.28);
      let current = null;
      for (const band of sectionBands) {
        if (probe >= band.el.offsetTop) {
          current = band.id;
        }
      }
      setActiveNav(current, true);
    };

    let scrollTicking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!scrollTicking) {
          requestAnimationFrame(() => {
            syncScrollState();
            scrollTicking = false;
          });
          scrollTicking = true;
        }
      },
      { passive: true }
    );

    const resnapMarker = () => {
      if (!hoveredLink && !activeSectionId) return;
      syncMarker(false);
    };

    window.addEventListener("resize", resnapMarker, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(resnapMarker);
    }
    syncScrollState();

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      anchor.addEventListener("click", (e) => {
        if (!document.querySelector(id)) return;
        e.preventDefault();
        closeDrawer();
        scrollToTarget(id);
      });
    });

    document.querySelectorAll("[data-jump-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.jumpService;
        if (key) selectService(key, true);
        scrollToTarget("#servicos");
      });
    });

    document.querySelectorAll("[data-bancada-tab]").forEach((btn) => {
      btn.addEventListener("click", () => selectService(btn.dataset.bancadaTab, true));
    });

    document.querySelectorAll("[data-catalog-card]").forEach((card) => {
      card.addEventListener("click", () => {
        selectService(card.dataset.catalogCard, true);
      });
    });

    if (waFloat && "IntersectionObserver" in window) {
      const hero = document.getElementById("inicio");
      const contact = document.getElementById("contato");
      let inHero = true;
      let inContact = false;
      const syncFloat = () => waFloat.classList.toggle("is-visible", !inHero && !inContact);
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.target === hero) inHero = e.isIntersecting;
            if (e.target === contact) inContact = e.isIntersecting;
          });
          syncFloat();
        },
        { threshold: 0.12 }
      );
      if (hero) obs.observe(hero);
      if (contact) obs.observe(contact);
    }
  }

  /* 5. Animacoes: Trilha PCB 45° no Scroll + Tagline Reveal + Progresso */
  function initMotion() {
    const taglineEl = document.querySelector("[data-tagline-reveal]");
    const pcbPath = document.querySelector(".pcb-signal");
    const pcbNodes = Array.from(document.querySelectorAll(".pcb-node"));

    let wordSpans = [];
    if (taglineEl) {
      const words = taglineEl.textContent.trim().split(/\s+/);
      taglineEl.innerHTML = words.map((w) => `<span class="tr-word">${w}</span>`).join(" ");
      wordSpans = Array.from(taglineEl.querySelectorAll(".tr-word"));
    }

    if (PREFERS_REDUCED) {
      wordSpans.forEach((s) => s.classList.add("is-on"));
      pcbNodes.forEach((n) => n.classList.add("is-lit"));
      const progressBar = document.querySelector(".scroll-progress");
      if (progressBar) progressBar.style.display = "none";
      return;
    }

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (typeof Lenis !== "undefined") {
      lenisInstance = new Lenis({
        duration: 0.95,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1.05,
      });

      if (typeof ScrollTrigger !== "undefined") {
        lenisInstance.on("scroll", ScrollTrigger.update);
      }

      if (typeof gsap !== "undefined") {
        gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      }
    }

    const progressBar = document.querySelector(".scroll-progress");
    if (progressBar && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }

    if (pcbPath && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      const len = pcbPath.getTotalLength();
      pcbPath.style.strokeDasharray = `${len}`;
      pcbPath.style.strokeDashoffset = `${len}`;

      const updateNodes = (progress) => {
        const thresholds = [0.05, 0.48, 0.88];
        pcbNodes.forEach((node, i) => {
          node.classList.toggle("is-lit", progress >= thresholds[i]);
        });
      };

      gsap.to(pcbPath, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
          trigger: "#processo",
          start: "top 78%",
          end: "center 48%",
          scrub: 0.4,
          onUpdate: (self) => updateNodes(self.progress),
        },
      });
    } else {
      pcbNodes.forEach((n) => n.classList.add("is-lit"));
    }

    if (taglineEl && wordSpans.length && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.create({
        trigger: taglineEl,
        start: "top 82%",
        end: "bottom 42%",
        scrub: true,
        onUpdate: (self) => {
          const litCount = Math.round(self.progress * wordSpans.length);
          wordSpans.forEach((span, idx) => {
            span.classList.toggle("is-on", idx < litCount);
          });
        },
      });
    } else {
      wordSpans.forEach((s) => s.classList.add("is-on"));
    }

    window.addEventListener("load", () => {
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    }, { once: true });
  }

  /* 6. Construtor interativo de triagem para WhatsApp com previa ao vivo */
  function initTriageForm() {
    const form = document.querySelector("[data-triage-form]");
    if (!form) return;

    const equipBtns = Array.from(form.querySelectorAll("[data-equip-btn]"));
    const chipsBox = form.querySelector("[data-symptom-chips]");
    const nameInput = form.querySelector('[name="nome"]');
    const noteInput = form.querySelector('[name="detalhes"]');
    const previewEl = form.querySelector("[data-wa-preview]");
    const helpEl = form.querySelector("[data-form-help]");

    let selectedEquip = "Computador";
    let selectedSymptom = TRIAGE_CHIPS[selectedEquip][0];

    const composeMessage = () => {
      const nome = (nameInput?.value || "").trim();
      const note = (noteInput?.value || "").trim();
      const parts = [
        nome ? `Olá, meu nome é ${nome}.` : "Olá, gostaria de solicitar uma avaliação técnica.",
        `Equipamento: ${selectedEquip}.`,
      ];
      if (selectedSymptom) parts.push(`Serviço: ${selectedSymptom}.`);
      if (note) parts.push(`Detalhes: ${note}`);
      return parts.join(" ");
    };

    const syncPreview = () => {
      if (previewEl) previewEl.textContent = composeMessage();
    };

    const renderChips = () => {
      if (!chipsBox) return;
      const list = TRIAGE_CHIPS[selectedEquip] || [];
      selectedSymptom = list[0] || "";
      chipsBox.innerHTML = list
        .map(
          (label, idx) =>
            `<button class="symptom-chip caption-2" type="button" data-symptom-chip aria-pressed="${idx === 0}">${label}</button>`
        )
        .join("");

      chipsBox.querySelectorAll("[data-symptom-chip]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const isSame = btn.getAttribute("aria-pressed") === "true";
          chipsBox.querySelectorAll("[data-symptom-chip]").forEach((b) => b.setAttribute("aria-pressed", "false"));
          if (!isSame) {
            btn.setAttribute("aria-pressed", "true");
            selectedSymptom = btn.textContent.trim();
          } else {
            selectedSymptom = "";
          }
          syncPreview();
        });
      });
      syncPreview();
    };

    equipBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedEquip = btn.dataset.equipBtn;
        equipBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        renderChips();
      });
    });

    nameInput?.addEventListener("input", syncPreview);
    noteInput?.addEventListener("input", syncPreview);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = (nameInput?.value || "").trim();
      if (!nome) {
        nameInput?.setAttribute("aria-invalid", "true");
        nameInput?.focus();
        if (helpEl) {
          helpEl.className = "field-help caption-2 is-error";
          helpEl.textContent = "Informe seu nome para preparar a mensagem de atendimento.";
        }
        return;
      }
      nameInput?.removeAttribute("aria-invalid");
      if (helpEl) {
        helpEl.className = "field-help caption-2 is-success";
        helpEl.textContent = "Abrindo conversa no WhatsApp com o resumo preenchido.";
      }
      window.open(`${WHATSAPP_BASE}&text=${encodeURIComponent(composeMessage())}`, "_blank", "noopener");
    });

    renderChips();
  }

  /* 7. Acoes de copia + Modais nativos (<dialog>) + Lightbox */
  function initUtilities() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      const original = btn.textContent;
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          btn.textContent = "Copiado";
        } catch {
          btn.textContent = "Indisponível";
        }
        setTimeout(() => { btn.textContent = original; }, 1800);
      });
    });

    document.querySelectorAll("[data-open-dialog]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const dlg = document.getElementById(trigger.dataset.openDialog);
        if (dlg && typeof dlg.showModal === "function") dlg.showModal();
      });
    });

    const lightbox = document.getElementById("lightboxDialog");
    const lbImg = lightbox?.querySelector("[data-lightbox-img]");
    const lbCap = lightbox?.querySelector("[data-lightbox-caption]");
    document.querySelectorAll("[data-lightbox-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!lightbox || !lbImg || !lbCap) return;
        lbImg.src = btn.dataset.lightboxSrc;
        lbImg.alt = btn.dataset.lightboxAlt || "";
        lbCap.textContent = btn.dataset.lightboxCaption || "";
        lightbox.showModal();
      });
    });

    document.querySelectorAll("dialog").forEach((dlg) => {
      dlg.querySelectorAll("[data-dialog-close]").forEach((closeBtn) => {
        closeBtn.addEventListener("click", () => dlg.close());
      });
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) dlg.close();
      });
    });
  }

  /* 8. MicroKit Hover Glide Cards nos 4 chips do Hero (mascara SVG continua) */
  function initHeroHoverGlide() {
    if (window.matchMedia("(hover: none)").matches) return;

    document.querySelectorAll("[data-hover-glide]").forEach((host) => {
      const layer = host.querySelector("[data-glide-mask]");
      const glide = host.querySelector("[data-glide-blob]");
      const tiles = Array.from(host.querySelectorAll("[data-glide-card]"));
      if (!layer || !glide || !tiles.length) return;

      let active = -1;
      let shown = false;

      const drawMask = () => {
        const bounds = host.getBoundingClientRect();
        const shapes = tiles
          .map((tile) => {
            const rect = tile.getBoundingClientRect();
            const x = rect.left - bounds.left + host.scrollLeft - host.clientLeft;
            const y = rect.top - bounds.top + host.scrollTop - host.clientTop;
            const radius = parseFloat(getComputedStyle(tile).borderTopLeftRadius) || 8;
            return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${rect.width.toFixed(1)}" height="${rect.height.toFixed(1)}" rx="${radius}"/>`;
          })
          .join("");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${host.scrollWidth}" height="${host.scrollHeight}">${shapes}</svg>`;
        const image = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
        layer.style.width = `${host.scrollWidth}px`;
        layer.style.height = `${host.scrollHeight}px`;
        layer.style.setProperty("mask-image", image);
        layer.style.setProperty("-webkit-mask-image", image);
      };

      const place = () => {
        const tile = tiles[active];
        if (!tile) return;
        const bounds = host.getBoundingClientRect();
        const rect = tile.getBoundingClientRect();
        const x = rect.left - bounds.left + host.scrollLeft - host.clientLeft;
        const y = rect.top - bounds.top + host.scrollTop - host.clientTop;
        if (!shown || PREFERS_REDUCED) glide.style.transition = "opacity 180ms ease";
        glide.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        glide.style.width = `${rect.width.toFixed(1)}px`;
        glide.style.height = `${rect.height.toFixed(1)}px`;
        if (!shown && !PREFERS_REDUCED) {
          void glide.offsetWidth;
          glide.style.transition = "";
          shown = true;
        } else if (PREFERS_REDUCED) {
          shown = true;
        }
        glide.setAttribute("data-visible", "");
      };

      const hide = () => {
        shown = false;
        glide.removeAttribute("data-visible");
      };

      ["pointerover", "focusin"].forEach((type) => {
        host.addEventListener(type, (event) => {
          const tile = event.target instanceof Element ? event.target.closest("[data-glide-card]") : null;
          const index = tile ? tiles.indexOf(tile) : -1;
          if (index < 0) return;
          if (!shown || index !== active) drawMask();
          active = index;
          place();
        });
      });

      host.addEventListener("pointerleave", hide);
      host.addEventListener("focusout", (event) => {
        const inside = event.relatedTarget instanceof Node && host.contains(event.relatedTarget);
        if (!inside && !host.matches(":hover")) hide();
      });

      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => {
          if (!shown) return;
          drawMask();
          place();
        });
        ro.observe(host);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    selectService("computadores", false);
    initNav();
    initMotion();
    initTriageForm();
    initUtilities();
    initHeroHoverGlide();
  });
})();
