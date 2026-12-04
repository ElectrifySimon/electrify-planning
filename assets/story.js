/* Story page charts: share of final energy, the residual build, and the slice loss.
   Data comes from window.PLA_DATA, the same series the report figures are drawn from. */
(function () {
  'use strict';

  var INK = '#0f172a', MUTED = '#64748b', LINE = '#e2e8f0', BLUE = '#0073a7', RED = '#b91c1c';
  var FONT = 'Figtree, "Helvetica Neue", Arial, sans-serif';
  var charts = {};

  function data() { return window.PLA_DATA || {}; }

  function base(grid) {
    return {
      textStyle: { fontFamily: FONT },
      animation: true, animationDuration: 1250, animationDurationUpdate: 650,
      animationEasing: 'cubicOut', animationEasingUpdate: 'cubicOut',
      grid: grid || { left: 46, right: 18, top: 26, bottom: 34, containLabel: true },
      tooltip: {
        trigger: 'axis', backgroundColor: '#0f172a', borderWidth: 0,
        textStyle: { color: '#fff', fontSize: 12 }, padding: [8, 11]
      }
    };
  }

  function mount(id, option) {
    var el = document.getElementById(id);
    if (!el) return;
    var c = echarts.getInstanceByDom(el) || echarts.init(el, null, { renderer: 'canvas' });
    c.setOption(option, true);
    charts[id] = c;
  }

  /* ---------------------------------------------------------------- act 1 */
  function shareChart() {
    mount('a1-share', {
      textStyle: { fontFamily: FONT },
      animation: true, animationDuration: 1100, animationEasing: 'cubicOut',
      grid: { left: 8, right: 20, top: 34, bottom: 8, containLabel: true },
      tooltip: { trigger: 'item', formatter: '{b}: {c}% of final energy', backgroundColor: '#0f172a',
        borderWidth: 0, textStyle: { color: '#fff', fontSize: 12 } },
      xAxis: {
        type: 'category', data: ['2024', '2035'], axisTick: { show: false },
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { color: MUTED, fontSize: 12 }
      },
      yAxis: {
        type: 'value', max: 40, axisLabel: { color: MUTED, fontSize: 11, formatter: '{value}%' },
        splitLine: { lineStyle: { color: LINE } }
      },
      series: [{
        type: 'bar', barWidth: '46%', animationDelay: function (i) { return 220 + i * 260; },
        data: [
          { value: 23, itemStyle: { color: '#94a3b8' } },
          { value: 35, itemStyle: { color: BLUE } }
        ],
        label: { show: true, position: 'top', color: INK, fontSize: 15, fontWeight: 700, formatter: '{c}%',
          animation: true, animationDuration: 400, animationDelay: 900 },
        itemStyle: { borderRadius: [4, 4, 0, 0] }
      }]
    });
  }

  /* ---------------------------------------------------------------- act 4 */
  var buildStep = 0;

  function residualChart() {
    var d = data().fig4;
    if (!d || !d.rows) return;
    var cols = d.columns || [], rows = d.rows;
    var series = [];
    if (buildStep >= 1) {
      for (var ci = 1; ci <= 9; ci++) {
        (function (i) {
          series.push({
            name: cols[i], type: 'line', stack: 'supply', showSymbol: false,
            animationDelay: function (idx) { return 320 + Math.min(idx, 90) * 3; },
            lineStyle: { width: 0.6 }, areaStyle: { opacity: 0.82 },
            data: rows.map(function (r) { return r[i] * 0.1; })
          });
        })(ci);
      }
    }
    series.push({
      name: 'Demand', type: 'line', showSymbol: false, z: 5,
      animationDelay: function (idx) { return Math.min(idx, 90) * 2; },
      itemStyle: { color: INK },
      lineStyle: { width: 2, type: buildStep === 2 ? 'dashed' : 'solid', color: INK },
      data: rows.map(function (r) { return r[10] * 0.1; })
    });
    if (buildStep === 2) {
      series.push({
        name: 'Residual demand', type: 'line', showSymbol: false, z: 6,
        animationDelay: function (idx) { return 980 + Math.min(idx, 90) * 2; },
        lineStyle: { width: 2.6, color: RED }, itemStyle: { color: RED },
        data: rows.map(function (r) { return r[11] * 0.1; })
      });
    }
    var o = base({ left: 52, right: 24, top: 28, bottom: 34, containLabel: true });
    o.xAxis = {
      type: 'category', boundaryGap: false, data: rows.map(function (r) { return r[0] + ':00'; }),
      axisTick: { show: false }, axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisLabel: { color: MUTED, fontSize: 11, interval: 3 }
    };
    o.yAxis = {
      type: 'value', name: 'GW', min: 0, max: 50, interval: 10,
      nameTextStyle: { color: MUTED, fontSize: 11, padding: [0, 0, 0, -26] },
      axisLabel: { color: MUTED, fontSize: 11 }, splitLine: { lineStyle: { color: LINE } }
    };
    var phone = window.innerWidth < 760;
    o.grid.top = phone ? 24 : 26;
    o.grid.bottom = phone ? 62 : 52;
    o.legend = { top: 'auto', bottom: 0, left: 'center', type: 'scroll',
      icon: 'roundRect', itemWidth: 8, itemHeight: 8, itemGap: phone ? 8 : 12,
      textStyle: { color: '#475569', fontSize: phone ? 9.5 : 10.5 },
      padding: [2, 4], backgroundColor: 'transparent', borderWidth: 0, pageIconSize: 7 };
    o.series = series;
    mount('a4-build', o);
  }

  function wireSteps() {
    var btns = document.querySelectorAll('.stepbtn');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        buildStep = Number(b.getAttribute('data-step')) || 0;
        Array.prototype.forEach.call(btns, function (x) {
          x.classList.toggle('is-active', x === b);
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        residualChart();
      });
    });
  }

  /* ---------------------------------------------------------------- act 5 */
  function sliceChart() {
    var d = data().fig1;
    if (!d || !d.rows) return;
    var vals = d.rows.map(function (r) { return r[1]; }).sort(function (a, b) { return b - a; });

    /* rebuild the year as 32 slices: four seasons, two day types, four blocks */
    var acc = {}, keys = [], i, j;
    var stamp = d.rows.map(function (r) { return r[0]; });
    for (i = 0; i < d.rows.length; i++) {
      var t = new Date(stamp[i].replace(' ', 'T'));
      var mo = t.getMonth() + 1;
      var season = mo === 12 || mo <= 2 ? 0 : mo <= 5 ? 1 : mo <= 8 ? 2 : 3;
      var daytype = (t.getDay() === 0 || t.getDay() === 6) ? 1 : 0;
      var h = t.getHours();
      var block = h < 6 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3;
      var k = season + '-' + daytype + '-' + block;
      if (!acc[k]) { acc[k] = [0, 0]; keys.push(k); }
      acc[k][0] += d.rows[i][1]; acc[k][1] += 1;
    }
    var levels = keys.map(function (k) { return acc[k][0] / acc[k][1]; })
      .sort(function (a, b) { return b - a; });

    /* a 32 level staircase across the sorted year, for comparison with the hourly curve */
    var step = [];
    var per = Math.ceil(vals.length / levels.length);
    for (i = 0; i < levels.length; i++) {
      for (j = 0; j < per && i * per + j < vals.length; j++) step.push(levels[i]);
    }

    var o = base({ left: 52, right: 24, top: 28, bottom: 34, containLabel: true });
    o.tooltip = {
      trigger: 'axis', backgroundColor: '#0f172a', borderWidth: 0,
      textStyle: { color: '#fff', fontSize: 12 },
      formatter: function (p) {
        var rank = p[0].axisValue;
        return 'Hour rank ' + rank + ' of 8,784<br/>' + p.map(function (x) {
          return x.marker + x.seriesName + ': ' + Number(x.value).toFixed(1) + ' GW';
        }).join('<br/>');
      }
    };
    o.xAxis = {
      type: 'category', boundaryGap: false, name: 'hours, sorted from highest', nameLocation: 'middle',
      nameGap: 26, nameTextStyle: { color: MUTED, fontSize: 11 },
      data: vals.map(function (_, k) { return k; }),
      axisTick: { show: false }, axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisLabel: { color: '#475569', fontSize: 11.5, interval: function (i) { return i % 2000 === 0; } }
    };
    o.yAxis = {
      type: 'value',
      axisLabel: { color: '#475569', fontSize: 11.5 }, splitLine: { lineStyle: { color: LINE } }
    };
    o.series = [
      {
        name: 'Actual demand', type: 'line', showSymbol: false, smooth: false,
        lineStyle: { width: 2.2, color: INK }, itemStyle: { color: INK }, data: vals
      },
      {
        name: '', type: 'line', showSymbol: false, step: 'start',
        lineStyle: { width: 2.4, color: BLUE }, itemStyle: { color: BLUE }, data: step
      }
    ];
    o.series[1].name = '32-slice reconstruction';
    o.grid.bottom = 54;
    o.legend = { top: 'auto', bottom: 0, left: 'center', type: 'plain', icon: 'roundRect',
      itemWidth: 9, itemHeight: 9, itemGap: 16, textStyle: { color: '#475569', fontSize: 11 },
      padding: [2, 4], backgroundColor: 'transparent', borderWidth: 0 };
    mount('a5-slices', o);
  }

  /* walk 0 -> 1 -> 2 once, so the figure tells the story by itself */
  function autoplay() {
    var fig = document.getElementById('a4-build');
    var btns = document.querySelectorAll('.stepbtn');
    if (!fig || !('IntersectionObserver' in window)) return;
    var done = false, timers = [];
    function step(n) {
      buildStep = n;
      Array.prototype.forEach.call(btns, function (x) {
        var on = Number(x.getAttribute('data-step')) === n;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      residualChart();
    }
    function start() {
      if (done) return;
      done = true;
      timers.push(setTimeout(function () { step(1); }, 900));
      timers.push(setTimeout(function () { step(2); }, 2600));
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) start(); });
    }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
    io.observe(fig);
    function near() {
      var r = fig.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.8 && r.bottom > 0) { start(); window.removeEventListener('scroll', near); }
    }
    window.addEventListener('scroll', near, { passive: true });
    setTimeout(near, 1200);
    document.querySelectorAll('.stepbtn').forEach(function (b) {
      b.addEventListener('click', function () { timers.forEach(clearTimeout); });
    });
  }

  /* ---------------------------------------------------------------- boot */
  function drawAll() {
    shareChart();
    residualChart();
    sliceChart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { wireSteps(); drawAll(); autoplay(); });
  } else {
    wireSteps(); drawAll(); autoplay();
  }

  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      Object.keys(charts).forEach(function (k) {
        if (charts[k] && !charts[k].isDisposed()) charts[k].resize();
      });
    }, 120);
  });
})();
