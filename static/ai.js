// Motor local: arquivos de IA e pesos são publicados no próprio GitHub Pages.
const root = new URL('../', import.meta.url);
const local = (path) => new URL(path, root).href;
let enginePromise;
let personaPromise;

async function getEngine(status) {
  if (!enginePromise) {
    enginePromise = (async () => {
      if (!window.isSecureContext || !window.WebAssembly) {
        throw new Error('Abra o site HTTPS do GitHub Pages em Chrome ou Edge atualizado.');
      }
      status('Preparando o motor de IA local…');
      const { Wllama } = await import(local('vendor/wllama/index.js'));
      const engine = new Wllama({ default: local('vendor/wllama/wasm/wllama.wasm') });
      try {
        status('Carregando o modelo de 824 MB. Aguarde o download inicial.');
        await engine.loadModelFromUrl(local('models/qwen2.5-1.5b-q3km.gguf'), {
          n_ctx: 4096, n_threads: 1, n_gpu_layers: 0,
          progressCallback: ({ loaded, total }) => {
            const pct = total > 0 ? Math.min(100, Math.round(100 * loaded / total)) : 0;
            status(total > 0 ? `Preparando IA local: ${pct}%` : `Baixando IA: ${Math.round(loaded / 1048576)} MB`);
          }
        });
        return engine;
      } catch (error) {
        try { await engine.exit(); } catch (_) {}
        throw error;
      }
    })().catch(error => {
      enginePromise = undefined;
      console.error(error);
      throw new Error('Não foi possível carregar a IA. Confira se o deploy terminou, se há espaço e RAM disponíveis e se o Chrome/Edge está atualizado.');
    });
  }
  return enginePromise;
}

async function getPersona() {
  if (!personaPromise) {
    personaPromise = fetch(local('personagem.txt')).then(r => {
      if (!r.ok) throw new Error('Não foi possível carregar a descrição do personagem.');
      return r.text();
    }).catch(e => { personaPromise = undefined; throw e; });
  }
  return personaPromise;
}

export function makePrompt(persona, messages) {
  const clean = text => String(text).replaceAll('<|', '‹|');
  return `<|im_start|>system\n${clean(persona)}<|im_end|>\n` +
    messages.map(m => `<|im_start|>${m.role === 'assistant' ? 'assistant' : 'user'}\n${clean(m.content)}<|im_end|>\n`).join('') +
    '<|im_start|>assistant\n';
}

export async function generateReply(messages, status = () => {}) {
  try {
    const persona = await getPersona();
    const engine = await getEngine(status);
    let turns = messages.slice();
    let prompt = makePrompt(persona, turns);
    while ((await engine.tokenize(prompt, true)).length + 256 > 4096) {
      if (turns.length <= 1) throw new Error('Mensagem longa demais. Divida-a em duas partes.');
      turns = turns.slice(2);
      prompt = makePrompt(persona, turns);
    }
    status('Quincas Borba está pensando…');
    const result = await engine.createCompletion({
      prompt, max_tokens: 220, temperature: 0.35, top_p: 0.88,
      stop: ['<|im_end|>', '<|im_start|>'], stream: false
    });
    const reply = result.choices?.[0]?.text?.split(/<\|im_(?:start|end)\|>/)[0].trim();
    if (!reply) throw new Error('A resposta veio vazia. Tente reformular sua pergunta.');
    status('IA local pronta · CPU e RAM do seu dispositivo.');
    return reply;
  } catch (error) {
    status('Não foi possível responder. Você pode tentar novamente.');
    throw error;
  }
}
