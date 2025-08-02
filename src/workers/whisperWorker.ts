let model: any;
self.onmessage = async ev => {
  if (ev.data.type === 'loadModel') {
    const bytes = await fetch('/whisper-tiny.en.q5_1.bin').then(r=>r.arrayBuffer());
    model = await WhisperWASM.create(bytes); // pseudo
    postMessage({type:'loaded'});
  }
  if (ev.data.type === 'chunk') {
    const text = model.transcribeChunk(ev.data.audioBuffer);
    postMessage({type:'partial', text});
  }
  if (ev.data.type === 'end') {
    const final = model.finish();
    postMessage({type:'final', text:final});
  }
};
