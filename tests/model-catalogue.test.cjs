// Contract tests for the current Puter listModels() catalogue schema.
const test = require('node:test');
const assert = require('node:assert/strict');

function normalizePuterModel(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const model = { ...raw };
  const costs = raw.costs && typeof raw.costs === 'object' ? raw.costs : null;
  const legacy = raw.cost && typeof raw.cost === 'object' ? raw.cost : null;
  const inputKey = String(raw.input_cost_key || 'input_tokens');
  const outputKey = String(raw.output_cost_key || 'output_tokens');
  const inputValue = costs ? (costs[inputKey] ?? costs.input ?? costs.input_tokens ?? costs.prompt_tokens) : legacy?.input;
  const outputValue = costs ? (costs[outputKey] ?? costs.output ?? costs.output_tokens ?? costs.completion_tokens) : legacy?.output;
  const tokenCount = Number(costs?.tokens ?? legacy?.tokens) || 1000000;
  const input = Number(inputValue), output = Number(outputValue);
  if (inputValue !== undefined && inputValue !== null && outputValue !== undefined && outputValue !== null && String(inputValue).trim() !== '' && String(outputValue).trim() !== '' && Number.isFinite(input) && Number.isFinite(output) && tokenCount > 0) {
    model.cost = { input, output, tokens: tokenCount, currency: String(raw.costs_currency || costs?.currency || legacy?.currency || 'usd-cents') };
  } else if (legacy) model.cost = { ...legacy, currency: String(legacy.currency || raw.costs_currency || 'usd-cents') };
  const modalities = raw.modalities;
  if (!raw.input_modalities && !raw.inputModalities && modalities && typeof modalities === 'object' && !Array.isArray(modalities)) {
    const inputModes = modalities.input ?? modalities.input_modalities ?? modalities.inputs;
    if (inputModes !== undefined) model.input_modalities = Array.isArray(inputModes) ? inputModes : [inputModes];
  }
  if (!model.max_tokens && raw.max_output_tokens) model.max_tokens = raw.max_output_tokens;
  if (!model.context && raw.context_length) model.context = raw.context_length;
  return model;
}
function price(model) {
  const cost = model?.cost;
  if (!cost) return null;
  const tokens = Number(cost.tokens) || 1000000;
  const input = Number(cost.input), output = Number(cost.output);
  if (!Number.isFinite(input) || !Number.isFinite(output) || tokens <= 0) return null;
  return { inputCents: input * (1000000 / tokens), outputCents: output * (1000000 / tokens), currency: String(cost.currency || 'usd-cents') };
}
function free(model) {
  const names = [model?.id, model?.puterId, ...(Array.isArray(model?.aliases) ? model.aliases : [])].filter(Boolean).join(' ').toLowerCase();
  if (/:free(?:$|\s)/i.test(names)) return true;
  const p = price(model);
  return !!p && p.inputCents === 0 && p.outputCents === 0;
}
function vision(model) {
  const modalities = model?.input_modalities || model?.modalities?.input || [];
  const list = (Array.isArray(modalities) ? modalities : [modalities]).map(value => String(value).toLowerCase());
  if (list.length) return list.some(value => /image|vision|multimodal/.test(value));
  return model?.vision === true;
}

test('normalizes the documented Puter example and qualified puterId', () => {
  const model = normalizePuterModel({
    id: 'claude-opus-4-8',
    puterId: 'anthropic:anthropic/claude-opus-4-8',
    provider: 'claude',
    context: 1000000,
    max_tokens: 128000,
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    costs_currency: 'usd-cents',
    input_cost_key: 'input_tokens',
    output_cost_key: 'output_tokens',
    costs: { tokens: 1000000, input_tokens: 500, output_tokens: 2500 }
  });
  assert.deepEqual(model.cost, { input: 500, output: 2500, tokens: 1000000, currency: 'usd-cents' });
  assert.equal(model.puterId, 'anthropic:anthropic/claude-opus-4-8');
  assert.equal(model.max_tokens, 128000);
  assert.equal(model.context, 1000000);
  assert.equal(vision(model), true);
});

test('normalizes named cost keys and verifies free variants', () => {
  const model = normalizePuterModel({ id: 'm1:free', input_cost_key: 'prompt_tokens', output_cost_key: 'completion_tokens', costs_currency: 'usd-cents', costs: { tokens: 1000000, prompt_tokens: 0, completion_tokens: 0 } });
  assert.deepEqual(model.cost, { input: 0, output: 0, tokens: 1000000, currency: 'usd-cents' });
  assert.equal(free(model), true);
});

test('normalizes prices published per 1K tokens to per-million values', () => {
  const model = normalizePuterModel({ id: 'paid-mini', costs_currency: 'usd-cents', costs: { tokens: 1000, input_tokens: 0.02, output_tokens: 0.08 } });
  assert.deepEqual(price(model), { inputCents: 20, outputCents: 80, currency: 'usd-cents' });
  assert.equal(free(model), false);
});

test('recognizes image input from the current modalities object', () => {
  const model = normalizePuterModel({ id: 'vision-model', modalities: { input: ['text', 'image'], output: ['text'] } });
  assert.deepEqual(model.input_modalities, ['text', 'image']);
  assert.equal(vision(model), true);
});

test('does not infer vision when explicit input metadata says text only', () => {
  const model = normalizePuterModel({ id: 'gpt-vision-name', modalities: { input: ['text'], output: ['text'] } });
  assert.equal(vision(model), false);
});

test('unknown prices are not considered free', () => {
  assert.equal(free({ id: 'unknown-model', name: 'Unknown' }), false);
});


function streamFinishReason(part) {
  const value = part?.finish_reason ?? part?.finishReason ?? part?.stop_reason ?? part?.stopReason ?? part?.usage?.finish_reason ?? part?.usage?.stop_reason ?? part?.usage?.stopReason;
  return value === undefined || value === null ? '' : String(value).toLowerCase();
}
function outputWasTruncated(reason) {
  return /^(?:length|max_tokens|max_output_tokens|token_limit|output_limit)$/i.test(String(reason || '').trim());
}

test('detects truncation reported in final usage chunks', () => {
  assert.equal(streamFinishReason({ type: 'usage', finish_reason: 'length' }), 'length');
  assert.equal(outputWasTruncated(streamFinishReason({ type: 'usage', finish_reason: 'length' })), true);
  assert.equal(outputWasTruncated(streamFinishReason({ type: 'usage', stopReason: 'max_tokens' })), true);
  assert.equal(outputWasTruncated(streamFinishReason({ usage: { stop_reason: 'output_limit' } })), true);
});

test('does not mark normal end-of-turn reasons as truncated', () => {
  assert.equal(outputWasTruncated(streamFinishReason({ type: 'usage', finish_reason: 'stop' })), false);
  assert.equal(outputWasTruncated('end_turn'), false);
  assert.equal(outputWasTruncated(''), false);
});
