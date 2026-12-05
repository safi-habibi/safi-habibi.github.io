/* ==========================================================================
   Portfolio Safi HABIBI — Chart.js Visualizations (Editorial Light Palette)
   Fetches ./data/projects-metrics.json and renders interactive charts.
   ========================================================================== */

(function () {
  'use strict';

  var chartInstances = [];
  var cachedMetrics = null;

  var PALETTE = {
    text: '#2F3B46',
    muted: '#687078',
    grid: '#EAE5DE',
    tooltipBg: '#2F3B46',
    tooltipBorder: '#465867',
    slateBlue: '#465867',
    slateBlueFill: 'rgba(70, 88, 103, 0.10)',
    sage: '#6B8E7F',
    ochre: '#C29B6B',
    pearl: '#9BA3AB',
    terracotta: '#B57C74'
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

  function showChartFallback(canvasId, message) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || !canvas.parentElement) return;
    canvas.parentElement.innerHTML = '<div class="chart-fallback">' + message + '</div>';
  }

  function isCanvasVisible(canvas) {
    if (!canvas) return false;
    if (canvas.closest('[hidden]')) return false;
    return canvas.offsetParent !== null;
  }

  function buildSae302TrendChart(metrics) {
    var canvas = document.getElementById('chart-sae302-trend');
    if (!canvas) return null;

    var series = (metrics.sae302 && metrics.sae302.olap_insights && metrics.sae302.olap_insights.monthly_series_2024_2025) || [];
    if (!series.length) {
      showChartFallback('chart-sae302-trend', 'Données mensuelles indisponibles.');
      return null;
    }

    var labels = series.map(function (pt) { return pt.ym; });
    var gazoleData = series.map(function (pt) { return pt.gazole; });
    var sp98Data = series.map(function (pt) { return pt.sp98; });

    return new window.Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'SP98 (€/L)',
            data: sp98Data,
            borderColor: PALETTE.ochre,
            backgroundColor: 'transparent',
            borderWidth: 2.1,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: PALETTE.ochre,
            tension: 0.28
          },
          {
            label: 'Gazole (€/L)',
            data: gazoleData,
            borderColor: PALETTE.slateBlue,
            backgroundColor: PALETTE.slateBlueFill,
            fill: true,
            borderWidth: 2.3,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            pointBackgroundColor: PALETTE.slateBlue,
            tension: 0.28
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: PALETTE.text,
              usePointStyle: true,
              boxWidth: 8,
              font: { family: "'Inter', sans-serif", size: 12, weight: '500' }
            }
          },
          tooltip: {
            backgroundColor: PALETTE.tooltipBg,
            borderColor: PALETTE.tooltipBorder,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: function (ctx) {
                return ctx.dataset.label + ' : ' + Number(ctx.parsed.y).toFixed(3).replace('.', ',') + ' €';
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              color: PALETTE.muted,
              maxRotation: 45,
              autoSkip: true,
              maxTicksLimit: 12,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: PALETTE.grid }
          },
          y: {
            ticks: {
              color: PALETTE.muted,
              font: { family: "'Inter', sans-serif", size: 11 },
              callback: function (v) { return Number(v).toFixed(2).replace('.', ',') + ' €'; }
            },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  function buildSae301CommunesChart(metrics) {
    var canvas = document.getElementById('chart-sae301-communes');
    if (!canvas) return null;

    var communes = (metrics.sae301 && metrics.sae301.by_municipality) || [];
    if (!communes.length) {
      showChartFallback('chart-sae301-communes', 'Données communales indisponibles.');
      return null;
    }

    var labels = communes.map(function (c) {
      return c.name === 'Vandœuvre-lès-Nancy' ? 'Vandœuvre' : c.name;
    });

    return new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Adoptée',
            data: communes.map(function (c) { return c.statuses.adoptee || 0; }),
            backgroundColor: PALETTE.sage,
            borderRadius: 4
          },
          {
            label: 'Annoncée seulement',
            data: communes.map(function (c) { return c.statuses.annoncee_seulement || 0; }),
            backgroundColor: PALETTE.slateBlue,
            borderRadius: 4
          },
          {
            label: 'Inconnu',
            data: communes.map(function (c) { return c.statuses.inconnu || 0; }),
            backgroundColor: PALETTE.pearl,
            borderRadius: 4
          },
          {
            label: 'Retirée / Rejetée',
            data: communes.map(function (c) { return (c.statuses.retiree || 0) + (c.statuses.rejetee || 0); }),
            backgroundColor: PALETTE.terracotta,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: PALETTE.text,
              boxWidth: 11,
              font: { family: "'Inter', sans-serif", size: 11.5, weight: '500' }
            }
          },
          tooltip: {
            backgroundColor: PALETTE.tooltipBg,
            borderColor: PALETTE.tooltipBorder,
            borderWidth: 1,
            padding: 10
          }
        },
        scales: {
          x: {
            stacked: true,
            ticks: {
              color: PALETTE.text,
              font: { family: "'Inter', sans-serif", size: 11.5, weight: '500' }
            },
            grid: { display: false }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            ticks: {
              color: PALETTE.muted,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: PALETTE.grid }
          }
        }
      }
    });
  }

  function buildSae301ThemesChart(metrics) {
    var canvas = document.getElementById('chart-sae301-themes');
    if (!canvas) return null;

    var themes = (metrics.sae301 && metrics.sae301.by_theme) || [];
    if (!themes.length) {
      showChartFallback('chart-sae301-themes', 'Données thématiques indisponibles.');
      return null;
    }

    var topThemes = themes.slice(0, 10);
    var total = (metrics.sae301 && metrics.sae301.meta && metrics.sae301.meta.total_decisions) || 551;

    return new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: topThemes.map(function (t) { return t.theme; }),
        datasets: [
          {
            label: 'Décisions',
            data: topThemes.map(function (t) { return t.count; }),
            backgroundColor: topThemes.map(function (t) {
              return t.theme === 'INDETERMINE' ? PALETTE.ochre : PALETTE.slateBlue;
            }),
            borderRadius: 4
          }
        ]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: PALETTE.tooltipBg,
            borderColor: PALETTE.tooltipBorder,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: function (ctx) {
                var val = ctx.parsed.x;
                var pct = ((val / total) * 100).toFixed(1).replace('.', ',');
                return val + ' décisions (' + pct + ' %)';
              }
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: {
              color: PALETTE.muted,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { color: PALETTE.grid }
          },
          y: {
            ticks: {
              color: PALETTE.text,
              font: { family: "'Inter', sans-serif", size: 11 }
            },
            grid: { display: false }
          }
        }
      }
    });
  }

  function ensureThemesChart(metrics) {
    var existing = chartInstances.some(function (entry) { return entry.kind === 'themes'; });
    if (existing) {
      chartInstances.forEach(function (entry) {
        if (entry.kind === 'themes' && entry.chart) {
          entry.chart.resize();
        }
      });
      return;
    }
    var canvas = document.getElementById('chart-sae301-themes');
    if (!isCanvasVisible(canvas) || typeof window.Chart === 'undefined') return;
    var themes = buildSae301ThemesChart(metrics);
    if (themes) chartInstances.push({ kind: 'themes', chart: themes });
  }

  function resizeVisibleCharts() {
    chartInstances.forEach(function (entry) {
      if (entry.chart && isCanvasVisible(entry.chart.canvas)) {
        entry.chart.resize();
      }
    });
  }

  function initCharts() {
    var canvasIds = ['chart-sae302-trend', 'chart-sae301-communes', 'chart-sae301-themes'];

    if (typeof window.Chart === 'undefined') {
      canvasIds.forEach(function (id) {
        showChartFallback(id, 'Visualisation interactive indisponible hors ligne (Chart.js CDN non chargé).');
      });
      return;
    }

    getMetricsPromise()
      .then(function (metrics) {
        cachedMetrics = metrics;
        var trend = buildSae302TrendChart(metrics);
        var communes = buildSae301CommunesChart(metrics);

        if (trend) chartInstances.push({ kind: 'trend', chart: trend });
        if (communes) chartInstances.push({ kind: 'communes', chart: communes });
        ensureThemesChart(metrics);
      })
      .catch(function () {
        canvasIds.forEach(function (id) {
          showChartFallback(id, 'Impossible de charger ./data/projects-metrics.json.');
        });
      });
  }

  function handleModalShown() {
    if (cachedMetrics) {
      ensureThemesChart(cachedMetrics);
      return;
    }
    getMetricsPromise()
      .then(function (metrics) {
        cachedMetrics = metrics;
        ensureThemesChart(metrics);
      })
      .catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', initCharts);
  window.addEventListener('portfolio:modalshown', handleModalShown);
  window.addEventListener('portfolio:filterchange', resizeVisibleCharts);
})();
