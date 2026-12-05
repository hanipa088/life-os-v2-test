importScripts("../preview-store.js", "ort.js", "silero.js");
const CACHE = "jarvis-silero-cis-1";
let engine, accent, manifest;

async function checked(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error("Не удалось загрузить " + url);
  return response;
}

async function load() {
  const cache = previewStore("voice");
  const manifestUrl = new URL("manifest.json", location.href).href;
  manifest = await (await cache.match(manifestUrl) || await checked(manifestUrl)).json();
  let total = manifest.reduce((sum, item) => sum + item.bytes, 0), done = 0;
  for (const asset of manifest) {
    const url = new URL("data/" + asset.name + ".gz", location.href).href;
    if (!await cache.has(url)) {
      const bytes = await (await checked(url)).arrayBuffer();
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      if (Array.from(hash, b => b.toString(16).padStart(2,"0")).join("") !== asset.sha256) throw Error("Повреждён файл " + asset.name);
      await cache.put(url, new Response(bytes));
    }
    done += asset.bytes;
    postMessage({status:"Подготовка голоса", progress:done/total});
  }
  await cache.put(manifestUrl,new Response(JSON.stringify(manifest)));
  async function unpack(name) {
    const file = await cache.match(new URL("data/" + name + ".gz", location.href).href);
    return new Response(file.body.pipeThrough(new DecompressionStream("gzip")));
  }
  postMessage({status:"Запуск голосовой модели"});
  const glue = URL.createObjectURL(new Blob([await (await unpack("ort-mjs")).arrayBuffer()],{type:"text/javascript"}));
  const wasm = URL.createObjectURL(new Blob([await (await unpack("ort-wasm")).arrayBuffer()],{type:"application/wasm"}));
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = {mjs:glue,wasm};
  const sessions = {};
  try {
    for(const name of ["predictor","acoustic","vocoder","bert"]) {
      sessions[name] = await ort.InferenceSession.create(await (await unpack(name)).arrayBuffer(),{executionProviders:["wasm"]});
    }
  } finally { URL.revokeObjectURL(glue); URL.revokeObjectURL(wasm); }
  const dict = await (await unpack("stress-json")).json();
  accent = new SileroStressLib.SileroStress(dict,SileroStressLib.readWeights(dict,await (await unpack("stress-bin")).arrayBuffer()),sessions.bert);
  engine = new SileroTTSLib.SileroTTS(await (await unpack("tts-meta")).json(),sessions);
}

let played;
onmessage = async ({data}) => {
  if(data.played) { played?.(); return; }
  try {
    if(!engine) await load();
    let count = 0;
    for(const sentence of SileroText.splitSentences(data.text).flat()) {
      let text = SileroText.normalizeForSilero(sentence);
      if(!/[а-яё]/i.test(text)) continue;
      postMessage({status:"Синтез речи"});
      if(SileroText.cyrillicRatio(text)>=0.6) text = SileroText.keepSourceStress(text,await accent.stress(text,{singleVowel:true,skipSingle:SileroStressLib.UNSTRESSED_WORDS}));
      const pcm = Float32Array.from(await engine.synthesize(text,"ru_kejilgan",{pitch:1}));
      if (!pcm.length) throw Error("Модель вернула пустой звук");
      const wait = new Promise(resolve => {played=resolve});
      postMessage({pcm},[pcm.buffer]);
      await wait;
      count++;
    }
    if(!count) throw Error("Введите текст для чтения на русском языке");
    postMessage({done:true});
  } catch(error) { postMessage({error:String(error.message || error)}); }
};
