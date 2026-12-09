from pathlib import Path
root = Path(__file__).resolve().parents[1]
layout = (root / '_layouts/default.html').read_text(encoding='utf-8')
worker = (root / 'cloudflare/worker/src/index.js').read_text(encoding='utf-8')
wrangler = (root / 'cloudflare/worker/wrangler.toml').read_text(encoding='utf-8')
for token in ('komarova-core-autonomous.js', 'site-guide.js', 'roaming-assistant.js', 'fathers-readiness.js', 'network-status-popover.js', 'data-kc-robo', 'id="site-guide"', 'data-kc-admin', 'Управление ИИ'):
    assert token not in layout, f'Unwanted technical or AI UI remains: {token}'
assert '/api/ai/chat' not in worker and 'env.AI.run' not in worker, 'Paid AI endpoint must be disabled'
assert 'binding = "AI"' not in wrangler, 'Paid AI binding must be disabled'
assert 'data-family-helper' in layout, 'Local family helper should remain available'
assert 'books-home.html' in layout, 'Books and stories should remain available'
print('Mini product cleanup passed: no paid AI or technical overlays in the family UI.')
