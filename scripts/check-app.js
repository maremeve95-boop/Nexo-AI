#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const htmlPath = path.join(__dirname, '..', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/.test(match[1] || ''));
if (!scripts.length) throw new Error('No se encontraron scripts inline.');
for (let index = 0; index < scripts.length; index += 1) {
  new vm.Script(scripts[index][2], { filename: `index.html:inline-script-${index + 1}` });
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) throw new Error(`IDs duplicados: ${[...new Set(duplicates)].join(', ')}`);
const required = [
  "version:'11.0.0'",
  "nexo-ai-definitive-hide-intro",
  'function normalizePuterModel(raw)',
  'costs_currency',
  'input_cost_key',
  'modalities.input',
  'function isApprovedPaidProfileModel(m,family)',
  'ensurePaidModelConsent() exige confirmación',
  'fallback:false',
  'profile.prompt||',
  'nexo_ai_model_catalogue_cache_v3',
  'async function continueAssistantMessage(messageId)',
  'function outputWasTruncated(reason)',
  "'nexo-tutor'",
  "'nexo-study'",
  "'nexo-math'",
  "'nexo-languages'",
  "'nexo-code-expert'",
  'nexoDefinitiveQualityRelease'
];
const missing = required.filter(fragment => !html.includes(fragment));
if (missing.length) throw new Error(`Faltan comprobaciones de Nexo AI definitiva: ${missing.join(', ')}`);
if (/Prioriza GPT-5\.1 Codex Mini|Prioriza GPT-5\.4 Mini|Prioriza GPT-4\.1 Mini/.test(html)) {
  throw new Error('Se han encontrado preferencias fijadas a una versión antigua de modelo.');
}
console.log(`OK: ${scripts.length} scripts inline, ${ids.length} IDs HTML y contratos esenciales de Nexo AI definitiva.`);
