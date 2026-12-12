/* ============================================================
 *  C-OJ 数据层：判题 + 本地记录（localStorage）
 *  纯前端，不需要后端。换浏览器/清缓存会丢记录，这是演示版的取舍。
 * ============================================================ */

var COJ = (function () {
  'use strict';

  var KEY_USER = 'coj.user';
  var KEY_SUBS = 'coj.subs';

  /* ---------- 存储层 ----------
   * 优先用 localStorage；如果浏览器禁用了（例如某些情况下用 file:// 直接打开页面），
   * 自动退化为内存存储，保证当前页面里的做题记录依然正常，不会报错白屏。
   */
  var memStore = {};

  function lsGet(key) {
    try {
      var v = window.localStorage.getItem(key);
      if (v !== null && v !== undefined) return v;
    } catch (e) {
      /* localStorage 不可用，走内存 */
    }
    return Object.prototype.hasOwnProperty.call(memStore, key) ? memStore[key] : null;
  }

  function lsSet(key, val) {
    memStore[key] = String(val);
    try {
      window.localStorage.setItem(key, String(val));
    } catch (e) {
      /* 只写内存即可 */
    }
  }

  function lsDel(key) {
    delete memStore[key];
    try {
      window.localStorage.removeItem(key);
    } catch (e) {}
  }

  // ---------- 用户 ----------
  function getUser() {
    return lsGet(KEY_USER) || '同学';
  }

  function setUser(name) {
    lsSet(KEY_USER, String(name || '').trim() || '同学');
  }

  // ---------- 提交记录 ----------
  function getSubs() {
    try {
      var raw = lsGet(KEY_SUBS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveSubs(arr) {
    lsSet(KEY_SUBS, JSON.stringify(arr.slice(-500)));
  }

  function addSub(rec) {
    var arr = getSubs();
    arr.push(rec);
    saveSubs(arr);
  }

  function clearAll() {
    lsDel(KEY_SUBS);
    lsDel(KEY_USER);
  }

  // ---------- 题目查询 ----------
  function kpById(id) {
    for (var i = 0; i < KP_LIST.length; i++) {
      if (KP_LIST[i].id === id) return KP_LIST[i];
    }
    return { id: id, name: '未分类', desc: '' };
  }

  function kpName(id) {
    return kpById(id).name;
  }

  function problemById(id) {
    for (var i = 0; i < PROBLEMS.length; i++) {
      if (PROBLEMS[i].id === String(id)) return PROBLEMS[i];
    }
    return null;
  }

  function diffLabel(d) {
    return d === 1 ? '入门' : d === 2 ? '进阶' : '挑战';
  }

  // ---------- 判题 ----------
  // 归一化：去首尾空白，把连续空白压成一个空格
  function normalize(s) {
    return String(s == null ? '' : s)
      .replace(/\u3000/g, ' ')   // 全角空格
      .replace(/\r\n/g, '\n')
      .trim()
      .replace(/[ \t\u00a0]+/g, ' ');
  }

  // 用于「读程序写输出」这类题：忽略行尾空白和空行差异
  function normalizeOutput(s) {
    return normalize(s)
      .split('\n')
      .map(function (line) {
        return line.replace(/\s+$/, '');
      })
      .join('\n')
      .replace(/\n+$/, '');
  }

  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var x = a.slice().sort();
    var y = b.slice().sort();
    for (var i = 0; i < x.length; i++) {
      if (x[i] !== y[i]) return false;
    }
    return true;
  }

  /**
   * 判题
   * @param {object} p 题目对象
   * @param {string[]|string} userAnswer 单选/多选传 key 数组；填空传字符串数组
   * @returns {{passed:boolean, status:string, reason:string}}
   */
  function judge(p, userAnswer) {
    if (!p) return { passed: false, status: 'ERR', reason: '题目不存在' };

    if (p.type === 'blank') {
      var given = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
      var blanks = p.answer.length;
      if (given.length !== blanks) {
        return { passed: false, status: 'WA', reason: '空的个数不对' };
      }
      var okAll = true;
      var firstBad = -1;
      for (var i = 0; i < blanks; i++) {
        var g = normalizeOutput(given[i]);
        var want = normalizeOutput(p.answer[i]);
        if (g !== want) {
          okAll = false;
          if (firstBad < 0) firstBad = i;
        }
      }
      if (okAll) return { passed: true, status: 'AC', reason: '' };
      return {
        passed: false,
        status: 'WA',
        reason: blanks > 1 ? '第 ' + (firstBad + 1) + ' 空不对' : '答案不对'
      };
    }

    // 单选 / 多选
    var picked = Array.isArray(userAnswer) ? userAnswer : [];
    if (picked.length === 0) {
      return { passed: false, status: 'WA', reason: '没有选择任何选项' };
    }
    if (p.type === 'single') {
      if (picked.length > 1) return { passed: false, status: 'WA', reason: '单选题只能选一个' };
      return picked[0] === p.answer[0]
        ? { passed: true, status: 'AC', reason: '' }
        : { passed: false, status: 'WA', reason: '选项不对' };
    }
    // multiple：必须完全一致
    return sameSet(picked, p.answer)
      ? { passed: true, status: 'AC', reason: '' }
      : { passed: false, status: 'WA', reason: '多选的选项没有完全选对' };
  }

  // ---------- 统计 ----------
  function statsFor(pid) {
    var subs = getSubs();
    var attempts = 0;
    var passed = 0;
    var last = null;
    for (var i = 0; i < subs.length; i++) {
      if (subs[i].pid !== pid) continue;
      attempts++;
      if (subs[i].ok) passed++;
      last = subs[i];
    }
    return { attempts: attempts, passed: passed, solved: passed > 0, last: last };
  }

  function overview() {
    var subs = getSubs();
    var attempts = subs.length;
    var passedSubs = 0;
    var solvedIds = {};
    var solvedCount = 0;
    for (var i = 0; i < subs.length; i++) {
      if (subs[i].ok) {
        passedSubs++;
        if (!solvedIds[subs[i].pid]) {
          solvedIds[subs[i].pid] = true;
          solvedCount++;
        }
      }
    }
    var attemptedIds = {};
    var attemptedCount = 0;
    for (var j = 0; j < subs.length; j++) {
      if (!attemptedIds[subs[j].pid]) {
        attemptedIds[subs[j].pid] = true;
        attemptedCount++;
      }
    }
    return {
      attempts: attempts,
      passedSubs: passedSubs,
      solvedCount: solvedCount,
      attemptedCount: attemptedCount,
      total: PROBLEMS.length,
      accuracy: attempts ? Math.round((passedSubs / attempts) * 100) : 0,
      progress: PROBLEMS.length ? Math.round((solvedCount / PROBLEMS.length) * 100) : 0
    };
  }

  // 按知识点统计：做过的题里有多少真正做对了
  function kpStats() {
    var subs = getSubs();
    var solvedByKp = {};
    // 每题是否曾经答对
    var everOk = {};
    for (var i = 0; i < subs.length; i++) {
      if (subs[i].ok) everOk[subs[i].pid] = true;
    }

    var out = [];
    for (var k = 0; k < KP_LIST.length; k++) {
      var kp = KP_LIST[k];
      var total = 0;
      var attempted = 0;
      var solved = 0;
      for (var m = 0; m < PROBLEMS.length; m++) {
        if (PROBLEMS[m].kp !== kp.id) continue;
        total++;
        var st = statsFor(PROBLEMS[m].id);
        if (st.attempts > 0) attempted++;
        if (everOk[PROBLEMS[m].id]) solved++;
      }
      out.push({
        id: kp.id,
        name: kp.name,
        desc: kp.desc,
        total: total,
        attempted: attempted,
        solved: solved,
        mastery: total ? Math.round((solved / total) * 100) : 0
      });
    }
    return out;
  }

  // 薄弱知识点：做过的题里正确率最低的，只保留确实出现过错题的
  function weakPoints(limit) {
    var subs = getSubs();
    var wrongByKp = {};
    var rightByKp = {};
    for (var i = 0; i < subs.length; i++) {
      var p = problemById(subs[i].pid);
      if (!p) continue;
      if (subs[i].ok) {
        rightByKp[p.kp] = (rightByKp[p.kp] || 0) + 1;
      } else {
        wrongByKp[p.kp] = (wrongByKp[p.kp] || 0) + 1;
      }
    }
    var list = [];
    for (var kp in wrongByKp) {
      var w = wrongByKp[kp] || 0;
      var r = rightByKp[kp] || 0;
      list.push({
        id: kp,
        name: kpName(kp),
        wrong: w,
        right: r,
        total: w + r,
        rate: w + r ? Math.round((w / (w + r)) * 100) : 0
      });
    }
    list.sort(function (a, b) {
      if (b.wrong !== a.wrong) return b.wrong - a.wrong;
      return b.rate - a.rate;
    });
    return limit ? list.slice(0, limit) : list;
  }

  function wrongProblems() {
    var subs = getSubs();
    var everOk = {};
    var wrongIds = {};
    for (var i = 0; i < subs.length; i++) {
      if (subs[i].ok) everOk[subs[i].pid] = true;
      else wrongIds[subs[i].pid] = true;
    }
    var out = [];
    for (var pid in wrongIds) {
      if (everOk[pid]) continue; // 后来做对了就不算错题
      var p = problemById(pid);
      if (p) out.push(p);
    }
    return out;
  }

  return {
    getUser: getUser,
    setUser: setUser,
    getSubs: getSubs,
    addSub: addSub,
    clearAll: clearAll,
    problemById: problemById,
    kpById: kpById,
    kpName: kpName,
    diffLabel: diffLabel,
    normalize: normalize,
    judge: judge,
    statsFor: statsFor,
    overview: overview,
    kpStats: kpStats,
    weakPoints: weakPoints,
    wrongProblems: wrongProblems
  };
})();
