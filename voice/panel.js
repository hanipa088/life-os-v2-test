class JarvisVoice extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<section class="panel voice-panel"><div class="jarvis-stage"><div class="jarvis-rings"><div class="jarvis-core">✦</div></div><div class="jarvis-status" role="status">Кежилган · Pitch 0</div></div>
      <label class="field">Текст для озвучивания<textarea rows="3" maxlength="4000" placeholder="Напиши фразу на русском"></textarea></label>
      <progress hidden max="1" aria-label="Загрузка модели"></progress>
      <button class="primary full" data-sound="play">Озвучить</button>
      <button class="secondary full" data-sound="stop" disabled>Остановить</button>
      <details><summary>Голос на устройстве</summary><p>Первая загрузка занимает 75 МиБ. После неё голос хранится в этом браузере.</p><button class="secondary" data-sound="remove">Удалить сохранённую модель</button></details></section>`;
    this.field = this.querySelector("textarea");
    this.field.value = this.getAttribute("phrase") || "Добрый день. Я готов к работе.";
    this.playButton = this.querySelector('[data-sound="play"]');
    this.stopButton = this.querySelector('[data-sound="stop"]');
    this.playButton.onclick = () => this.play().catch(error => this.fail(error));
    this.stopButton.onclick = () => this.stop("Остановлено");
    this.querySelector('[data-sound="remove"]').onclick = async () => {
      this.stop("Удаление модели");
      try { await previewStore("voice").clear(); this.status("Модель удалена"); }
      catch(error) { this.fail(error); }
    };
  }
  status(text) { this.querySelector(".jarvis-status").textContent = text; }
  fail(error) { this.stop("Ошибка: " + (error.message || error)); }
  stop(message) {
    this.worker?.terminate(); this.worker = null;
    if(this.source) { this.source.onended=null; this.source.stop(); this.source.disconnect(); this.source=null; }
    cancelAnimationFrame(this.frame);
    this.querySelector(".jarvis-core").style.transform="";
    this.querySelector("progress").hidden=true;
    this.playButton.disabled=false; this.stopButton.disabled=true;
    this.status(message);
  }
  disconnectedCallback() { this.stop(""); this.context?.close(); this.context=null; }
  async play() {
    const text = this.field.value.trim();
    if(!text) { this.field.focus(); this.status("Введите текст"); return; }
    this.playButton.disabled=true; this.stopButton.disabled=false;
    this.status("Подготовка голоса");
    if(!this.context) {
      this.context = new AudioContext();
      this.analyser=this.context.createAnalyser();
      this.analyser.fftSize=256;
      this.analyser.connect(this.context.destination);
    }
    const worker=this.worker ||= new Worker("./voice/worker.js");
    await this.context.resume();
    if(this.worker!==worker) return;
    worker.onerror=e=>this.fail(e.message || "Не удалось запустить голосовой движок");
    worker.onmessage=({data})=>{
      if(data.error) { this.fail(data.error); return; }
      if(data.done) { this.status("Готов к команде"); this.playButton.disabled=false; this.stopButton.disabled=true; return; }
      if(data.status) this.status(data.status);
      const bar=this.querySelector("progress");
      bar.hidden=data.progress==null;
      if(!bar.hidden) bar.value=data.progress;
      if(data.pcm) {
        try { this.output(data.pcm,worker); } catch(error) { this.fail(error); }
      }
    };
    worker.postMessage({text});
  }
  output(pcm,worker) {
    const buffer=this.context.createBuffer(1,pcm.length,24000);
    buffer.copyToChannel(pcm,0);
    const source=this.source=this.context.createBufferSource();
    source.buffer=buffer; source.connect(this.analyser);
    const core=this.querySelector(".jarvis-core");
    const levels=new Float32Array(this.analyser.fftSize);
    const draw=()=>{
      this.analyser.getFloatTimeDomainData(levels);
      const rms=Math.sqrt(levels.reduce((sum,v)=>sum+v*v,0)/levels.length);
      core.style.transform="scale(" + (1+Math.min(.55,rms*3)) + ")";
      this.frame=requestAnimationFrame(draw);
    };
    source.onended=()=>{
      cancelAnimationFrame(this.frame); core.style.transform="";
      source.disconnect(); this.source=null; worker.postMessage({played:true});
    };
    source.start(); this.status("Говорит JARVIS");
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches) draw();
  }
}
customElements.define("jarvis-voice",JarvisVoice);
