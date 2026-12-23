from pathlib import Path
root = Path(__file__).resolve().parents[1]
layout = (root / '_layouts/default.html').read_text(encoding='utf-8')
worker = (root / 'cloudflare/worker/src/index.js').read_text(encoding='utf-8')
wrangler = (root / 'cloudflare/worker/wrangler.toml').read_text(encoding='utf-8')
for token in ('komarova-core-autonomous.js', 'site-guide.js', 'roaming-assistant.js', 'fathers-readiness.js', 'network-status-popover.js', 'data-kc-robo', 'id="site-guide"', 'data-kc-admin', 'Управление ИИ'):
    assert token not in layout, f'Unwanted technical or AI UI remains: {token}'
ai_mode = (root / 'assets/js/ira-ai-mode.js').read_text(encoding='utf-8')
assert '/api/ai/chat' in worker and 'aiOwnerAllowed(identity, env)' in worker, 'Internet AI must be owner-authorized by Worker'
assert 'env.AI.run' in worker and 'AI_API_KEY' in worker and 'Deliberately do not accept or forward browser conversation history' in worker, 'Worker must use server-side provider adapters and exclude chat history'
assert 'if(!$("ira-ai-cloud-consent")?.checked)' in ai_mode and 'body:JSON.stringify({prompt})' in ai_mode, 'Cloud AI must require explicit consent and send only one prompt'
assert '[ai]' in wrangler and 'binding = "AI"' in wrangler and '@cf/zai-org/glm-4.7-flash' in wrangler, 'Workers AI must use the free-quota default model'
assert 'data-family-helper' in layout, 'Local family helper should remain available'
assert 'books-home.html' in layout, 'Books and stories should remain available'
print('Mini product cleanup passed: no technical overlays; optional cloud AI is owner-authorized and consent-gated.')
