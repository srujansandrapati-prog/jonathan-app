/* ============================================================
   JONATHAN — ON-DEVICE NEURAL SEMANTIC BRAIN (Web Worker)
   Powered by Transformers.js v4 + Xenova/all-MiniLM-L6-v2 (q8)
   100% Client-Side, Free & Offline After One-Time ~23 MB Cache
   ============================================================ */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

env.allowLocalModels = false;
env.useBrowserCache = true;

const MODEL_ID = 'Xenova/all-MiniLM-L6-v2';

let extractor = null;
let intentVectors = []; // [{ intent, vector: Float32Array }]
let isReady = false;

function dotProduct(a, b) {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}

async function embedOne(text) {
  const out = await extractor(text, { pooling: 'mean', normalize: true });
  return out.data; // Float32Array(384), already L2-normalized
}

async function initModel(prototypes) {
  try {
    self.postMessage({ type: 'status', state: 'loading', progress: 2, message: 'Starting neural engine...' });

    if (!extractor) {
      const fileProgress = new Map();
      extractor = await pipeline('feature-extraction', MODEL_ID, {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info) => {
          if (!info) return;
          if (info.status === 'progress' && info.file) {
            const pct = typeof info.progress === 'number' ? info.progress : 0;
            fileProgress.set(info.file, pct);
            let sum = 0;
            fileProgress.forEach((v) => { sum += v; });
            const avg = Math.min(94, Math.max(5, Math.round(sum / fileProgress.size)));
            self.postMessage({
              type: 'progress',
              progress: avg,
              file: info.file
            });
          } else if (info.status === 'done' && info.file) {
            fileProgress.set(info.file, 100);
          }
        }
      });
    }

    self.postMessage({ type: 'progress', progress: 96, file: 'Indexing intents...' });

    // Pre-compute normalized embeddings for all intent prototype phrases
    intentVectors = [];
    if (Array.isArray(prototypes) && prototypes.length > 0) {
      for (const item of prototypes) {
        if (!item || !item.intent || !item.text) continue;
        const vec = await embedOne(item.text);
        intentVectors.push({ intent: item.intent, vector: Float32Array.from(vec) });
      }
    }

    isReady = true;
    self.postMessage({ type: 'ready', count: intentVectors.length });
  } catch (err) {
    isReady = false;
    self.postMessage({
      type: 'error',
      message: String(err?.message || err || 'Could not load neural model')
    });
  }
}

async function classifyCandidates(requestId, candidates) {
  if (!isReady || !extractor || !intentVectors.length) {
    self.postMessage({ type: 'result', requestId, intent: null, score: 0 });
    return;
  }

  try {
    let bestIntent = null;
    let bestScore = -1;
    let bestCandidate = '';

    const list = Array.isArray(candidates) ? candidates.slice(0, 4) : [];
    for (const text of list) {
      const clean = String(text || '').trim();
      if (!clean) continue;
      const vec = await embedOne(clean);

      // Score each intent using its top matching prototype + slight boost for 2nd best
      const perIntent = new Map();
      for (const proto of intentVectors) {
        const sim = dotProduct(vec, proto.vector);
        const arr = perIntent.get(proto.intent) || [];
        arr.push(sim);
        perIntent.set(proto.intent, arr);
      }

      perIntent.forEach((scores, intent) => {
        scores.sort((a, b) => b - a);
        const top1 = scores[0] || 0;
        const top2 = scores[1] || top1;
        const combined = top1 * 0.8 + top2 * 0.2;
        if (combined > bestScore) {
          bestScore = combined;
          bestIntent = intent;
          bestCandidate = clean;
        }
      });
    }

    self.postMessage({
      type: 'result',
      requestId,
      intent: bestIntent,
      score: Number(bestScore.toFixed(4)),
      matchedText: bestCandidate
    });
  } catch (err) {
    self.postMessage({
      type: 'result',
      requestId,
      intent: null,
      score: 0,
      error: String(err?.message || 'Classification error')
    });
  }
}

async function clearModelCaches() {
  try {
    extractor = null;
    intentVectors = [];
    isReady = false;
    if (typeof caches !== 'undefined') {
      const keys = await caches.keys();
      for (const k of keys) {
        if (/transformers|huggingface|onnx/i.test(k)) {
          await caches.delete(k);
        }
      }
    }
    self.postMessage({ type: 'cleared' });
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err?.message || 'Could not clear cache') });
  }
}

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'init') {
    initModel(msg.prototypes || []);
  } else if (msg.type === 'classify') {
    classifyCandidates(msg.requestId, msg.candidates || []);
  } else if (msg.type === 'clear') {
    clearModelCaches();
  }
});
