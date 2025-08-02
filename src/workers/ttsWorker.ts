let ttsModel: any;
self.onmessage = async ev => {
  if (ev.data.type === 'load') {
    const bin = await fetch('/tts_model.bin').then(r=>r.arrayBuffer());
    ttsModel = await CoquiTTS.create(bin);
    postMessage({type:'loaded'});
  }
  if (ev.data.type === 'synthesize') {
    const audioBuffer = await ttsModel.synthesize(ev.data.text);
    postMessage({type:'audio', audioBuffer}, [audioBuffer]);
  }
};
