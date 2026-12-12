/* 题库列表页逻辑 */
(function () {
  'use strict';

  renderChrome('problems');

  var state = { kp: 'all', diff: 0, status: 'all', q: '' };

  var DIFFS = [
    { v: 0, label: '全部' },
    { v: 1, label: '入门' },
    { v: 2, label: '进阶' },
    { v: 3, label: '挑战' }
  ];

  var STATUSES = [
    { v: 'all', label: '全部' },
    { v: 'todo', label: '未做' },
    { v: 'bad', label: '未通过' },
    { v: 'ok', label: '已通过' }
  ];

  // ---------- 初始化筛选项 ----------
  function initFilters() {
    var sel = document.getElementById('filter-kp');
    var opts = ['<option value="all">全部知识点</option>'];
    KP_LIST.forEach(function (kp) {
      var n = PROBLEMS.filter(function (p) {
        return p.kp === kp.id;
      }).length;
      opts.push('<option value="' + kp.id + '">' + esc(kp.name) + '（' + n + '）</option>');
    });
    sel.innerHTML = opts.join('');
    sel.value = qs('kp') || 'all';
    state.kp = sel.value;
    sel.onchange = function () {
      state.kp = sel.value;
      render();
    };

    document.getElementById('filter-diff').innerHTML = DIFFS.map(function (d) {
      return '<button class="chip' + (d.v === 0 ? ' active' : '') + '" data-diff="' + d.v + '">' + d.label + '</button>';
    }).join('');

    document.getElementById('filter-status').innerHTML = STATUSES.map(function (s) {
      return '<button class="chip' + (s.v === 'all' ? ' active' : '') + '" data-status="' + s.v + '">' + s.label + '</button>';
    }).join('');

    // 两个 chip 组一起处理
    document.querySelectorAll('.filters').forEach(function (box) {
      box.addEventListener('click', function (e) {
        var btn = e.target.closest('.chip');
        if (!btn) return;
        if (btn.dataset.diff !== undefined) {
          state.diff = Number(btn.dataset.diff);
          document.querySelectorAll('[data-diff]').forEach(function (b) {
            b.classList.toggle('active', b === btn);
          });
        } else if (btn.dataset.status !== undefined) {
          state.status = btn.dataset.status;
          document.querySelectorAll('[data-status]').forEach(function (b) {
            b.classList.toggle('active', b === btn);
          });
        }
        render();
      });
    });

    var search = document.getElementById('filter-search');
    search.value = qs('q') || '';
    state.q = search.value;
    search.oninput = function () {
      state.q = search.value.trim().toLowerCase();
      render();
    };
  }

  // ---------- 过滤 ----------
  function filtered() {
    return PROBLEMS.filter(function (p) {
      if (state.kp !== 'all' && p.kp !== state.kp) return false;
      if (state.diff !== 0 && p.difficulty !== state.diff) return false;
      if (state.status !== 'all') {
        var st = COJ.statsFor(p.id);
        if (state.status === 'todo' && st.attempts > 0) return false;
        if (state.status === 'ok' && !st.solved) return false;
        if (state.status === 'bad' && !(st.attempts > 0 && !st.solved)) return false;
      }
      if (state.q) {
        var hay = (p.id + ' ' + p.title + ' ' + COJ.kpName(p.kp)).toLowerCase();
        if (hay.indexOf(state.q) < 0) return false;
      }
      return true;
    });
  }

  // ---------- 渲染 ----------
  function render() {
    var list = filtered();
    var ov = COJ.overview();

    document.getElementById('list-summary').textContent =
      '共 ' + PROBLEMS.length + ' 题 · 已通过 ' + ov.solvedCount + ' 题 · 提交正确率 ' + ov.accuracy + '%';

    var body = document.getElementById('problem-rows');
    var empty = document.getElementById('empty-state');

    if (list.length === 0) {
      body.innerHTML = '';
      empty.style.display = '';
      return;
    }
    empty.style.display = 'none';

    body.innerHTML = list.map(function (p) {
      var st = COJ.statsFor(p.id);
      var statusHtml;
      if (st.solved) statusHtml = '<span class="status-dot status-ok"></span>已通过';
      else if (st.attempts > 0) statusHtml = '<span class="status-dot status-bad"></span>未通过';
      else statusHtml = '<span class="status-dot status-none"></span>未做';

      return '<tr>' +
        '<td class="cell-id">' + p.id + '</td>' +
        '<td class="cell-title"><a href="problem.html?id=' + p.id + '">' + esc(p.title) + '</a></td>' +
        '<td><span class="badge badge-kp">' + esc(COJ.kpName(p.kp)) + '</span></td>' +
        '<td><span class="badge badge-d' + p.difficulty + '">' + COJ.diffLabel(p.difficulty) + '</span></td>' +
        '<td class="muted small">' + st.attempts + ' 次</td>' +
        '<td class="small">' + statusHtml + '</td>' +
        '<td class="cell-right"><a class="btn btn-sm btn-outline" href="problem.html?id=' + p.id + '">' +
        (st.attempts > 0 ? '重做' : '做题') + '</a></td>' +
        '</tr>';
    }).join('');
  }

  initFilters();
  render();
})();
