import {useEffect, useState, useRef} from 'react';
import {registerSW} from '../lib/registerServiceWorker';

export default function Home() {
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const whisperWorker = useRef<Worker>();
  const ttsWorker = useRef<Worker>();

  useEffect(() => {
    registerSW();
    whisperWorker.current = new Worker(new URL('../workers/whisperWorker.ts', import.meta.url));
    ttsWorker.current = new Worker(new URL('../workers/ttsWorker.ts', import.meta.url));
    whisperWorker.current.postMessage({type:'loadModel'});
    ttsWorker.current.postMessage({type:'load'});
    whisperWorker.current.onmessage = ev => {
      if (ev.data.type==='partial') setTranscript(prev => prev + ev.data.text);
      if (ev.data.type==='final') handleFinal(ev.data.text);
    };
    ttsWorker.current.onmessage = ev => {
      if (ev.data.type==='audio') playAudio(ev.data.audioBuffer);
    };
  }, []);

  async function handleFinal(text: string) {
    const t0 = performance.now();
    const resp = await fetch('/api/chat', {
      method:'POST', body: JSON.stringify({prompt:text})
    });
    const json = await resp.json();
    const replyText = json.choices[0].message.content;
    const t1 = performance.now();
    setReply(replyText);
    console.log('API latency', (t1-t0).toFixed(0), 'ms');
    ttsWorker.current.postMessage({type:'synthesize', text: replyText});
  }

  function playAudio(buffer: AudioBuffer) {
    const t2 = performance.now();
    const ctx = new AudioContext();
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);
    src.start();
    console.log('playback latency', (t2).toFixed(0), 'ms');
  }

  function startRecording() {
    navigator.mediaDevices.getUserMedia({audio:true}).then(stream=> {
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => {
        if (e.data.size > 0) {
          const reader = new FileReader();
          reader.onload = ()=> whisperWorker.current.postMessage({type:'chunk', audioBuffer: reader.result});
          reader.readAsArrayBuffer(e.data);
        }
      };
      recorder.start(250);
      recorder.onstop = ()=> whisperWorker.current.postMessage({type:'end'});
      setTimeout(()=> recorder.stop(), 2000);
    });
  }

  return (
    <div>
      <button onClick={startRecording}>Talk</button>
      <p>Transcript: {transcript}</p>
      <p>Reply: {reply}</p>
      <audio ref={audioRef} />
    </div>
  );
}
