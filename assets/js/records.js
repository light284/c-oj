/* 我的记录页：统计、薄弱知识点、错题本、提交历史 */
(function () {
  'use strict';

  renderChrome('records');

  function render() {
    var ov = COJ.overview();
    var subs = COJ.getSubs();

    document.getElementById('ov-summary').textContent =
      '共 ' + ov.attempts + ' 次提交 · 覆盖 ' + ov.attemptedCount + ' 道题';

    document.getElementById('ov-stats').innerHTML =
      '<div class="stat-card"><div class="stat-num">' + ov.attemptedCount + '<small>/ ' + ov.total + '</small></div><div class="stat-label">做过的题目</div></div>' +
      '<div class="stat-card"><div class="stat-num">' + ov.solvedCount + '</div><div class="stat-label">已通过</div></div>' +
      '<div class="stat-card"><div class="stat-num">' + ov.accuracy + '<small>%</small></div><div class="stat-label">提交正确率</div></div>' +
      '<div class="stat-card"><div class="stat-num">' + ov.progress + '<small>%</small></div><div class="stat-label">题库完成度</div></div>';

    // ---------- 薄弱知识点 ----------
    var weak = COJ.weakPoints(6);
    var weakHost = document.getElementById('weak-host');
    if (weak.length === 0) {
      weakHost.innerHTML =
        '<div class="empty" style="padding:30px 10px">' +
        '<div class="empty-icon">◎</div>' +
        '<p>' + (ov.attempts === 0 ? '还没有做题记录，先去题库做几道题' : '目前没有错题，暂时看不出薄弱环节') + '</p>' +
        '</div>';
    } else {
      weakHost.innerHTML = weak.map(function (k) {
        var cls = k.rate >= 60 ? 'warn' : 'bad';
        return '<div style="padding:11px 0">' +
          '<div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">' +
          '<b style="font-size:14px;min-width:110px">' + esc(k.name) + '</b>' +
          '<span class="small muted">错 ' + k.wrong + ' 次 / 共 ' + k.total + ' 次</span>' +
          '<span class="badge badge-bad" style="margin-left:auto">错误率 ' + k.rate + '%</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px">' +
          '<div class="bar"><div class="bar-fill ' + cls + '" style="width:' + k.rate + '%"></div></div>' +
          '<a class="btn btn-sm btn-outline" href="problems.html?kp=' + k.id + '">去补 →</a>' +
          '</div>' +
          '</div>';
      }).join('');
    }

    // ---------- 错题本 ----------
    var wrong = COJ.wrongProblems();
    document.getElementById('wrong-summary').textContent = wrong.length ? '共 ' + wrong.length + ' 题待攻克' : '';
    var wrongRows = document.getElementById('wrong-rows');
    var wrongEmpty = document.getElementById('wrong-empty');

    if (wrong.length === 0) {
      wrongRows.innerHTML = '';
      wrongEmpty.style.display = '';
    } else {
      wrongEmpty.style.display = 'none';
      wrongRows.innerHTML = wrong.map(function (p) {
        return '<tr>' +
          '<td class="cell-id">' + p.id + '</td>' +
          '<td class="cell-title"><a href="problem.html?id=' + p.id + '">' + esc(p.title) + '</a></td>' +
          '<td><span class="badge badge-kp">' + esc(COJ.kpName(p.kp)) + '</span></td>' +
          '<td><span class="badge badge-d' + p.difficulty + '">' + COJ.diffLabel(p.difficulty) + '</span></td>' +
          '<td class="cell-right"><a class="btn btn-sm btn-primary" href="problem.html?id=' + p.id + '">重做</a></td>' +
          '</tr>';
      }).join('');
    }

    // ---------- 提交记录 ----------
    var subRows = document.getElementById('sub-rows');
    var subEmpty = document.getElementById('sub-empty');
    var recent = subs.slice().reverse().slice(0, 20);

    if (recent.length === 0) {
      subRows.innerHTML = '';
      subEmpty.style.display = '';
    } else {
      subEmpty.style.display = 'none';
      subRows.innerHTML = recent.map(function (s) {
        var p = COJ.problemById(s.pid);
        return '<tr>' +
          '<td class="small muted">' + fmtTime(s.at) + '</td>' +
          '<td class="cell-id">' + esc(s.pid) + '</td>' +
          '<td>' + (p ? '<a href="problem.html?id=' + p.id + '">' + esc(p.title) + '</a>' : '（题目已删除）') + '</td>' +
          '<td>' + (s.ok
            ? '<span class="badge badge-ok">通过 AC</span>'
            : '<span class="badge badge-bad">错误 WA</span>') + '</td>' +
          '</tr>';
      }).join('');
    }
  }

  document.getElementById('btn-clear').addEventListener('click', function () {
    if (!window.confirm('确定要清空本机所有做题记录吗？此操作不可恢复。')) return;
    COJ.clearAll();
    location.reload();
  });

  render();
})();
