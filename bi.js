/* Two languages, one label: every "Arabic ¦ English" the atlas writes becomes two lines,
   the Arabic first, the English under it in smaller, lighter type (bi.css).
   The separator is U+00A6, which no bone name and no interface string contains. */
(function () {
  var SEP = '\u00a6';

  function split(node) {
    var t = node.nodeValue;
    if (!t || t.indexOf(SEP) < 0 || !node.parentNode) return;
    var i = t.indexOf(SEP);
    var ar = t.slice(0, i).replace(/\s+$/, '');
    var en = t.slice(i + 1).replace(/^\s+/, '');
    if (!ar || !en) return;
    var frag = document.createDocumentFragment();
    var a = document.createElement('span');
    a.className = 'bi-ar';
    a.textContent = ar;
    var b = document.createElement('span');
    b.className = 'bi-en';
    b.textContent = en;
    frag.appendChild(a);
    frag.appendChild(b);
    node.parentNode.replaceChild(frag, node);
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { split(root); return; }
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), found = [], n;
    while ((n = w.nextNode())) if (n.nodeValue && n.nodeValue.indexOf(SEP) >= 0) found.push(n);
    for (var i = 0; i < found.length; i++) split(found[i]);
  }

  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') { split(m.target); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
