// 0.0 and 0.1 share an editor. 1.0 has its own entry and draft format.
const currentDemo = document.documentElement.dataset.version === '1.0';
if (!currentDemo && new URLSearchParams(location.search).get('version') === '0.0') {
  document.documentElement.classList.add('classic');
}

function activeDemoVersion() {
  return currentDemo ? '1.0' : classicLayout() ? '0.0' : '0.1';
}

function switchDemoVersion(version, mobile) {
  if (mobile) closeSettingsModal();
  if (version === activeDemoVersion()) return;
  const url = new URL(location.href);
  if (currentDemo || version === '1.0') {
    const target = new URL(currentDemo ? './' : '1.0.html', url);
    target.search = url.search;
    target.searchParams.delete('version');
    if (version === '0.0') target.searchParams.set('version', version);
    location.assign(target);
    return;
  }
  if (version === '0.0') url.searchParams.set('version', version);
  else url.searchParams.delete('version');
  history.replaceState(history.state, '', url);
  compareLayout(version === '0.0');
  if (!mobile) document.querySelector('#demo-note [aria-pressed=true]')?.focus({preventScroll:true});
}

function showComparison(note) {
  const mobile = note.classList.contains('compare-mobile');
  const versions = [['0.0', '旧版'], ['0.1', '新版'], ['1.0', '更新中']];
  const active = activeDemoVersion();
  note.innerHTML = '<span>切换版本</span><div role="group" aria-label="切换版本">' +
    versions.map(([id, label]) =>
      `<button type="button" data-version="${id}" title="${id}（${label}）" aria-pressed="${id === active}">${id}</button>`
    ).join('') + '</div>';
  note.onclick = event => {
    const button = event.target.closest('button[data-version]');
    if (button) switchDemoVersion(button.dataset.version, mobile);
  };
}
