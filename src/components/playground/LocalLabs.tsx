import { Play, Square } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { analyzeSecrets, SAMPLE_SNIPPETS } from './experiments';

export function AudioSynthDemo() {
  const [playing, setPlaying] = useState(false);
  const [waveform, setWaveform] = useState<OscillatorType>('sine');
  const [frequency, setFrequency] = useState(220);
  const [cutoff, setCutoff] = useState(1400);
  const [gainLevel, setGainLevel] = useState(0.18);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);

  const stopAudio = () => {
    window.cancelAnimationFrame(rafRef.current);
    try {
      oscRef.current?.stop();
    } catch {
      // Oscillator may already be stopped
    }
    oscRef.current?.disconnect();
    filterRef.current?.disconnect();
    gainRef.current?.disconnect();
    analyserRef.current?.disconnect();
    oscRef.current = null;
    filterRef.current = null;
    gainRef.current = null;
    analyserRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    setPlaying(false);
  };

  useEffect(() => () => stopAudio(), []);

  useEffect(() => {
    if (oscRef.current) oscRef.current.type = waveform;
  }, [waveform]);

  useEffect(() => {
    if (oscRef.current && audioCtxRef.current) {
      oscRef.current.frequency.setTargetAtTime(frequency, audioCtxRef.current.currentTime, 0.02);
    }
  }, [frequency]);

  useEffect(() => {
    if (filterRef.current && audioCtxRef.current) {
      filterRef.current.frequency.setTargetAtTime(cutoff, audioCtxRef.current.currentTime, 0.02);
    }
  }, [cutoff]);

  useEffect(() => {
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setTargetAtTime(gainLevel, audioCtxRef.current.currentTime, 0.03);
    }
  }, [gainLevel]);

  useEffect(() => {
    if (playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = Math.max(120, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const cycles = Math.max(2, frequency / 110);
    const amp = h * 0.3 * Math.min(1, gainLevel / 0.25);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 1) {
      const t = (x / w) * Math.PI * 2 * cycles;
      let sample = 0;
      if (waveform === 'sine') sample = Math.sin(t);
      if (waveform === 'triangle') sample = (2 / Math.PI) * Math.asin(Math.sin(t));
      if (waveform === 'sawtooth') sample = 2 * ((t / (2 * Math.PI)) - Math.floor(0.5 + t / (2 * Math.PI)));
      if (waveform === 'square') sample = Math.sin(t) >= 0 ? 1 : -1;
      const y = h / 2 - sample * amp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [playing, waveform, frequency, gainLevel]);

  const startAudio = async () => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') await ctx.resume();

    const osc = ctx.createOscillator();
    osc.type = waveform;
    osc.frequency.value = frequency;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.value = gainLevel;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);
    osc.start();

    audioCtxRef.current = ctx;
    oscRef.current = osc;
    filterRef.current = filter;
    gainRef.current = gain;
    analyserRef.current = analyser;
    setPlaying(true);

    const data = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      const canvas = canvasRef.current;
      const currentAnalyser = analyserRef.current;
      if (!canvas || !currentAnalyser) return;
      const c = canvas.getContext('2d');
      if (!c) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(120, rect.height);
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);

      currentAnalyser.getByteTimeDomainData(data);
      c.clearRect(0, 0, w, h);

      c.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, h / 2);
      c.lineTo(w, h / 2);
      c.stroke();

      c.strokeStyle = '#7dd3fc';
      c.lineWidth = 2;
      c.beginPath();
      const slice = w / data.length;
      for (let i = 0; i < data.length; i += 1) {
        const v = data[i] / 128.0 - 1.0;
        const x = i * slice;
        const y = h / 2 + v * h * 0.42;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();

      rafRef.current = window.requestAnimationFrame(draw);
    };

    rafRef.current = window.requestAnimationFrame(draw);
  };

  return (
    <div className="grid h-full grid-cols-1 gap-6 overflow-y-auto p-6 md:p-8 lg:grid-cols-5 lg:items-center">
      <div className="flex flex-col justify-between lg:col-span-3">
        <div className="relative h-56 overflow-hidden rounded-xl border border-slate-300/12 bg-[#02050d] sm:h-72">
          <canvas
            ref={canvasRef}
            aria-label="Live Web Audio oscilloscope waveform display"
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute left-4 top-3 flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-400">
            <span>{playing ? 'Live signal' : 'Preview wave'}</span>
            <span aria-hidden="true">·</span>
            <span>{frequency} Hz</span>
            <span aria-hidden="true">·</span>
            <span>LPF {cutoff} Hz</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={playing ? stopAudio : startAudio}
            className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
              playing
                ? 'border border-slate-300/25 bg-slate-800/80 text-slate-100 hover:bg-slate-700'
                : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
            }`}
          >
            {playing ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {playing ? 'Stop tone' : 'Start tone'}
          </button>

          <p className="text-xs text-slate-400">
            Quick local Web Audio synth inspired by PeRit. Switch to Live App above for the full studio.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between space-y-5 lg:col-span-2">
        <div>
          <span className="text-xs font-medium text-slate-300">Oscillator waveform</span>
          <div className="mt-2 grid grid-cols-4 gap-1 rounded-lg border border-slate-300/10 bg-[#02060f] p-1">
            {(['sine', 'triangle', 'sawtooth', 'square'] as OscillatorType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setWaveform(type)}
                className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                  waveform === type ? 'bg-sky-400/20 text-sky-100' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Frequency</span>
            <span className="font-mono tabular-nums text-slate-400">{frequency} Hz</span>
          </div>
          <input type="range" min={110} max={880} step={1} value={frequency} onChange={(e) => setFrequency(Number(e.target.value))} className="cosmic-slider w-full" />
        </label>

        <label className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Low-pass filter</span>
            <span className="font-mono tabular-nums text-slate-400">{cutoff} Hz</span>
          </div>
          <input type="range" min={240} max={4800} step={20} value={cutoff} onChange={(e) => setCutoff(Number(e.target.value))} className="cosmic-slider w-full" />
        </label>

        <label className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Output gain</span>
            <span className="font-mono tabular-nums text-slate-400">{Math.round(gainLevel * 100)}%</span>
          </div>
          <input type="range" min={0.02} max={0.35} step={0.01} value={gainLevel} onChange={(e) => setGainLevel(Number(e.target.value))} className="cosmic-slider w-full" />
        </label>
      </div>
    </div>
  );
}

export function EntropyInspectorDemo() {
  const [input, setInput] = useState(SAMPLE_SNIPPETS.secret);
  const analysis = useMemo(() => analyzeSecrets(input), [input]);
  const highCount = analysis.findings.filter((f) => f.risk === 'High').length;

  return (
    <div className="grid h-full grid-cols-1 gap-6 overflow-y-auto p-6 md:p-8 lg:grid-cols-2 lg:items-center">
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="entropy-input" className="text-xs font-medium text-slate-300">
            Paste code snippet to inspect
          </label>
          <div className="flex items-center gap-3 text-xs">
            <button type="button" onClick={() => setInput(SAMPLE_SNIPPETS.secret)} className="text-slate-400 transition-colors hover:text-sky-200">
              Sample key
            </button>
            <button type="button" onClick={() => setInput(SAMPLE_SNIPPETS.mixed)} className="text-slate-400 transition-colors hover:text-sky-200">
              Git token
            </button>
            <button type="button" onClick={() => setInput(SAMPLE_SNIPPETS.safe)} className="text-slate-400 transition-colors hover:text-sky-200">
              Safe config
            </button>
          </div>
        </div>

        <textarea
          id="entropy-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          spellCheck={false}
          className="mt-2.5 w-full resize-none rounded-xl border border-slate-300/12 bg-[#02050d] p-4 font-mono text-xs leading-relaxed text-slate-200 focus:border-sky-400/50 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
        />

        <div className="mt-4">
          <span className="text-xs font-medium text-slate-300">Sanitized output</span>
          <pre className="mt-2 overflow-x-auto rounded-xl border border-slate-300/10 bg-[#02050d]/85 p-4 font-mono text-xs leading-relaxed text-sky-100/90">
            <code>{analysis.masked || '// Paste quoted strings to evaluate'}</code>
          </pre>
        </div>
      </div>

      <div className="flex flex-col justify-between">
        <div>
          <div className="flex items-baseline justify-between border-b border-slate-300/10 pb-3">
            <span className="text-xs font-medium text-slate-300">Extracted string literals</span>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {analysis.findings.length} scanned · {highCount} masked
            </span>
          </div>

          {analysis.findings.length === 0 ? (
            <p className="mt-6 text-sm text-slate-400">
              No quoted strings of length 8+ detected yet. Try a sample snippet on the left.
            </p>
          ) : (
            <ul className="divide-y divide-slate-300/10">
              {analysis.findings.map((finding, idx) => (
                <li key={`${finding.value}-${idx}`} className="py-3.5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="truncate font-mono text-xs text-slate-200">{finding.value}</span>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-sky-200">
                      {finding.entropy.toFixed(2)} b/ch
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <span
                      className={
                        finding.risk === 'High'
                          ? 'font-medium text-amber-300'
                          : finding.risk === 'Review'
                            ? 'font-medium text-sky-300'
                            : 'text-slate-400'
                      }
                    >
                      {finding.risk === 'High' ? 'Masked' : finding.risk === 'Review' ? 'Review' : 'Safe'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{finding.reason}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-slate-400">
          Quick local Shannon entropy preview. Switch to Live App above to run the deployed GitUpX interface directly inside this frame.
        </p>
      </div>
    </div>
  );
}

const CROP_STAGES = [
  { id: 'initial', label: 'Initial', kc: 0.45 },
  { id: 'development', label: 'Development', kc: 0.8 },
  { id: 'mid', label: 'Mid-season', kc: 1.15 },
  { id: 'late', label: 'Late', kc: 0.7 },
] as const;

export function AgronomyDemo({ embedNote }: { embedNote?: string }) {
  const [tMax, setTMax] = useState(33);
  const [tMin, setTMin] = useState(23);
  const [humidity, setHumidity] = useState(58);
  const [wind, setWind] = useState(2.2);
  const [stageId, setStageId] = useState<(typeof CROP_STAGES)[number]['id']>('mid');

  const result = useMemo(() => {
    const safeMin = Math.min(tMin, tMax - 1);
    const tMean = (tMax + safeMin) / 2;
    const range = Math.max(1, tMax - safeMin);
    const baseRa = 14.8;
    const rawEt0 = 0.0023 * (tMean + 17.8) * Math.sqrt(range) * baseRa;
    const humidityFactor = 1 + (55 - humidity) * 0.0042;
    const windFactor = 1 + (wind - 2) * 0.06;
    const et0 = Math.max(1.2, Math.min(11.5, rawEt0 * humidityFactor * windFactor));
    const stage = CROP_STAGES.find((s) => s.id === stageId) ?? CROP_STAGES[2];
    const etc = et0 * stage.kc;

    let guidance = 'Maintain standard morning irrigation window.';
    let guardrail = 'Within safe operating band';
    if (etc >= 7.5) {
      guidance = 'Split daily irrigation into morning and late-afternoon passes to avoid canopy stress.';
      guardrail = 'High demand threshold';
    } else if (etc <= 3.0) {
      guidance = 'Reduce scheduled flow volume to protect root zones from over-saturation.';
      guardrail = 'Low demand conservation';
    }

    return { et0, kc: stage.kc, etc, guidance, guardrail };
  }, [tMax, tMin, humidity, wind, stageId]);

  return (
    <div className="flex h-full flex-col justify-center overflow-y-auto p-6 md:p-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 lg:items-center">
        <div className="space-y-5 lg:col-span-3">
          <div>
            <span className="text-xs font-medium text-slate-300">Crop growth stage (Kc coefficient)</span>
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg border border-slate-300/10 bg-[#02060f] p-1 sm:grid-cols-4">
              {CROP_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setStageId(stage.id)}
                  className={`whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    stageId === stage.id ? 'bg-sky-400/20 text-sky-100' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Max temperature</span>
                <span className="font-mono tabular-nums text-slate-400">{tMax}°C</span>
              </div>
              <input type="range" min={22} max={44} step={1} value={tMax} onChange={(e) => setTMax(Number(e.target.value))} className="cosmic-slider w-full" />
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Min temperature</span>
                <span className="font-mono tabular-nums text-slate-400">{tMin}°C</span>
              </div>
              <input type="range" min={12} max={32} step={1} value={tMin} onChange={(e) => setTMin(Number(e.target.value))} className="cosmic-slider w-full" />
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Relative humidity</span>
                <span className="font-mono tabular-nums text-slate-400">{humidity}%</span>
              </div>
              <input type="range" min={20} max={92} step={1} value={humidity} onChange={(e) => setHumidity(Number(e.target.value))} className="cosmic-slider w-full" />
            </label>

            <label className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Wind speed (2m)</span>
                <span className="font-mono tabular-nums text-slate-400">{wind.toFixed(1)} m/s</span>
              </div>
              <input type="range" min={0.5} max={6.5} step={0.1} value={wind} onChange={(e) => setWind(Number(e.target.value))} className="cosmic-slider w-full" />
            </label>
          </div>

          {embedNote && (
            <p className="text-xs leading-relaxed text-slate-400">{embedNote}</p>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-300/12 bg-[#02050d] p-6 lg:col-span-2">
          <div className="space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-300/10 pb-4">
              <span className="text-xs text-slate-400">Reference ET₀</span>
              <span className="font-mono text-3xl font-medium tabular-nums text-slate-50">
                {result.et0.toFixed(2)} <span className="text-xs font-normal text-slate-400">mm/day</span>
              </span>
            </div>

            <div className="flex items-baseline justify-between border-b border-slate-300/10 pb-4">
              <span className="text-xs text-slate-400">Crop water demand (ETc)</span>
              <span className="font-mono text-3xl font-medium tabular-nums text-sky-200">
                {result.etc.toFixed(2)} <span className="text-xs font-normal text-slate-400">mm/day</span>
              </span>
            </div>

            <div className="text-xs text-slate-400">
              <span>Stage factor: </span>
              <span className="font-mono tabular-nums text-slate-200">Kc {result.kc.toFixed(2)}</span>
              <span aria-hidden="true"> · </span>
              <span>{result.guardrail}</span>
            </div>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-slate-300">{result.guidance}</p>
        </div>
      </div>
    </div>
  );
}
