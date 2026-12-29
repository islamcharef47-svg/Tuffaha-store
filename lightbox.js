(function () {
  var css = document.createElement('style');
  css.textContent =
    '#zoom{border:0;padding:14px;border-radius:20px;background:#fff;width:min(92vw,520px)}' +
    '#zoom::backdrop{background:rgba(0,0,0,.65);backdrop-filter:blur(6px)}' +
    '#zoom[open]{animation:zoomIn .25s ease}' +
    '@keyframes zoomIn{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}' +
    '#zoom img{display:block;width:100%;max-height:70vh;object-fit:contain;border-radius:12px}' +
    '#zoom p{margin:12px 0 0;text-align:center;font-weight:bold;color:#222}' +
    '#zoom button{position:absolute;top:22px;left:22px;width:38px;height:38px;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:22px}';
  document.head.appendChild(css);

  var box = document.createElement('dialog');
  box.id = 'zoom';
  box.innerHTML = '<button aria-label="إغلاق">×</button><img alt=""><p></p>';
  document.body.appendChild(box);

  document.addEventListener('click', function (e) {
    var img = e.target.closest('img');
    if (!img || box.contains(img) || img.closest('header, nav, footer') || img.width < 80) return;
    e.preventDefault();
    box.querySelector('img').src = img.currentSrc || img.src;
    box.querySelector('p').textContent = img.alt || '';
    box.showModal();
  }, true);

  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.tagName === 'BUTTON') box.close();
  });
})();
