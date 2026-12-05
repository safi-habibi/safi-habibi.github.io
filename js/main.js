/* ==========================================================================
   Portfolio Safi HABIBI — Editorial UI Controller & Metrics Hydration
   ========================================================================== */

(function () {
  'use strict';

  var toastTimer = null;
  var activeModal = null;
  var lastFocusedElement = null;

  var PROTOCOL_DETAILS = {
    sae302: {
      xml: {
        badge: 'ÉTAPE 1 · XML Open Data (2024–2025)',
        text: "Flux gouvernementaux annuels et journaliers (prix-carburants.gouv.fr) totalisant environ 9 millions d'enregistrements XML bruts sur 2024–2025, couvrant jusqu'à 9 726 stations actives/an et 6 carburants (Gazole, SP95, SP98, E10, E85, GPLc)."
      },
      hop: {
        badge: 'ÉTAPE 2 · Apache Hop (.hpl & .hwf, SCD1)',
        text: "Orchestration via le workflow w_chargement_global.hwf et des pipelines .hpl portables (${PROJECT_HOME}) exécutables en CLI via hop-conf.bat et hop-run.bat : chargement initial par lots de 5 000 lignes et mise à jour incrémentale SCD Type 1 (Insert / Update sur idStation)."
      },
      mariadb: {
        badge: 'ÉTAPE 3 · MariaDB (Schéma en étoile Cube v1)',
        text: "Modèle décisionnel déployé sous MariaDB (init_schema_cube_v1.sql) : f_prixCarburant (2 662 330 lignes exactes via COUNT(*), 157,2 MiB ; estimation statistique InnoDB 2 653 802 dans HeidiSQL), d_Station (14 303), d_Date (731) et table auxiliaire d_carburant (6)."
      },
      olap: {
        badge: 'ÉTAPE 4 · Requêtes OLAP (HeidiSQL & SQL)',
        text: "Analyses décisionnelles sur 24 mois : surcoût autoroute (+16,5 cts/L sur le Gazole, +17,5 cts/L sur le SP98), classement des 13 régions métropolitaines (Corse 1,780 €/L vs Bretagne 1,644 €/L) et suivi mensuel 2024–2025."
      }
    },
    sae301: {
      sources: {
        badge: 'ÉTAPE 1 · Sites Mairies (HTML / PDF / Scans)',
        text: "Collecte multi-formats sur 5 communes du Grand Est sur l'année 2025 : Vandœuvre-lès-Nancy (159 décisions), Sarreguemines (138), Bischheim (112), Reims (100) et Haguenau (42), réparties dans 57 documents officiels."
      },
      polite: {
        badge: 'ÉTAPE 2 · PoliteSession (robots.txt + Cache SHA-256)',
        text: "Client HTTP respectueux des règles robots.txt, temporisation entre requêtes et mise en cache locale par empreinte SHA-256. Face au blocage anti-bot de Reims, aucune tentative de contournement : intégration via dépôt manuel traçable (collection_mode=manuel)."
      },
      extract: {
        badge: 'ÉTAPE 3 · Extraction & OCR Tesseract (fra)',
        text: "Parsing HTML (BeautifulSoup4) pour Haguenau (42 décisions), extraction PDF native (pdfplumber : 372 décisions) et bascule automatique vers Tesseract OCR en français pour les PDF scannés de Sarreguemines (137 décisions), totalisant 1 304 pages analysées."
      },
      qualite: {
        badge: 'ÉTAPE 4 · BAN, RGPD, 75/75 Tests & Exports',
        text: "Anonymisation RGPD (mask_personal), géocodage via l'API BAN (95/283 lieux cités avec score >= 0,6 + 551 entrées communales), audit humain croisé (Kappa 0,586), 25/25 contrôles qualité, 75/75 tests unitaires et exports normalisés CSV & corpus JSONL (2 638 montants)."
      }
    }
  };

  function getMetricsPromise() {
    if (!window.__PORTFOLIO_METRICS_PROMISE__) {
      window.__PORTFOLIO_METRICS_PROMISE__ = fetch('./data/projects-metrics.json', { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) {
            throw new Error('HTTP ' + res.status + ' while loading projects-metrics.json');
          }
          return res.json();
        });
    }
    return window.__PORTFOLIO_METRICS_PROMISE__;
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer & Scroll Spy + Smooth Offset Scroll
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    var btn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-drawer');
    if (!btn || !drawer) return;

    function setOpen(open) {
      drawer.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
    }

    btn.addEventListener('click', function () {
      setOpen(drawer.hidden);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  function initSmoothScroll() {
    var header = document.querySelector('.site-header');
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        var href = anchor.getAttribute('href');
        if (!href || href.length <= 1) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        var offset = (header ? header.offsetHeight : 70) + 12;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: 'smooth'
        });
      });
    });
  }

  function initScrollSpy() {
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav .nav-link'));
    if (!navLinks.length || typeof IntersectionObserver === 'undefined') return;

    var sections = navLinks
      .map(function (link) {
        var href = link.getAttribute('href');
        return href && href.charAt(0) === '#' ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-32% 0px -55% 0px' }
    );

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  /* ------------------------------------------------------------------------
     Gentle Scroll Reveal (18px fade-up, 0.6s)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!nodes.length || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var vh = window.innerHeight || 900;
    var toObserve = [];

    nodes.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > vh * 0.92) {
        el.classList.add('is-pending');
        toObserve.push(el);
      }
    });

    if (!toObserve.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    toObserve.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Project Pill Filter Tabs
     ------------------------------------------------------------------------ */
  function initProjectFilters() {
    var pills = Array.prototype.slice.call(document.querySelectorAll('.filter-pill'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.project-card[data-category]'));
    if (!pills.length || !cards.length) return;

    function applyFilter(filter) {
      pills.forEach(function (btn) {
        var active = btn.getAttribute('data-filter') === filter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      cards.forEach(function (card) {
        var cat = card.getAttribute('data-category');
        var show = filter === 'all' || cat === filter;
        card.hidden = !show;
        if (show) {
          card.classList.remove('is-pending');
        }
      });

      window.dispatchEvent(new CustomEvent('portfolio:filterchange', { detail: { filter: filter } }));
    }

    pills.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter'));
      });

      btn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var dir = e.key === 'ArrowRight' ? 1 : -1;
          var nextBtn = pills[(idx + dir + pills.length) % pills.length];
          applyFilter(nextBtn.getAttribute('data-filter'));
          nextBtn.focus();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var triggers = document.querySelectorAll('.faq-trigger');
    if (!triggers.length) return;

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        var nextState = !expanded;

        btn.setAttribute('aria-expanded', String(nextState));
        if (panel) {
          panel.hidden = !nextState;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Toast & Email Copy
     ------------------------------------------------------------------------ */
  function showToast(message) {
    var toast = document.getElementById('toast');
    var msgEl = document.getElementById('toast-message');
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.hidden = false;

    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 3200);
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  function initCopyEmail() {
    document.querySelectorAll('.copy-email-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-email') || 'safi.habibi9@etu.univ-lorraine.fr';
        copyText(email)
          .then(function () {
            showToast('Email copié dans le presse-papiers');
          })
          .catch(function () {
            showToast('Adresse : ' + email);
          });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4-Step Protocol Interactive Cards inside Modals
     ------------------------------------------------------------------------ */
  function activateProtocolStep(cardEl) {
    var diagram = cardEl.getAttribute('data-diagram');
    var nodeId = cardEl.getAttribute('data-node-id');
    var info = PROTOCOL_DETAILS[diagram] && PROTOCOL_DETAILS[diagram][nodeId];
    if (!info) return;

    var siblings = document.querySelectorAll('.protocol-card[data-diagram="' + diagram + '"]');
    siblings.forEach(function (el) {
      var selected = el === cardEl;
      el.classList.toggle('is-active', selected);
      el.setAttribute('aria-pressed', String(selected));
    });

    var badgeEl = document.getElementById('inspector-' + diagram + '-badge');
    var textEl = document.getElementById('inspector-' + diagram + '-text');
    if (badgeEl) badgeEl.textContent = info.badge;
    if (textEl) textEl.textContent = info.text;
  }

  function initProtocolSteps() {
    document.querySelectorAll('.protocol-card[data-diagram]').forEach(function (cardEl) {
      cardEl.addEventListener('click', function () {
        activateProtocolStep(cardEl);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Modal & Tabs Controller
     ------------------------------------------------------------------------ */
  function selectModalTab(modal, tabName) {
    if (!modal || !tabName) return;
    var tabs = modal.querySelectorAll('.tab-btn');
    var panels = modal.querySelectorAll('.tab-panel');
    var matchedBtn = null;

    tabs.forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active) matchedBtn = btn;
    });

    var targetPanelId = matchedBtn ? matchedBtn.getAttribute('aria-controls') : null;
    panels.forEach(function (panel) {
      var show = panel.id === targetPanelId;
      panel.classList.toggle('is-active', show);
      panel.hidden = !show;
    });

    window.dispatchEvent(new CustomEvent('portfolio:modalshown', {
      detail: { modalId: modal.id, tab: tabName }
    }));
  }

  function openModal(modalId, initialTab) {
    var modal = document.getElementById(modalId);
    if (!modal) return;

    lastFocusedElement = document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.classList.add('modal-open');

    if (initialTab) {
      selectModalTab(modal, initialTab);
    } else {
      var firstTab = modal.querySelector('.tab-btn');
      if (firstTab) selectModalTab(modal, firstTab.getAttribute('data-tab'));
    }

    var closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.classList.remove('modal-open');
    var toFocus = lastFocusedElement;
    activeModal = null;
    lastFocusedElement = null;
    if (toFocus && typeof toFocus.focus === 'function') {
      toFocus.focus();
    }
  }

  function getModalFocusableElements(modal) {
    if (!modal) return [];
    var selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(modal.querySelectorAll(selector)).filter(function (el) {
      if (el.closest('[hidden]')) return false;
      if (el.offsetParent === null) return false;
      var style = window.getComputedStyle(el);
      return style.visibility !== 'hidden' && style.display !== 'none';
    });
  }

  function initModals() {
    document.querySelectorAll('.open-modal-btn').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var targetId = trigger.getAttribute('data-modal-target');
        var tabName = trigger.getAttribute('data-modal-tab');
        openModal(targetId, tabName);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (modal) {
      var closeBtn = modal.querySelector('.modal-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
      }

      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          closeModal();
        }
      });

      var tabButtons = Array.prototype.slice.call(modal.querySelectorAll('.tab-btn'));
      tabButtons.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          selectModalTab(modal, btn.getAttribute('data-tab'));
        });

        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            var dir = e.key === 'ArrowRight' ? 1 : -1;
            var nextIdx = (idx + dir + tabButtons.length) % tabButtons.length;
            var nextBtn = tabButtons[nextIdx];
            selectModalTab(modal, nextBtn.getAttribute('data-tab'));
            nextBtn.focus();
          }
        });
      });
    });

    document.addEventListener('keydown', function (e) {
      if (!activeModal) return;

      if (e.key === 'Escape') {
        closeModal();
        return;
      }

      if (e.key === 'Tab') {
        var focusables = getModalFocusableElements(activeModal);
        if (!focusables.length) {
          e.preventDefault();
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        var current = document.activeElement;

        if (!activeModal.contains(current)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && current === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && current === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Dynamic Hydration from ./data/projects-metrics.json
     ------------------------------------------------------------------------ */
  function hydrateFromMetrics(data) {
    if (!data) return;

    var kpiFact = document.getElementById('kpi-fact-rows');
    var kpiDecisions = document.getElementById('kpi-decisions');
    var kpiTests = document.getElementById('kpi-unit-tests');
    var kpiQuality = document.getElementById('kpi-quality-checks');

    if (kpiFact && data.sae302 && data.sae302.meta && data.sae302.meta.fact_rows_exact) {
      var millions = (data.sae302.meta.fact_rows_exact / 1e6).toFixed(2).replace('.', ',');
      kpiFact.textContent = millions + ' M';
    }
    if (kpiDecisions && data.sae301 && data.sae301.meta && data.sae301.meta.total_decisions) {
      kpiDecisions.textContent = String(data.sae301.meta.total_decisions);
    }
    if (kpiTests && data.sae301 && data.sae301.meta) {
      kpiTests.textContent = data.sae301.meta.unit_tests_passed + '/' + data.sae301.meta.unit_tests_total;
    }
    if (kpiQuality && data.sae301 && data.sae301.meta) {
      kpiQuality.textContent = data.sae301.meta.quality_checks_passed + '/' + data.sae301.meta.quality_checks_total;
    }

    var ghCard = document.getElementById('github-contact-card');
    var ghLabel = document.getElementById('github-contact-label');
    if (ghCard && ghLabel && data.profile) {
      var username = data.profile.github_username ? String(data.profile.github_username).trim() : 'safi-habibi';
      var ghUrl = data.profile.github_url ? String(data.profile.github_url).trim() : 'https://github.com/safi-habibi';

      ghCard.setAttribute('href', ghUrl.indexOf('http') === 0 ? ghUrl : 'https://github.com/' + username);
      ghLabel.textContent = '@' + username;
      ghCard.setAttribute('aria-label', 'Profil GitHub @' + username);
    }

    if (data.sae302 && data.sae302.sql_snippets) {
      var snippets = data.sae302.sql_snippets;
      var ddlEl = document.getElementById('sql-ddl-star');
      var hwyEl = document.getElementById('sql-olap-highway');
      var monEl = document.getElementById('sql-olap-monthly');
      var cliEl = document.getElementById('sql-hop-cli');

      if (ddlEl && snippets.ddl_star_schema) ddlEl.textContent = snippets.ddl_star_schema;
      if (hwyEl && snippets.olap_highway) hwyEl.textContent = snippets.olap_highway;
      if (monEl && snippets.olap_monthly) monEl.textContent = snippets.olap_monthly;
      if (cliEl && snippets.hop_cli) cliEl.textContent = snippets.hop_cli;
    }

    if (data.sae301 && Array.isArray(data.sae301.field_accuracy_human_eval)) {
      var tbody = document.getElementById('sae301-accuracy-tbody');
      if (tbody) {
        tbody.innerHTML = '';
        data.sae301.field_accuracy_human_eval.forEach(function (row) {
          var tr = document.createElement('tr');

          var tdField = document.createElement('td');
          tdField.textContent = row.field;

          var tdN = document.createElement('td');
          tdN.textContent = String(row.n);

          var tdCorrect = document.createElement('td');
          tdCorrect.textContent = String(row.correct);

          var tdPct = document.createElement('td');
          tdPct.textContent = Number(row.accuracy_pct).toFixed(1).replace('.', ',') + ' %';

          tr.appendChild(tdField);
          tr.appendChild(tdN);
          tr.appendChild(tdCorrect);
          tr.appendChild(tdPct);
          tbody.appendChild(tr);
        });
      }
    }
  }

  function initMetricsHydration() {
    getMetricsPromise()
      .then(hydrateFromMetrics)
      .catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initSmoothScroll();
    initScrollSpy();
    initScrollReveal();
    initProjectFilters();
    initFaqAccordion();
    initCopyEmail();
    initProtocolSteps();
    initModals();
    initMetricsHydration();
  });
})();
