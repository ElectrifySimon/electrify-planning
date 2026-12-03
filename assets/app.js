/* PLA page: charts, tabs, nav state. Data comes from assets/data.js */
(function () {
  var D = window.PLA_DATA || {};
  var PALETTE = ['#0073a7', '#f3913a', '#fdc428', '#90d7c8', '#d35079', '#95c11f',
                 '#976e46', '#64748b', '#0ea5e9', '#8b5cf6', '#ef4444', '#14b8a6'];
  var INK = '#0f172a', MUTED = '#64748b', LINE = '#e2e8f0', AXIS = '#cbd5e1';

  var UNITS = {fig1: 'GW', fig4: 'GW', fig13: 'TWh per day', fig14: 'W', fig19: 'index', fig23: 'index', fig5: 'MW'};

  var CITATION = "IRENA (2026), Planning for electrification with renewables: The evolving role of electricity demand profiles, International Renewable Energy Agency, Abu Dhabi";

  var NOTES = {
    fig1: ['Every hour of 2024, in GW, or the daily mean on narrow screens. The winter peak and the summer trough set the capacity question.',
           'Source: ' + CITATION + ', Figure 1. Germany, hourly resolved.'],
    fig4: ['One summer day in California, split by the source meeting residual demand. The midday dip is solar pushing conventional generation down.',
           'Source: ' + CITATION + ', Figure 4, for 21 June 2024.'],
    fig13: ['Cooling demand by day of year for India in the 2050s, against total daily electricity demand. Bands show the model spread.',
            'Source: ' + CITATION + ', Figure 13, multi-model ensemble, high-emissions scenario.'],
    fig14: ['Measured heat pump demand against the German standard load profile, averaged across the sample by hour of day.',
            'Source: ' + CITATION + ', Figure 14, Lower Saxony households 2018 to 2020.'],
    fig19: ['Charging profiles by vehicle type. Trucks and light commercial vehicles charge late; two and three wheelers charge early.',
            'Source: ' + CITATION + ', Figure 19.'],
    fig23: ['Illustrative daily load curves for six industry sub-sectors.',
            'Source: ' + CITATION + ', Figure 23.'],
    fig5: ['Flexible power available upward and downward, by technology. Downward potential is larger for most options.',
           'Source: ' + CITATION + ', Figure 5, EU-27 for 2030.']
  };

  function axisCommon(extra) {
    var a = {
      axisLine: { lineStyle: { color: AXIS } },
      axisTick: { show: false },
      axisLabel: { color: MUTED, fontSize: 11, fontFamily: 'Figtree' },
      splitLine: { show: true, lineStyle: { color: LINE, type: 'solid' } }
    };
    return Object.assign(a, extra || {});
  }

  function baseOption(title) {
    return {
      color: PALETTE,
      textStyle: { fontFamily: 'Figtree, Helvetica Neue, Arial, sans-serif', color: INK },
      animationDuration: 500,
      grid: { left: 56, right: 26, top: 26, bottom: 74, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fff',
        borderColor: LINE,
        borderWidth: 1,
        padding: [10, 12],
        textStyle: { color: INK, fontSize: 12.5 },
        axisPointer: { type: 'line', lineStyle: { color: AXIS, width: 1 } },
        extraCssText: 'box-shadow:0 8px 24px -12px rgba(15,23,42,.3);border-radius:8px;'
      },
      legend: {
        bottom: 0, left: 'center', icon: 'roundRect',
        itemWidth: 10, itemHeight: 10, itemGap: 18,
        textStyle: { color: '#475569', fontSize: 12 }
      }
    };
  }

  function narrow() { return window.innerWidth < 700; }

  function build(key) {
    var c = D[key];
    if (!c) return null;
    var o = baseOption();

    if (key === 'fig1') {
      var pts = c.rows.map(function (r) { return [r[0], r[1]]; });
      var dates = pts.map(function (p) { return p[0]; });
      var vals = pts.map(function (p) { return p[1]; });
      var step = narrow() ? 2190 : 1460;   // 6 labels wide, 4 labels narrow
      if (narrow()) {
        // daily means keep the seasonal shape and stop the line reading as a solid band
        var dv = [], dd = [];
        for (var d0 = 0; d0 < vals.length; d0 += 24) {
          var chunk = vals.slice(d0, d0 + 24).filter(function (v) { return typeof v === 'number'; });
          if (!chunk.length) continue;
          dv.push(+(chunk.reduce(function (a, b) { return a + b; }, 0) / chunk.length).toFixed(1));
          dd.push(dates[d0]);
        }
        vals = dv; dates = dd;
        step = 61;                          // roughly every two months on 366 points
      }
      var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: dates,
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true,
          interval: function (i) { return i % step === 0 || i === dates.length - 1; },
          formatter: function (v) { var m = parseInt(v.slice(5, 7), 10) - 1; return MON[m] + (m === 0 ? ' 2024' : ''); } },
        splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true, splitLine: { show: true, lineStyle: { color: LINE } } });
      o.series = [{
        name: narrow() ? 'Daily mean demand' : 'Electricity demand', type: 'line', showSymbol: false, sampling: 'lttb',
        data: vals,
        lineStyle: { width: narrow() ? 1.8 : 1.4, color: PALETTE[0] },
        areaStyle: { color: 'rgba(0,115,167,.10)' }
      }];
      o.legend.show = false;
      o.grid.bottom = 40;
    }

    if (key === 'fig4') {
      var cols = c.columns.slice(1);
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: c.rows.map(function (r) { return r[0] + ':00'; }),
        splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value' });
      o.series = cols.map(function (name, i) {
        return { name: name, type: 'line', stack: 'supply', showSymbol: false, symbol: 'none',
          lineStyle: { width: 0.8 }, areaStyle: { opacity: 0.85 },
          emphasis: { focus: 'series' },
          data: c.rows.map(function (r) { return r[i + 1]; }) };
      });
    }

    if (key === 'fig13') {
      var rows = c.rows.filter(function (r) { return r[1] != null; });
      var x = rows.map(function (r) { return Math.round(r[0]); });
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: x,
        axisLabel: { color: MUTED, fontSize: 11, hideOverlap: true, interval: narrow() ? 120 : 60 }, splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [
        { name: 'Band base', type: 'line', stack: 'env', showSymbol: false, symbol: 'none',
          lineStyle: { opacity: 0 }, areaStyle: { opacity: 0 }, data: rows.map(function (r) { return r[3]; }), tooltip: { show: false }, legendHoverLink: false },
        { name: 'Model spread', type: 'line', stack: 'env', showSymbol: false, symbol: 'none',
          lineStyle: { opacity: 0 }, areaStyle: { color: 'rgba(211,80,121,.16)' },
          data: rows.map(function (r) { return Math.max(0, (r[4] || 0) - (r[3] || 0)); }) },
        { name: 'Air conditioning, mean', type: 'line', showSymbol: false, symbol: 'none',
          lineStyle: { width: 2, color: PALETTE[0] }, data: rows.map(function (r) { return r[2]; }) },
        { name: 'Total demand, 2050', type: 'line', showSymbol: false, symbol: 'none',
          lineStyle: { width: 1.4, color: PALETTE[7], type: 'dashed' }, data: rows.map(function (r) { return r[1]; }) }
      ];
    }

    if (key === 'fig14') {
      var agg = {}, n = {};
      c.rows.forEach(function (r) {
        var h = Math.round(parseFloat(r[2]));
        agg[h] = agg[h] || [0, 0]; n[h] = (n[h] || 0) + 1;
        agg[h][0] += (r[3] || 0); agg[h][1] += (r[4] || 0);
      });
      var hrs = Object.keys(agg).map(Number).sort(function (a, b) { return a - b; });
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: hrs.map(function (h) { return h + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = [
        { name: 'Heat pumps, measured (WPuQ)', type: 'line', showSymbol: false, smooth: true,
          lineStyle: { width: 2.2, color: PALETTE[0] }, data: hrs.map(function (h) { return +(agg[h][1] / n[h]).toFixed(1); }) },
        { name: 'Standard load profile (BDEW)', type: 'line', showSymbol: false, smooth: true,
          lineStyle: { width: 2, color: PALETTE[4], type: 'dashed' }, data: hrs.map(function (h) { return +(agg[h][0] / n[h]).toFixed(1); }) }
      ];
    }

    if (key === 'fig19') {
      var cols19 = c.columns.slice(1);
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: c.rows.map(function (r) { return r[0].slice(0, 5); }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = cols19.map(function (name, i) {
        return { name: name, type: 'line', showSymbol: false, smooth: true, lineStyle: { width: 2 },
          data: c.rows.map(function (r) { return r[i + 1]; }) };
      });
    }

    if (key === 'fig23') {
      var cols23 = c.columns.slice(1);
      o.xAxis = axisCommon({ type: 'category', boundaryGap: false, data: c.rows.map(function (r) { return r[0] + ':00'; }), splitLine: { show: false } });
      o.yAxis = axisCommon({ type: 'value', scale: true });
      o.series = cols23.map(function (name, i) {
        return { name: name, type: 'line', showSymbol: false, smooth: true, lineStyle: { width: 2 },
          data: c.rows.map(function (r) { return r[i + 1]; }) };
      });
    }

    if (key === 'fig5') {
      var rr = c.rows.slice().sort(function (a, b) { return (a[1] || 0) - (b[1] || 0); });
      o.grid = { left: 210, right: 60, top: 20, bottom: 60, containLabel: false };
      o.xAxis = axisCommon({ type: 'value', axisLabel: { color: MUTED, fontSize: 11, formatter: function (v) { return Math.abs(v).toLocaleString(); } } });
      o.yAxis = axisCommon({ type: 'category', data: rr.map(function (r) { return r[0]; }),
        axisLabel: { color: '#334155', fontSize: 12, width: 190, overflow: 'truncate' }, splitLine: { show: false } });
      o.series = [
        { name: 'Upward flexible power', type: 'bar', barWidth: 9, itemStyle: { color: PALETTE[0], borderRadius: [0, 3, 3, 0] },
          data: rr.map(function (r) { return r[1]; }) },
        { name: 'Downward flexible power', type: 'bar', barWidth: 9, itemStyle: { color: PALETTE[1], borderRadius: [3, 0, 0, 3] },
          data: rr.map(function (r) { return r[2]; }) }
      ];
    }

    return o;
  }

  var chart, current = 'fig1';
  function render(key) {
    var opt = build(key);
    if (!opt) return;
    chart.setOption(opt, true);
    var n = NOTES[key] || ['', ''];
    document.getElementById('chartTitle').textContent = D[key].title + (UNITS[key] ? ' (' + UNITS[key] + ')' : '');
    document.getElementById('chartNote').textContent = n[0];
    document.getElementById('chartSource').textContent = n[1];
  }

  document.addEventListener('DOMContentLoaded', function () {
    var el = document.getElementById('chart');
    if (!el || !window.echarts) return;
    chart = echarts.init(el, null, { renderer: 'canvas' });
    render(current);

    document.querySelectorAll('.tab').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.tab').forEach(function (x) { x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); });
        b.classList.add('is-active'); b.setAttribute('aria-selected', 'true');
        current = b.dataset.chart;
        render(current);
        requestAnimationFrame(resize);
      });
    });

    var resize = function () { if (chart) chart.resize(); };
    requestAnimationFrame(function () { resize(); requestAnimationFrame(resize); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    window.addEventListener('load', resize);
    window.addEventListener('resize', function () { resize(); render(current); });
    if (window.ResizeObserver) { new ResizeObserver(resize).observe(el); }
    setTimeout(resize, 600);

    // header state
    var hdr = document.getElementById('siteHeader');
    var onScroll = function () { hdr.classList.toggle('is-stuck', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // active nav from sections
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { io.observe(s); });

    // copy bibtex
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
