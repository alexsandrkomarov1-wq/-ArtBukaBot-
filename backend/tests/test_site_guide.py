from pathlib import Path

def test_technical_site_guide_is_removed_from_family_layout():
    root = Path(__file__).resolve().parents[2]
    layout = (root / '_layouts' / 'default.html').read_text(encoding='utf-8')
    assert 'id="site-guide"' not in layout
    assert 'data-guide-toggle' not in layout and 'data-guide-panel' not in layout
    assert 'site-guide.js' not in layout
    assert 'mini-product-polish.css' in layout
    assert 'data-family-helper' in layout
