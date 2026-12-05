/* ==========================================================================
   Portfolio Safi HABIBI — Chart.js Visualizations & Theme Synchronization
   Fetches ./data/projects-metrics.json and renders interactive charts.
   ========================================================================== */

(function () {
  'use strict';

  var chartInstances = [];
  var cachedMetrics = null;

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

  function getThemeColors() {
    var isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
      isLight: isLight,
      text: isLight ? '#334155' : '#cbd5e1',
      muted: isLight ? '#475569' : '#94a3b8',
      grid: isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.16)',
      tooltipBg: isLight ? '#0f172a' : '#1e293b',
      tooltipBorder: isLight ? '#334155' : 'rgba(148, 163, 184, 0.35)',
      cyan: isLight ? '#0369a1' : '#38bdf8',
      cyanFill: isLight ? 'rgba(3, 105, 161, 0.12)' : 'rgba(56, 189, 248, 0.14)',
      emerald: isLight ? '#047857' : '#34d399',
      amber: isLight ? '#d97706' : '#fbbf24',
      slate: isLight ? '#64748b' : '#94a3b8',
      rose: isLight ? '#be123c' : '#fb7185',
      violet: isLight ? '#6d28d9' : '#a78bfa'
    };
  }

  function showChartFallback(canvasId, message) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || !canvas.parentElement) return;
    var wrap = canvas.parentElement;
    wrap.innerHTML = '<div class="chart-fallback mono">' + message + '</div>';
  }

  function buildSae302TrendChart(metrics, palette) {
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
            borderColor: palette.amber,
            backgroundColor: 'transparent',
            borderWidth: 2.2,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            tension: 0.25
          },
          {
            label: 'Gazole (€/L)',
            data: gazoleData,
            borderColor: palette.cyan,
            backgroundColor: palette.cyanFill,
            fill: true,
            borderWidth: 2.4,
            pointRadius: 2.5,
            pointHoverRadius: 5,
            tension: 0.25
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
              color: palette.text,
              usePointStyle: true,
              boxWidth: 8,
              font: { family: "'Inter', sans-serif", size: 12, weight: '600' }
            }
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            borderColor: palette.tooltipBorder,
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
              color: palette.muted,
              maxRotation: 45,
              autoSkip: true,
              maxTicksLimit: 12,
              font: { family: "'JetBrains Mono', monospace", size: 11 }
            },
            grid: { color: palette.grid }
          },
          y: {
            ticks: {
              color: palette.muted,
              font: { family: "'JetBrains Mono', monospace", size: 11 },
              callback: function (v) { return Number(v).toFixed(2).replace('.', ',') + ' €'; }
            },
            grid: { color: palette.grid }
          }
        }
      }
    });
  }

  function buildSae301CommunesChart(metrics, palette) {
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
            backgroundColor: palette.emerald,
            borderRadius: 3
          },
          {
            label: 'Annoncée seulement',
            data: communes.map(function (c) { return c.statuses.annoncee_seulement || 0; }),
            backgroundColor: palette.cyan,
            borderRadius: 3
          },
          {
            label: 'Inconnu',
            data: communes.map(function (c) { return c.statuses.inconnu || 0; }),
            backgroundColor: palette.slate,
            borderRadius: 3
          },
          {
            label: 'Retirée / Rejetée',
            data: communes.map(function (c) { return (c.statuses.retiree || 0) + (c.statuses.rejetee || 0); }),
            backgroundColor: palette.rose,
            borderRadius: 3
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
              color: palette.text,
              boxWidth: 12,
              font: { family: "'Inter', sans-serif", size: 11, weight: '600' }
            }
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            borderColor: palette.tooltipBorder,
            borderWidth: 1,
            padding: 10
          }
        },
        scales: {
          x: {
            stacked: true,
            ticks: {
              color: palette.text,
              font: { family: "'Inter', sans-serif", size: 11, weight: '500' }
            },
            grid: { display: false }
          },
          y: {
            stacked: true,
            beginAtZero: true,
            ticks: {
              color: palette.muted,
              font: { family: "'JetBrains Mono', monospace", size: 11 }
            },
            grid: { color: palette.grid }
          }
        }
      }
    });
  }

  function buildSae301ThemesChart(metrics, palette) {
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
              return t.theme === 'INDETERMINE' ? palette.amber : palette.cyan;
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
            backgroundColor: palette.tooltipBg,
            borderColor: palette.tooltipBorder,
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
              color: palette.muted,
              font: { family: "'JetBrains Mono', monospace", size: 11 }
            },
            grid: { color: palette.grid }
          },
          y: {
            ticks: {
              color: palette.text,
              font: { family: "'JetBrains Mono', monospace", size: 10.5 }
            },
            grid: { display: false }
          }
        }
      }
    });
  }

  function applyThemeToCharts() {
    if (!chartInstances.length) return;
    var palette = getThemeColors();

    chartInstances.forEach(function (entry) {
      var chart = entry.chart;
      var kind = entry.kind;
      if (!chart) return;

      if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
        chart.options.plugins.legend.labels.color = palette.text;
      }
      if (chart.options.plugins && chart.options.plugins.tooltip) {
        chart.options.plugins.tooltip.backgroundColor = palette.tooltipBg;
        chart.options.plugins.tooltip.borderColor = palette.tooltipBorder;
      }

      if (chart.options.scales) {
        if (chart.options.scales.x) {
          if (chart.options.scales.x.ticks) {
            chart.options.scales.x.ticks.color = kind === 'communes' ? palette.text : palette.muted;
          }
          if (chart.options.scales.x.grid && chart.options.scales.x.grid.display !== false) {
            chart.options.scales.x.grid.color = palette.grid;
          }
        }
        if (chart.options.scales.y) {
          if (chart.options.scales.y.ticks) {
            chart.options.scales.y.ticks.color = kind === 'themes' ? palette.text : palette.muted;
          }
          if (chart.options.scales.y.grid && chart.options.scales.y.grid.display !== false) {
            chart.options.scales.y.grid.color = palette.grid;
          }
        }
      }

      if (kind === 'trend' && chart.data.datasets.length >= 2) {
        chart.data.datasets[0].borderColor = palette.amber;
        chart.data.datasets[1].borderColor = palette.cyan;
        chart.data.datasets[1].backgroundColor = palette.cyanFill;
      } else if (kind === 'communes' && chart.data.datasets.length >= 4) {
        chart.data.datasets[0].backgroundColor = palette.emerald;
        chart.data.datasets[1].backgroundColor = palette.cyan;
        chart.data.datasets[2].backgroundColor = palette.slate;
        chart.data.datasets[3].backgroundColor = palette.rose;
      } else if (kind === 'themes' && chart.data.datasets.length >= 1) {
        var labels = chart.data.labels || [];
        chart.data.datasets[0].backgroundColor = labels.map(function (lbl) {
          return lbl === 'INDETERMINE' ? palette.amber : palette.cyan;
        });
      }

      chart.update('none');
    });
  }

  function isCanvasVisible(canvas) {
    if (!canvas) return false;
    if (canvas.closest('[hidden]')) return false;
    return canvas.offsetParent !== null;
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
    var palette = getThemeColors();
    var themes = buildSae301ThemesChart(metrics, palette);
    if (themes) chartInstances.push({ kind: 'themes', chart: themes });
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
        var palette = getThemeColors();
        var trend = buildSae302TrendChart(metrics, palette);
        var communes = buildSae301CommunesChart(metrics, palette);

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
  window.addEventListener('portfolio:themechange', applyThemeToCharts);
  window.addEventListener('portfolio:modalshown', handleModalShown);
})();
