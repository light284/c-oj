/* ============================================================
 *  C-OJ 公共部分：导航、页脚、小工具
 * ============================================================ */

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function qs(name) {
  var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search);
  return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
}

function fmtTime(ts) {
  var d = new Date(ts);
  function p(n) {
    return n < 10 ? '0' + n : '' + n;
  }
  return (
    d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
  );
}

var NAV_ITEMS = [
  { href: 'index.html', key: 'home', text: '首页' },
  { href: 'problems.html', key: 'problems', text: '题库' },
  { href: 'knowledge.html', key: 'knowledge', text: '知识点' },
  { href: 'records.html', key: 'records', text: '我的记录' },
  { href: 'about.html', key: 'about', text: '关于' }
];

function renderChrome(active) {
  var host = document.getElementById('site-header');
  if (host) {
    var links = NAV_ITEMS.map(function (it) {
      var cls = it.key === active ? 'nav-link active' : 'nav-link';
      return '<a class="' + cls + '" href="' + it.href + '">' + esc(it.text) + '</a>';
    }).join('');

    host.innerHTML =
      '<header class="site-header">' +
      '  <div class="header-inner">' +
      '    <a class="brand" href="index.html">' +
      '      <span class="brand-mark">C</span>' +
      '      <span class="brand-text"><b>C-OJ</b><small>C 语言智能刷题平台</small></span>' +
      '    </a>' +
      '    <nav class="nav">' + links + '</nav>' +
      '    <div class="header-user" id="header-user"></div>' +
      '  </div>' +
      '</header>';
  }

  var foot = document.getElementById('site-footer');
  if (foot) {
    foot.innerHTML =
      '<footer class="site-footer">' +
      '  <p>C-OJ · C 语言智能刷题平台 · 第一版演示</p>' +
      '  <p class="muted">纯前端实现，无需联网即可运行 · 数据保存在本浏览器</p>' +
      '</footer>';
  }

  renderUser();
}

function renderUser() {
  var box = document.getElementById('header-user');
  if (!box) return;
  var name = COJ.getUser();
  box.innerHTML =
    '<span class="user-chip" title="点击修改昵称">' +
    '<span class="user-dot"></span>' +
    esc(name) +
    '</span>';
  box.querySelector('.user-chip').onclick = function () {
    var v = window.prompt('输入你的昵称（只保存在本机浏览器）', name);
    if (v === null) return;
    COJ.setUser(v);
    renderUser();
  };
}
