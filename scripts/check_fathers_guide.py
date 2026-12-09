from pathlib import Path
import sys
root = Path(__file__).resolve().parents[1]
site = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('_site')
required = ['Папино письмо', 'Ира, я собрал здесь наши фотографии', 'С чего начать', 'Твои воспоминания', 'На телефоне', 'С любовью, папа.']
for path in [site / 'index.html', site / 'media' / 'index.html']:
    assert path.is_file(), f'Generated page is missing: {path}'
    html = path.read_text(encoding='utf-8')
    for phrase in required:
        assert phrase in html, f'{path}: missing letter content: {phrase}'
    for removed in ('data-fathers-readiness', 'Паспорт готовности портала', 'kc-readiness', 'fathers-readiness.js', 'Материковый Китай', 'Baidu Netdisk'):
        assert removed not in html, f'{path}: technical panel remains: {removed}'
layout = (root / '_layouts' / 'default.html').read_text(encoding='utf-8')
footer_start = layout.find('<footer class="site-footer">')
guide = layout.find('{% include fathers-guide.html %}', footer_start)
footer_end = layout.find('</footer>', guide)
assert 0 <= footer_start < guide < footer_end, 'Father letter must remain inside the site footer'
assert 'data-kc-admin' not in layout and 'Для администратора' not in layout, 'Admin tools must not appear on the family-facing site'
assert 'mini-product-polish.css' in layout, 'Responsive product styles are not loaded'
print('Family letter contract passed: personal guidance only, no technical readiness panel.')
