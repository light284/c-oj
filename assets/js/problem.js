/* 题目详情页：作答 + 判分 + 结果反馈 */
(function () {
  'use strict';

  renderChrome('problems');

  var TYPE_LABEL = { single: '单选题', multiple: '多选题', blank: '填空题' };

  var pid = qs('id') || PROBLEMS[0].id;
  var p = COJ.problemById(pid);
  var judged = false;
  var picked = [];
  var inputs = [];

  // ---------- C 代码高亮（安全：先切 token 再转义） ----------
  var KEYWORDS = /^(int|char|short|long|float|double|void|signed|unsigned|const|static|extern|register|volatile|if|else|for|while|do|switch|case|default|break|continue|return|goto|struct|union|enum|typedef|sizeof|FILE|NULL|EOF|include|define|main|printf|scanf|fopen|fclose|fgetc|putchar|strlen|strcpy|strcat|malloc|free)$/;

  function highlightC(code) {
    var out = '';
    var i = 0;
    var n = code.length;

    while (i < n) {
      var c = code[i];

      // 行注释
      if (c === '/' && code[i + 1] === '/') {
        var j = code.indexOf('\n', i);
        if (j < 0) j = n;
        out += '<span class="c-cmt">' + esc(code.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      // 字符串 / 字符
      if (c === '"' || c === "'") {
        var q = c;
        var k = i + 1;
        while (k < n) {
          if (code[k] === '\\') {
            k += 2;
            continue;
          }
          if (code[k] === q) {
            k++;
            break;
          }
          k++;
        }
        out += '<span class="c-str">' + esc(code.slice(i, k)) + '</span>';
        i = k;
        continue;
      }
      // 预处理指令整行
      if (c === '#') {
        var e = code.indexOf('\n', i);
        if (e < 0) e = n;
        out += '<span class="c-kw">' + esc(code.slice(i, e)) + '</span>';
        i = e;
        continue;
      }
      // 标识符
      if (/[A-Za-z_]/.test(c)) {
        var m = i;
        while (m < n && /[A-Za-z0-9_]/.test(code[m])) m++;
        var word = code.slice(i, m);
        out += KEYWORDS.test(word) ? '<span class="c-kw">' + esc(word) + '</span>' : esc(word);
        i = m;
        continue;
      }
      // 数字
      if (/[0-9]/.test(c)) {
        var d = i;
        while (d < n && /[0-9a-fA-FxX.]/.test(code[d])) d++;
        out += '<span class="c-num">' + esc(code.slice(i, d)) + '</span>';
        i = d;
        continue;
      }
      out += esc(c);
      i++;
    }
    return out;
  }

  // ---------- 404 ----------
  function notFound() {
    document.getElementById('page-root').innerHTML =
      '<div class="card" style="padding:56px 20px;text-align:center">' +
      '<div class="empty-icon">◌</div>' +
      '<h2 style="margin:8px 0 6px">题目不存在</h2>' +
      '<p class="muted" style="margin-bottom:18px">题号 ' + esc(pid) + ' 不在题库中</p>' +
      '<a class="btn btn-primary" href="problems.html">返回题库</a>' +
      '</div>';
  }

  // ---------- 渲染题目 ----------
  function renderHead() {
    document.getElementById('p-id').textContent = '题目 ' + p.id;
    document.getElementById('p-title').textContent = p.title;
    document.title = p.id + ' ' + p.title + ' · C-OJ';

    document.getElementById('p-meta').innerHTML =
      '<span class="badge badge-kp">' + esc(COJ.kpName(p.kp)) + '</span>' +
      '<span class="badge badge-d' + p.difficulty + '">' + COJ.diffLabel(p.difficulty) + '</span>' +
      '<span class="badge badge-plain">' + TYPE_LABEL[p.type] + '</span>';

    document.getElementById('p-stem').textContent = p.stem;

    var codeHost = document.getElementById('p-code');
    codeHost.innerHTML = p.code ? '<div class="code-block">' + highlightC(p.code) + '</div>' : '';
  }

  function renderAnswerArea() {
    var host = document.getElementById('answer-area');
    inputs = [];

    if (p.type === 'blank') {
      var n = p.answer.length;
      var rows = [];
      for (var i = 0; i < n; i++) {
        rows.push(
          '<div class="blank-row">' +
          '<span class="blank-label">' + (n > 1 ? '第 ' + (i + 1) + ' 空' : '答案') + '</span>' +
          '<input class="blank-input" data-idx="' + i + '" placeholder="输入你的答案" autocomplete="off" spellcheck="false">' +
          '</div>'
        );
      }
      host.innerHTML =
        '<div class="blank-list">' + rows.join('') + '</div>' +
        '<div class="blank-hint">按程序实际输出原样填写，不要多余空格；多个数字之间用一个空格分隔。</div>';
      inputs = Array.prototype.slice.call(host.querySelectorAll('.blank-input'));
      inputs.forEach(function (el) {
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') submit();
        });
      });
      return;
    }

    var opts = p.options
      .map(function (o) {
        return (
          '<button class="option" type="button" data-key="' + esc(o.key) + '">' +
          '<span class="option-key">' + esc(o.key) + '</span>' +
          '<span class="option-text">' + esc(o.text) + '</span>' +
          '</button>'
        );
      })
      .join('');

    host.innerHTML =
      '<div class="option-list">' + opts + '</div>' +
      (p.type === 'multiple' ? '<div class="blank-hint">多选题：全部选对才算通过，少选或错选都算错。</div>' : '');
  }

  function syncOptions() {
    document.querySelectorAll('#answer-area .option').forEach(function (btn) {
      btn.classList.toggle('selected', picked.indexOf(btn.dataset.key) >= 0);
    });
  }

  // ---------- 判分 ----------
  function userAnswer() {
    if (p.type === 'blank') {
      return inputs.map(function (el) {
        return el.value;
      });
    }
    return picked.slice();
  }

  function answerText(ans) {
    if (p.type === 'blank') {
      return ans
        .map(function (a, i) {
          var v = String(a).trim();
          return (p.answer.length > 1 ? '第' + (i + 1) + '空=' : '') + (v === '' ? '(空)' : v);
        })
        .join('  |  ');
    }
    var list = Array.isArray(ans) ? ans : [ans];
    return list
      .map(function (k) {
        var opt = p.options.filter(function (o) {
          return o.key === k;
        })[0];
        return k + '. ' + (opt ? opt.text : '');
      })
      .join('    ');
  }

  function correctText() {
    return answerText(p.answer);
  }

  function renderResult(res) {
    var host = document.getElementById('result-host');
    host.innerHTML =
      '<div class="result-panel ' + (res.passed ? 'ok' : 'bad') + '">' +
      '<div class="result-head">' +
      '<span class="result-icon">' + (res.passed ? '✓' : '✕') + '</span>' +
      '<span>' + (res.passed ? '答案正确，通过！' : '答案错误') + '</span>' +
      '<span class="result-sub">' + res.status + '</span>' +
      '</div>' +
      '<div class="result-body">' +
      '<div class="result-row"><span class="result-key">正确答案</span><span class="result-val ok-text">' +
      esc(correctText()) + '</span></div>' +
      '<div class="result-row"><span class="result-key">你的答案</span><span class="result-val ' +
      (res.passed ? 'ok-text' : 'bad-text') + '">' + esc(answerText(userAnswer())) + '</span></div>' +
      '<div class="result-row"><span class="result-key">涉及知识点</span><span class="result-val">' +
      '<a href="knowledge.html" style="text-decoration:none"><span class="badge badge-kp">' + esc(COJ.kpName(p.kp)) + '</span></a></span></div>' +
      '<div class="explain-box"><h4>解析</h4><p>' + esc(p.explanation) + '</p></div>' +
      (p.pitfall ? '<div class="pitfall-box"><b>常见误区：</b>' + esc(p.pitfall) + '</div>' : '') +
      '</div></div>';

    // 选项上标注对错
    if (p.type !== 'blank') {
      document.querySelectorAll('#answer-area .option').forEach(function (btn) {
        var key = btn.dataset.key;
        var isAnswer = p.answer.indexOf(key) >= 0;
        var isPicked = picked.indexOf(key) >= 0;
        btn.classList.remove('selected');
        btn.classList.add('locked');
        if (isAnswer) btn.classList.add('right');
        else if (isPicked) btn.classList.add('wrong');
        else btn.classList.add('option-dimmed');
      });
    } else {
      inputs.forEach(function (el, i) {
        var ok = COJ.normalize(el.value) === COJ.normalize(p.answer[i]);
        el.classList.add(ok ? 'correct' : 'incorrect');
        el.readOnly = true;
      });
    }
  }

  function submit() {
    if (judged) return;
    var ans = userAnswer();

    if (p.type === 'blank') {
      var empty = inputs.every(function (el) {
        return COJ.normalize(el.value) === '';
      });
      if (empty) {
        window.alert('请先填写答案');
        return;
      }
    } else if (picked.length === 0) {
      window.alert(p.type === 'single' ? '请选择一个选项' : '请至少选择一个选项');
      return;
    }

    var res = COJ.judge(p, ans);
    judged = true;

    COJ.addSub({
      pid: p.id,
      ok: res.passed,
      at: Date.now(),
      type: p.type
    });

    renderResult(res);
    renderSide();
    document.getElementById('btn-submit').disabled = true;
    document.getElementById('btn-submit').textContent = '已提交';

    var el = document.getElementById('result-host');
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function reset() {
    judged = false;
    picked = [];
    document.getElementById('result-host').innerHTML = '';
    var btn = document.getElementById('btn-submit');
    btn.disabled = false;
    btn.textContent = '提交答案';
    renderAnswerArea();
  }

  // ---------- 侧栏 ----------
  function renderSide() {
    var st = COJ.statsFor(p.id);
    document.getElementById('side-status').innerHTML =
      '<div class="mini-stat" style="border-top:none;padding-top:0;margin-top:0">' +
      '<div><b>' + st.attempts + '</b>提交次数</div>' +
      '<div><b>' + st.passed + '</b>答对次数</div>' +
      '<div><b>' + (st.solved ? '已通过' : st.attempts ? '未通过' : '未做') + '</b>当前状态</div>' +
      '</div>' +
      (st.last
        ? '<div class="small muted" style="margin-top:6px">上次提交：' + fmtTime(st.last.at) + ' · ' + (st.last.ok ? '正确' : '错误') + '</div>'
        : '<div class="small muted" style="margin-top:6px">还没有提交过这道题</div>');

    var idx = -1;
    for (var i = 0; i < PROBLEMS.length; i++) {
      if (PROBLEMS[i].id === p.id) {
        idx = i;
        break;
      }
    }
    var prev = idx > 0 ? PROBLEMS[idx - 1] : null;
    var next = idx >= 0 && idx < PROBLEMS.length - 1 ? PROBLEMS[idx + 1] : null;

    document.getElementById('side-nav').innerHTML =
      '<div class="answer-actions" style="margin-top:0">' +
      (prev
        ? '<a class="btn btn-sm btn-outline" href="problem.html?id=' + prev.id + '">← 上一题</a>'
        : '<span class="btn btn-sm btn-outline" style="opacity:.4;pointer-events:none">← 上一题</span>') +
      (next
        ? '<a class="btn btn-sm btn-outline" href="problem.html?id=' + next.id + '">下一题 →</a>'
        : '<span class="btn btn-sm btn-outline" style="opacity:.4;pointer-events:none">下一题 →</span>') +
      '</div>' +
      '<a class="btn btn-sm btn-outline" href="problems.html" style="width:100%;margin-top:10px">返回题库列表</a>';

    var kp = COJ.kpById(p.kp);
    var related = PROBLEMS.filter(function (x) {
      return x.kp === p.kp && x.id !== p.id;
    }).slice(0, 3);

    document.getElementById('side-kp').innerHTML =
      '<div class="small muted" style="margin-bottom:6px">本题知识点</div>' +
      '<a href="knowledge.html" style="text-decoration:none"><span class="badge badge-kp">' + esc(kp.name) + '</span></a>' +
      '<p class="small muted" style="margin-top:8px;line-height:1.7">' + esc(kp.desc) + '</p>' +
      (related.length
        ? '<div class="small muted" style="margin:14px 0 6px">同知识点练习</div>' +
          related
            .map(function (r) {
              return '<a class="small" href="problem.html?id=' + r.id + '" style="display:block;padding:3px 0">· ' + r.id + ' ' + esc(r.title) + '</a>';
            })
            .join('')
        : '');
  }

  // ---------- 启动 ----------
  if (!p) {
    notFound();
    return;
  }

  renderHead();
  renderAnswerArea();
  renderSide();

  // 选项点击（只绑定一次，避免重做时重复绑定导致多选被连点两次）
  document.getElementById('answer-area').addEventListener('click', function (e) {
    if (judged || p.type === 'blank') return;
    var btn = e.target.closest('.option');
    if (!btn) return;
    var key = btn.dataset.key;
    if (p.type === 'single') {
      picked = [key];
    } else {
      var idx = picked.indexOf(key);
      if (idx >= 0) picked.splice(idx, 1);
      else picked.push(key);
    }
    syncOptions();
  });

  document.getElementById('btn-submit').addEventListener('click', submit);
  document.getElementById('btn-reset').addEventListener('click', reset);
})();
