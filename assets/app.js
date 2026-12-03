/* PLA page: charts, tabs, nav state. Data comes from assets/data.js. */
(function () {
  var D = window.PLA_DATA || {};
  var PALETTE = ['#0073a7', '#f3913a', '#fdc428', '#90d7c8', '#d35079', '#95c11f',
                 '#976e46', '#64748b', '#0ea5e9', '#8b5cf6', '#ef4444', '#14b8a6'];
  var INK = '#0f172a', MUTED = '#64748b', LINE = '#e2e8f0', AXIS = '#cbd5e1';

  var CITATION = "IRENA (2026), Planning for electrification with renewables: The evolving role of electricity demand profiles, International Renewable Energy Agency, Abu Dhabi";

  /* head = what the chart means, in one declarative sentence.
     unit = what is measured, on which population, scientist style. */
  var META = {
    fig1: {
      head: 'German demand more than doubles between its quietest and busiest hour, and the peak falls in winter.',
      unit: 'Hourly electricity demand (GW), Germany, 2024.',
      fig: 'Figure 1'
    },
    fig2: {
      head: 'A week in June still moves 36 GW, so the annual average understates what the system has to meet.',
      unit: 'Hourly electricity demand (GW), a week in June 2024.',
      fig: 'Figure 2'
    },
    fig3ldc: {
      head: 'Wind and solar push residual demand close to zero for most of the year, but the hours near 70 GW still decide the fleet.',
      unit: 'Load duration and residual load duration (GW), Germany, 2024, by hour of the year.',
      fig: 'Figure 3'
    },
    fig4: {
      head: 'Solar empties the middle of the day, and the system has three hours to replace 157 GW as the sun sets.',
      unit: 'Residual demand by source (GW), California, 21 June 2024.',
      fig: 'Figure 4'
    },
    fig5: {
      head: 'Flexibility covers 22% of EU peak demand upward and 17% downward, and most of it sits in vehicles and heating.',
      unit: 'Flexible power by technology (MW), EU-27, 2030.',
      fig: 'Figure 5'
    },
    fig13: {
      head: 'Air conditioning carries 43% of India\'s daily demand in June, and almost none of it in winter.',
      unit: 'Daily electricity demand (TWh per day), India, 2050s, high-emissions case.',
      fig: 'Figure 13'
    },
    fig14: {
      head: 'Heat pumps peak at five in the morning, four hours before the standard profile planners still use.',
      unit: 'Average household demand (W) by hour, Lower Saxony, 2018 to 2020.',
      fig: 'Figure 14'
    },
    fig17: {
      head: 'Danish households take a steady 3 to 6% of their daily electricity in every hour, so the national profile stays flat.',
      unit: 'Share of daily consumption per hour (%), Denmark, 2021 to 2023.',
      fig: 'Figure 17'
    },
    fig18: {
      head: 'Data centre demand moves by 5% across the day, so the problem is volume, not shape.',
      unit: 'Normalised demand by hour (share of daily total), five operating cases.',
      fig: 'Figure 18'
    },
    fig19: {
      head: 'Cars charge at eight in the evening, trucks at ten and two-wheelers at midnight, so each fleet loads the grid at a different hour.',
      unit: 'Normalised charging profile by vehicle class (index, 1 = daily peak).',
      fig: 'Figure 19'
    },
    fig23: {
      head: 'Cement runs flat around the clock, while chemicals and aluminium swing by a factor of two.',
      unit: 'Illustrative load by sub-sector (index, 1 = annual average).',
      fig: 'Figure 23'
    }
  };

  function narrow() { return window.innerWidth < 700; }

  function axisCommon(extra) {
    var a = {
      axisLine: { lineStyle: { color: AXIS } },
      axisTick: { show: false },
      axisLabel: { color: MUTED, fontSize: 11, fontFamily: 'Figtree' },
      splitLine: { show: true, lineStyle: { color: LINE } }
    };
    return Object.assign(a, extra || {});
  }

  function base() {
    return {
      color: PALETTE,
      textStyle: { fontFamily: 'Figtree, Helvetica Neue, Arial, sans-serif', color: INK },
      animationDuration: 450,
      grid: { left: 20, right: 24, top: 20, bottom: 42, containLabel: true },
      tooltip: {
        trigger: 'axis', backgroundColor: '#fff', borderColor: LINE, borderWidth: 1,
        padding: [10, 12], textStyle: { color: INK, fontSize: 12.5 },
        axisPointer: { type: 'line', lineStyle: { color: AXIS, width: 1 } },
        extraCssText: 'box-shadow:0 8px 24px -12px rgba(15,23,42,.3);border-radius:8px;'
      },
      legend: {
        top: 26, left: 10, icon: 'roundRect', itemWidth: 9, itemHeight: 9,
        itemGap: 12, textStyle: { color: '#475569', fontSize: 11 },
        type: 'scroll', pageIconSize: 8, padding: [3, 7],
        backgroundColor: 'rgba(255,255,255,.88)', borderRadius: 6
      }
    };
  }

  function line(name, data, i, opts) {
    var col = (opts && opts.color) || PALETTE[i % PALETTE.length];
    var base = {
      name: name, type: 'line', showSymbol: false, symbol: 'none',
      color: col, itemStyle: { color: col },
      lineStyle: { width: 2, color: col },
      emphasis: { focus: 'series' }, data: data
    };
    return Object.assign(base, opts || {});
  }

  function build(key) {
    var c = D[key];
    if (!c) return null;
    var o = base();
    var rows = c.rows;

    if (key === 'fig1') {
      var dd = [], vv = [];
      rows.forEach(function (r) { dd.push(r[0]); vv.push(r[1]); });
      var step = 1460;
      if (narrow()) {
        var dv = [], dd2 = [];
        for (var i = 0; i < vv.length; i += 24) {
          var chunk = vv.slice(i, i + 24).filter(function (v) { return typeof v === 'number'; });
          if (!chunk.length) continue;
          dv.push(+(chunk.reduce(function (a, b) { return a + b; }, 0) / chunk.length).toFixed(1));
          dd2.push(dd[i]);
        }
        vv = dv; dd = dd2; step = 61;
      }
      var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: dd,
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true,
          interval: function (i) { return i % step === 0 || i === dd.length - 1; },
          formatter: function (v) { var m = parseInt(v.slice(5, 7), 10) - 1; return MON[m]; } },
        splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [line(narrow() ? 'Daily mean demand' : 'Demand', vv, 0,
        { lineStyle: { width: narrow() ? 1.8 : 1.3, color: PALETTE[0] }, areaStyle: { color: 'rgba(0,115,167,.10)' } })];
      o.legend.show = false;
      o.grid.bottom = 36;
    }

    if (key === 'fig2') {
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: rows.map(function (r) { return r[0]; }),
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true,
          formatter: function (v) { return v.slice(0, 6); } },
        splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [line('Demand', rows.map(function (r) { return r[1]; }), 0,
        { lineStyle: { width: 2, color: PALETTE[0] }, areaStyle: { color: 'rgba(0,115,167,.10)' } })];
      o.legend.show = false;
      o.grid.bottom = 36;
    }

    if (key === 'fig3ldc') {
      var stride = narrow() ? 24 : 8, sample = [];
      for (var s = 0; s < rows.length; s += stride) sample.push(rows[s]);
      if (rows.length && sample[sample.length - 1] !== rows[rows.length - 1]) sample.push(rows[rows.length - 1]);
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: sample.map(function (r) { return Math.round(r[0]); }),
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true,
          formatter: function (v) { return v === '0' ? '0 h' : v + ' h'; } },
        splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [
        line('Load duration', sample.map(function (r) { return r[4]; }), 7,
          { color: '#94a3b8', lineStyle: { width: 1.8, type: 'dashed', color: '#94a3b8' } }),
        line('Residual load duration', sample.map(function (r) { return r[3]; }), 0,
          { color: PALETTE[0], lineStyle: { width: 2.6, color: PALETTE[0] } })
      ];
      o.legend.show = true;
    }

    if (key === 'fig4') {
      var cols = c.columns;
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: rows.map(function (r) { return r[0] + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value' });
      var series = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (ci) {
        return {
          name: cols[ci], type: 'line', stack: 'supply', showSymbol: false, symbol: 'none',
          lineStyle: { width: 0.8 }, areaStyle: { opacity: 0.85 }, emphasis: { focus: 'series' },
          data: rows.map(function (r) { return r[ci]; })
        };
      });
      series.push(line('Demand', rows.map(function (r) { return r[10]; }), 10,
        { color: '#0f172a', lineStyle: { width: 2, type: 'dashed', color: '#0f172a' } }));
      series.push(line('Residual demand', rows.map(function (r) { return r[11]; }), 11,
        { color: '#b91c1c', lineStyle: { width: 2.6, color: '#b91c1c' } }));
      o.series = series;
    }

    if (key === 'fig5') {
      var rr = rows.slice().sort(function (a, b) { return (a[1] || 0) - (b[1] || 0); });
      o.grid = { left: 10, right: 40, top: 16, bottom: 58, containLabel: true };
      o.xAxis = axisCommon({ type: 'value',
        axisLabel: { color: MUTED, fontSize: 11, formatter: function (v) { return Math.abs(v).toLocaleString(); } } });
      o.yAxis = axisCommon({ type: 'category', data: rr.map(function (r) { return r[0]; }),
        axisLabel: { color: '#334155', fontSize: 12, width: 190, overflow: 'truncate' },
        splitLine: { show: false } });
      o.series = [
        { name: 'Upward', type: 'bar', barWidth: 9, itemStyle: { color: PALETTE[0], borderRadius: [0, 3, 3, 0] },
          data: rr.map(function (r) { return r[1]; }) },
        { name: 'Downward', type: 'bar', barWidth: 9, itemStyle: { color: PALETTE[1], borderRadius: [3, 0, 0, 3] },
          data: rr.map(function (r) { return r[2]; }) }
      ];
    }

    if (key === 'fig13') {
      var r13 = rows.filter(function (r) { return r[1] != null; });
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: r13.map(function (r) { return Math.round(r[0]); }),
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true, interval: narrow() ? 120 : 60 },
        splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [
        line('Total demand, 2050', r13.map(function (r) { return r[1]; }), 7,
          { lineStyle: { width: 1.6, type: 'dashed', color: PALETTE[7] } }),
        line('Air conditioning, mean', r13.map(function (r) { return r[2]; }), 0,
          { lineStyle: { width: 2.4, color: PALETTE[0] }, areaStyle: { color: 'rgba(0,115,167,.12)' } })
      ];
      o.legend.show = true;
    }

    if (key === 'fig14') {
      var agg = {}, cnt = {};
      rows.forEach(function (r) {
        var h = Math.round(parseFloat(r[2]));
        if (isNaN(h)) return;
        agg[h] = agg[h] || [0, 0]; cnt[h] = (cnt[h] || 0) + 1;
        agg[h][0] += (r[3] || 0); agg[h][1] += (r[4] || 0);
      });
      var hrs = Object.keys(agg).map(Number).sort(function (a, b) { return a - b; });
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: hrs.map(function (h) { return (h < 10 ? '0' : '') + h + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [
        line('Heat pumps, measured', hrs.map(function (h) { return +(agg[h][1] / cnt[h]).toFixed(1); }), 0,
          { smooth: true, lineStyle: { width: 2.4, color: PALETTE[0] } }),
        line('Standard load profile', hrs.map(function (h) { return +(agg[h][0] / cnt[h]).toFixed(1); }), 4,
          { smooth: true, lineStyle: { width: 2, type: 'dashed', color: PALETTE[4] } })
      ];
      o.legend.show = true;
    }

    if (key === 'fig17') {
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: rows.map(function (r) { return (r[0] < 10 ? '0' : '') + r[0] + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value' });
      o.series = [1, 2, 3].map(function (i) {
        return line(c.columns[i], rows.map(function (r) { return r[i]; }), i - 1,
          { smooth: true, lineStyle: { width: 2 } });
      });
      o.legend.show = true;
    }

    if (key === 'fig18') {
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: rows.map(function (r) { return (r[0] < 10 ? '0' : '') + r[0] + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true,
        axisLabel: { color: MUTED, fontSize: 11, formatter: function (v) { return (v * 100).toFixed(1) + '%'; } } });
      o.series = [1, 2, 3, 4, 5].map(function (i) {
        return line(c.columns[i], rows.map(function (r) { return r[i]; }), i - 1,
          { smooth: true, lineStyle: { width: 1.8 } });
      });
      o.legend.show = true;
    }

    if (key === 'fig19') {
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: rows.map(function (r) { return String(r[0]).slice(0, 5); }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [1, 2, 3, 4, 5].map(function (i) {
        return line(c.columns[i], rows.map(function (r) { return r[i]; }), i - 1,
          { smooth: true, lineStyle: { width: 2 } });
      });
      o.legend.show = true;
    }

    if (key === 'fig23') {
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false,
        data: rows.map(function (r) { return (r[0] < 10 ? '0' : '') + r[0] + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [1, 2, 3, 4, 5, 6].map(function (i) {
        return line(c.columns[i], rows.map(function (r) { return r[i]; }), i - 1,
          { smooth: true, lineStyle: { width: 1.9 } });
      });
      o.legend.show = true;
    }

    return o;
  }

  var chart, current = 'fig1';

  function render(key) {
    var opt = build(key);
    if (!opt) return;
    chart.setOption(opt, true);
    var m = META[key] || { head: '', unit: '', fig: '' };
    document.getElementById('chartTitle').textContent = m.head;
    document.getElementById('chartUnit').textContent = m.unit;
    document.getElementById('chartSource').textContent = 'Source: ' + CITATION + ', ' + m.fig + '.';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('chart');
    if (!el || !window.echarts) return;
    chart = echarts.init(el, null, { renderer: 'canvas' });
    render(current);

    document.querySelectorAll('.tab').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.tab').forEach(function (x) {
          x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false');
        });
        b.classList.add('is-active'); b.setAttribute('aria-selected', 'true');
        current = b.dataset.chart;
        render(current);
        requestAnimationFrame(function () { chart.resize(); });
      });
    });

    var resize = function () { if (chart) chart.resize(); };
    requestAnimationFrame(function () { resize(); requestAnimationFrame(resize); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    window.addEventListener('load', resize);
    window.addEventListener('resize', function () { resize(); render(current); });
    if (window.ResizeObserver) { new ResizeObserver(resize).observe(el); }
    setTimeout(resize, 600);

    var hdr = document.getElementById('siteHeader');
    var onScroll = function () { if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(function (s) { io.observe(s); });
    }

    var btn = document.getElementById('copyCite');
    if (btn) btn.addEventListener('click', function () {
      var t = document.getElementById('bibtex').textContent;
      navigator.clipboard.writeText(t).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy BibTeX'; }, 1800);
      });
    });
  });
})();
