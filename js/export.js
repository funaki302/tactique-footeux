// Partage : vidéo de la séquence, image du terrain, fichier de tactique (export et import).
// Tout est enveloppé dans EXP pour ne créer qu'un seul nom global.

const EXP = (() => {
  const CW = 1080, CH = 1920;                 // portrait téléphone
  const SC = 1.37, PX = (CW - 720 * SC) / 2, PY = 200, PH = 1090 * SC;
  const FPS = 30, VW = 720;
  const $ = s => document.querySelector(s);
  let dlg, busy = null, lastUrl = null, lastBlob = null, lastName = '';

  /* ---------- Ressources dessinées une fois ---------- */
  function svgImage(markup, w, h) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
      const im = new Image(w, h);
      im.onload = () => { URL.revokeObjectURL(url); res(im); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('svg')); };
      im.src = url;
    });
  }
  const NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
  const shirtSvg = k => `<svg ${NS} viewBox="0 0 40 40" width="200" height="200"><defs>${shirtSymbol('s', k)}</defs><use href="#s" width="40" height="40"/></svg>`;

  async function assets() {
    const uni = c => ({ pattern: 'uni', c: [c, c, c, c], trim: '#ffffff' });
    const opp = uni(S.oppColor);
    const [fieldImg, home, away, gk, oppGk, logo] = await Promise.all([
      svgImage(`<svg ${NS} viewBox="-20 -20 ${W + 40} ${H + 40}" width="${Math.round((W + 40) * SC)}" height="${Math.round(PH)}">${field()}</svg>`, (W + 40) * SC, PH),
      svgImage(shirtSvg(S.kit), 200, 200),
      svgImage(shirtSvg(opp), 200, 200),
      svgImage(shirtSvg(S.gkKit), 200, 200),
      svgImage(shirtSvg(uni(S.oppGkColor)), 200, 200),
      // Logo infinity dev, en blanc avec l'étoile rouge (version pour fond foncé)
      svgImage(`<svg ${NS} viewBox="-10 -10 260 160" width="130" height="80">${LOGO.replace(/currentColor/g, '#ffffff')}</svg>`, 130, 80),
    ]);
    try {
      await Promise.all(['700 30px "Barlow Condensed"', '600 23px Barlow', '500 23px Barlow', '800 30px Syne'].map(f => document.fonts.load(f)));
    } catch (e) {}
    return { fieldImg, home, away, gk, oppGk, logo };
  }

  /* ---------- Dessin d'une image de la vidéo ---------- */
  const COND = '"Barlow Condensed", "Arial Narrow", sans-serif', BAR = 'Barlow, system-ui, sans-serif';

  function arrow(ctx, a) {
    const pass = a.k === 'pass', col = pass ? surf().pass : surf().run;
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.setLineDash(pass ? [16, 12] : []);
    ctx.stroke(new Path2D(arrowD(a)));
    ctx.setLineDash([]);
    const fx = a.cx != null ? a.cx : a.x1, fy = a.cy != null ? a.cy : a.y1;
    const L = Math.hypot(a.x2 - fx, a.y2 - fy) || 1, ux = (a.x2 - fx) / L, uy = (a.y2 - fy) / L;
    const tx = a.x2 + ux * 8, ty = a.y2 + uy * 8, bx = a.x2 - ux * 12, by = a.y2 - uy * 12;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx - uy * 10, by + ux * 10); ctx.lineTo(bx + uy * 10, by - ux * 10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function player(ctx, img, p, i, team) {
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 38, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(img, p.x - 40, p.y - 40, 80, 80);
    if (team !== 'h') return;
    const pl = playerAt(i), num = pl ? pl.num : '', name = pl ? pl.name : 'Joueur ' + (i + 1);
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    if (num !== '') {
      ctx.font = `700 30px ${COND}`;
      const k = kitFor(i);
      ctx.lineWidth = 3; ctx.strokeStyle = k.pattern === 'image' ? 'rgba(255,255,255,.8)' : k.c[0];
      ctx.strokeText(num, p.x, p.y + 19); ctx.fillStyle = k.num; ctx.fillText(num, p.x, p.y + 19);
    }
    if (pl && S.roles && S.roles.cap === pl.id) {
      ctx.beginPath(); ctx.arc(p.x + 28, p.y - 22, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#f5c518'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#172a46'; ctx.stroke();
      ctx.fillStyle = '#172a46'; ctx.font = `700 17px ${COND}`; ctx.fillText('C', p.x + 28, p.y - 16.5);
    }
    ctx.font = `600 23px ${BAR}`;
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(8,24,18,.75)';
    ctx.strokeText(name, p.x, p.y + 66); ctx.fillStyle = '#fff'; ctx.fillText(name, p.x, p.y + 66);
  }

  function ballAt(ctx, b) {
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath(); ctx.ellipse(b.x + 2, b.y + 11, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1b1b1b'; ctx.stroke();
    ctx.fillStyle = '#1b1b1b';
    ctx.fill(new Path2D(`M${b.x} ${b.y - 4.5} l4.3 3.1 -1.6 5 h-5.4 l-1.6 -5Z`));
  }

  // Coupe un texte en lignes (au plus `max` lignes, la dernière finit par …)
  function wrap(ctx, txt, width, max) {
    const words = String(txt).split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width <= width || !cur) cur = t; else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > max) { lines.length = max; lines[max - 1] = fitText(ctx, lines[max - 1] + ' …', width); }
    return lines;
  }
  function fitText(ctx, txt, max) {
    let t = String(txt);
    if (ctx.measureText(t).width <= max) return t;
    while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t + '…';
  }

  // v : {home, opp, ball, arrows, done} ; info : {label, progress}
  function frame(ctx, A, v, info) {
    const k = ctx.canvas.width / CW;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.fillStyle = '#172a46'; ctx.fillRect(0, 0, CW, CH);

    // En-tête : maillot, équipe, tactique, système
    ctx.drawImage(A.home, 54, 52, 116, 116);
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
    ctx.font = `700 64px ${COND}`;
    ctx.fillText(fitText(ctx, S.team, 600), 188, 112);
    ctx.font = `500 34px ${BAR}`; ctx.fillStyle = '#a8daf2';
    ctx.fillText(fitText(ctx, S.name, 600), 190, 160);
    ctx.textAlign = 'right'; ctx.fillStyle = '#c7d6e6'; ctx.font = `700 40px ${COND}`;
    ctx.fillText(`${S.fmt} contre ${S.fmt}`, CW - 54, 112);
    ctx.font = `500 32px ${BAR}`; ctx.fillText(S.formation, CW - 54, 158);

    // Terrain
    ctx.save();
    ctx.beginPath(); ctx.roundRect(PX, PY, 720 * SC, PH, 22); ctx.clip();
    ctx.drawImage(A.fieldImg, PX, PY, 720 * SC, PH);
    ctx.translate(PX + 20 * SC, PY + 20 * SC); ctx.scale(SC, SC);
    const op = v.done == null ? 1 : Math.max(0.12, 0.5 - 0.45 * v.done);
    if (S.showOpp) v.opp.forEach((p, i) => player(ctx, i === 0 ? A.oppGk : A.away, p, i, 'o'));
    ctx.globalAlpha = op; (v.arrows || []).forEach(a => arrow(ctx, a)); ctx.globalAlpha = 1;
    v.home.forEach((p, i) => player(ctx, i === 0 ? A.gk : A.home, p, i, 'h'));
    ballAt(ctx, v.ball);
    ctx.restore();

    // Pied : étape, progression, légende
    const fy = PY + PH + 34;
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `700 46px ${COND}`;
    ctx.fillText(info.label || '', PX, fy + 40);
    // Légende
    ctx.textAlign = 'right'; ctx.font = `500 28px ${BAR}`; ctx.fillStyle = '#c7d6e6';
    const lx = CW - PX;
    ctx.fillText('Passe', lx, fy + 36);
    let w = ctx.measureText('Passe').width;
    const lg = surf().lg || [surf().run, surf().pass];
    ctx.strokeStyle = lg[1]; ctx.lineWidth = 5; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(lx - w - 80, fy + 26); ctx.lineTo(lx - w - 16, fy + 26); ctx.stroke(); ctx.setLineDash([]);
    const rx = lx - w - 110;
    ctx.fillText('Course', rx, fy + 36);
    const w2 = ctx.measureText('Course').width;
    ctx.strokeStyle = lg[0]; ctx.beginPath(); ctx.moveTo(rx - w2 - 80, fy + 26); ctx.lineTo(rx - w2 - 16, fy + 26); ctx.stroke();
    if (info.note) {
      ctx.textAlign = 'left'; ctx.fillStyle = '#a8daf2'; ctx.font = `500 27px ${BAR}`;
      wrap(ctx, info.note, 720 * SC, 2).forEach((l, i) => ctx.fillText(l, PX, fy + 82 + i * 34));
    }
    // Signature : « Conçu par infinity dev », en bas à droite
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = `800 30px Syne, ${BAR}`;
    const cy = CH - 46, brand = 'infinity dev', bw = ctx.measureText(brand).width;
    ctx.fillText(brand, CW - PX, cy);
    ctx.font = `500 24px ${BAR}`; ctx.fillStyle = '#c7d6e6';
    const by = 'Conçu par', byw = ctx.measureText(by).width;
    ctx.fillText(by, CW - PX - bw - 12, cy);
    if (A.logo) ctx.drawImage(A.logo, CW - PX - bw - byw - 12 - 76, cy - 34, 65, 40);
    if (info.progress != null) {
      ctx.fillStyle = '#2a4370'; ctx.beginPath(); ctx.roundRect(PX, CH - 22, 720 * SC, 8, 4); ctx.fill();
      ctx.fillStyle = '#a8daf2'; ctx.beginPath(); ctx.roundRect(PX, CH - 22, Math.max(8, 720 * SC * info.progress), 8, 4); ctx.fill();
    }
  }

  /* ---------- Programme de la vidéo ---------- */
  function schedule() {
    const clips = timeline(), sp = ui.speed, n = S.frames.length + (ui.step === -1 && S.arrows.length ? 1 : 0);
    if (!clips.length) return null;
    const parts = [], label = s => `Étape ${s < 0 ? n : s + 1} / ${n}`, noteOf = s => (s >= 0 && S.frames[s] && S.frames[s].note) || '';
    const v0 = clips[0].at(0);
    // Pause plus longue quand l'étape a une consigne, le temps de la lire
    const lead = s => noteOf(s) ? 1400 : 300 / sp;
    parts.push({ T: noteOf(clips[0].step) ? 1800 : 1000, at: () => v0, label: label(clips[0].step), note: noteOf(clips[0].step) });
    clips.forEach((c, k) => {
      if (k) parts.push({ T: c.step !== clips[k - 1].step ? lead(c.step) : 300 / sp, at: () => clips[k - 1].at(clips[k - 1].T), label: label(c.step), note: noteOf(c.step) });
      parts.push({ T: c.T / sp, at: t => c.at(Math.min(c.T, t * sp)), label: label(c.step), note: noteOf(c.step) });
    });
    const last = clips[clips.length - 1];
    parts.push({ T: 1800, at: () => last.at(last.T), label: label(last.step), note: noteOf(last.step) });
    const total = parts.reduce((s, p) => s + p.T, 0);
    return { total, eval(t) {
      let o = 0;
      for (const p of parts) { if (t < o + p.T) return { v: p.at(t - o), label: p.label, note: p.note }; o += p.T; }
      const p = parts[parts.length - 1]; return { v: p.at(p.T), label: p.label, note: p.note };
    } };
  }

  function pickType() {
    const list = ['video/mp4;codecs=avc1.42E01F', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    return list.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || null;
  }
  const slug = s => (String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tactique');

  /* ---------- MP4 (H.264) avec WebCodecs : image par image, complet et plus rapide que le temps réel ---------- */
  const CODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.42001f'];
  async function pickCodec(w, h) {
    if (!window.VideoEncoder || !window.VideoFrame) return null;
    for (const codec of CODECS) {
      const cfg = { codec, width: w, height: h, bitrate: 6e6, framerate: FPS, avc: { format: 'avc' } };
      try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg; } catch (e) {}
    }
    return null;
  }

  // Écriture d'un MP4 minimal : une piste vidéo, un seul bloc de données
  function mp4(samples, avcC, w, h, fps) {
    const TS = fps * 1000, DUR = 1000, n = samples.length;
    const u8 = a => new Uint8Array(a);
    const be32 = v => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
    const be16 = v => [(v >>> 8) & 255, v & 255];
    const str = s => [...s].map(c => c.charCodeAt(0));
    const cat = parts => { const len = parts.reduce((s, p) => s + p.length, 0), o = new Uint8Array(len); let k = 0; parts.forEach(p => { o.set(p, k); k += p.length; }); return o; };
    const box = (type, ...parts) => { const body = cat(parts.map(p => p instanceof Uint8Array ? p : u8(p))); return cat([u8(be32(body.length + 8)), u8(str(type)), body]); };
    const full = (type, v, flags, ...parts) => box(type, [v, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255], ...parts);
    const matrix = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000].flatMap(be32);
    const ms = Math.round(n * 1000 / fps);

    const ftyp = box('ftyp', str('isom'), be32(512), str('isomiso2avc1mp41'));
    const dataLen = samples.reduce((s, x) => s + x.data.length, 0);
    const mdatHead = u8([...be32(dataLen + 8), ...str('mdat')]);
    const offset = ftyp.length + 8;

    const avc1 = box('avc1', [0, 0, 0, 0, 0, 0], be16(1), be16(0), be16(0), new Array(12).fill(0), be16(w), be16(h),
      be32(0x00480000), be32(0x00480000), be32(0), be16(1), new Array(32).fill(0), be16(0x18), be16(0xffff), box('avcC', avcC));
    const sync = samples.map((x, i) => x.key ? i + 1 : 0).filter(Boolean);
    const offs = samples.map((x, i) => x.pts - i * DUR);
    const stbl = box('stbl',
      full('stsd', 0, 0, be32(1), avc1),
      full('stts', 0, 0, be32(1), be32(n), be32(DUR)),
      ...(offs.some(Boolean) ? [full('ctts', 1, 0, be32(n), ...offs.map(o => [...be32(1), ...be32(o)]))] : []),
      full('stss', 0, 0, be32(sync.length), ...sync.map(be32)),
      full('stsc', 0, 0, be32(1), be32(1), be32(n), be32(1)),
      full('stsz', 0, 0, be32(0), be32(n), ...samples.map(x => be32(x.data.length))),
      full('stco', 0, 0, be32(1), be32(offset)));
    const minf = box('minf', full('vmhd', 0, 1, [0, 0, 0, 0, 0, 0, 0, 0]),
      box('dinf', full('dref', 0, 0, be32(1), full('url ', 0, 1))), stbl);
    const mdia = box('mdia',
      full('mdhd', 0, 0, be32(0), be32(0), be32(TS), be32(n * DUR), be16(0x55c4), be16(0)),
      full('hdlr', 0, 0, be32(0), str('vide'), new Array(12).fill(0), str('Video'), [0]), minf);
    const trak = box('trak', full('tkhd', 0, 3, be32(0), be32(0), be32(1), be32(0), be32(ms), new Array(8).fill(0),
      be16(0), be16(0), be16(0), be16(0), matrix, be32(w << 16), be32(h << 16)), mdia);
    const moov = box('moov', full('mvhd', 0, 0, be32(0), be32(0), be32(1000), be32(ms), be32(0x00010000), be16(0x0100),
      new Array(10).fill(0), matrix, new Array(24).fill(0), be32(2)), trak);
    return new Blob([ftyp, mdatHead, ...samples.map(x => x.data), moov], { type: 'video/mp4' });
  }

  async function encodeMp4(plan, A, cfg, onProgress) {
    const cv = document.createElement('canvas'); cv.width = cfg.width; cv.height = cfg.height;
    const ctx = cv.getContext('2d');
    const samples = []; let avcC = null, failure = null;
    const enc = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description && !avcC) avcC = new Uint8Array(meta.decoderConfig.description);
        const data = new Uint8Array(chunk.byteLength); chunk.copyTo(data);
        samples.push({ data, key: chunk.type === 'key', pts: Math.round(chunk.timestamp * FPS / 1000) });
      },
      error: e => { failure = e; },
    });
    enc.configure(cfg);
    const N = Math.ceil(plan.total * FPS / 1000) + 1;
    let cancelled = false;
    busy = { cancel() { cancelled = true; } };
    for (let i = 0; i < N; i++) {
      if (cancelled || failure) break;
      const t = Math.min(plan.total, i * 1000 / FPS), e = plan.eval(t);
      frame(ctx, A, e.v, { label: e.label, note: e.note, progress: t / plan.total });
      const vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      enc.encode(vf, { keyFrame: i % (FPS * 2) === 0 });
      vf.close();
      onProgress && onProgress(i / N);
      // Laisse respirer l'encodeur et la page
      while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
      if (i % 10 === 0) await new Promise(r => setTimeout(r, 0));
    }
    if (!cancelled && !failure) await enc.flush();
    enc.close();
    if (cancelled) return null;
    if (failure || !avcC || !samples.length) throw failure || new Error('encode');
    return mp4(samples, avcC, cfg.width, cfg.height, FPS);
  }

  async function makeVideo(onProgress) {
    const plan = schedule();
    if (!plan) throw new Error('empty');
    const cfg = await pickCodec(CW, CH) || await pickCodec(VW, Math.round(CH * VW / CW));
    if (cfg) {
      const A = await assets();
      try {
        const blob = await encodeMp4(plan, A, cfg, onProgress);
        busy = null;
        return blob && { blob, name: `${slug(S.name)}.mp4`, ext: 'mp4' };
      } catch (e) { busy = null; console.warn('[tactique] WebCodecs indisponible, enregistrement en temps réel', e); }
    }
    return recordVideo(onProgress);
  }

  // Secours : enregistrement en temps réel (navigateurs sans WebCodecs)
  async function recordVideo(onProgress) {
    const type = pickType();
    if (!type) throw new Error('nosupport');
    const plan = schedule();
    if (!plan) throw new Error('empty');
    const A = await assets();
    // 720 × 1280 : assez net pour un téléphone, et l'encodeur suit le temps réel
    const cv = document.createElement('canvas'); cv.width = VW; cv.height = Math.round(CH * VW / CW);
    const ctx = cv.getContext('2d');
    frame(ctx, A, plan.eval(0).v, { label: plan.eval(0).label, note: plan.eval(0).note, progress: 0 });
    // Capture manuelle : une image est envoyée à chaque dessin, sans dépendre du rafraîchissement de la page
    const stream = cv.captureStream(0), track = stream.getVideoTracks()[0];
    const push = () => { if (track.requestFrame) track.requestFrame(); };
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5e6 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise((res, rej) => { rec.onstop = res; rec.onerror = e => rej(e.error || e); });
    let cancelled = false, raf = 0;
    busy = { cancel() { cancelled = true; cancelAnimationFrame(raf); clearInterval(raf); if (rec.state !== 'inactive') rec.stop(); } };
    rec.start(250);
    const t0 = performance.now();
    await new Promise(res => {
      // setInterval plutôt que requestAnimationFrame : continue même si l'onglet passe en arrière-plan
      raf = setInterval(() => {
        if (cancelled) { clearInterval(raf); res(); return; }
        const t = Math.min(plan.total, performance.now() - t0), e = plan.eval(t);
        frame(ctx, A, e.v, { label: e.label, note: e.note, progress: t / plan.total });
        push();
        onProgress && onProgress(t / plan.total);
        if (t >= plan.total) { clearInterval(raf); setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); res(); }, 200); }
      }, 1000 / FPS);
    });
    await done;
    stream.getTracks().forEach(t => t.stop());
    busy = null;
    if (cancelled) return null;
    const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm';
    return { blob: new Blob(chunks, { type: type.split(';')[0] }), name: `${slug(S.name)}.${ext}`, ext };
  }

  async function makeImage() {
    const A = await assets();
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
    const v = { home: S.home, opp: S.opp, ball: S.ball, arrows: S.arrows };
    frame(cv.getContext('2d'), A, v, { label: ui.step >= 0 ? `Étape ${ui.step + 1}` : '', note: ui.step >= 0 && S.frames[ui.step] ? S.frames[ui.step].note : '' });
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    return { blob, name: `${slug(S.name)}.png` };
  }

  /* ---------- Fichier de tactique ---------- */
  function tacticFile() {
    const data = {}; PICK.forEach(k => { data[k] = structuredClone(S[k]); });
    const roster = S.roster.filter(p => S.lineup.includes(p.id));
    const json = JSON.stringify({ app: 'tableau-tactique', v: 1, team: S.team, roster, data }, null, 1);
    return { blob: new Blob([json], { type: 'application/json' }), name: `${slug(S.name)}.tactique.json` };
  }
  async function importFile(file) {
    let f;
    try { f = JSON.parse(await file.text()); } catch (e) { return 'Ce fichier ne peut pas être lu.'; }
    const d = f && f.app === 'tableau-tactique' && f.data;
    if (!d || !Array.isArray(d.home) || !Array.isArray(d.lineup) || !FORMATIONS[d.fmt]) return "Ce fichier n'est pas une tactique de cette application.";
    stop(); before();
    PICK.forEach(k => { if (d[k] !== undefined) S[k] = structuredClone(d[k]); });
    if (!d.customF) delete S.customF;
    // Formation personnalisée du fichier : ajoutée à « Mes formations » si elle n'y est pas
    else if (!CUSTOM.some(c => c.name === d.customF.name && c.fmt === d.customF.fmt)) { CUSTOM.push(structuredClone(d.customF)); saveCustom(); }
    S.arrows = S.arrows || []; S.frames = S.frames || []; S.opp = S.opp || mirror(layout(S.formation));
    // Ajoute les joueurs du fichier qui n'existent pas encore dans l'effectif
    (f.roster || []).forEach(p => {
      if (!p || !p.id || S.roster.some(x => x.id === p.id)) return;
      S.roster.push({ id: String(p.id), name: String(p.name || 'Joueur'), num: String(p.num ?? ''), pos: String(p.pos || '') });
    });
    S.lineup = S.lineup.map(id => S.roster.some(p => p.id === id) ? id : null);
    ui.step = -1;
    emit('all');
    return `Tactique « ${S.name} » importée. Enregistrez-la dans l'onglet Tactiques pour la garder.`;
  }

  /* ---------- Fenêtre Partager ---------- */
  // Le lien est placé dans la fenêtre : quand elle est ouverte en modal, le reste de la page est inerte
  // et Safari sur iPhone ignorait le clic sur un lien ajouté dans <body>.
  function download(blob, name) {
    const a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = name; a.rel = 'noopener'; a.hidden = true;
    (dlg && dlg.open ? dlg : document.body).appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  // Partage natif (feuille de partage du téléphone) : renvoie 'ok', 'abort' ou 'no'
  async function share(blob, name) {
    try {
      const file = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: S.name }); return 'ok'; }
    } catch (e) { if (e.name === 'AbortError') return 'abort'; }
    return 'no';
  }
  const canShareFiles = () => {
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.mp4', { type: 'video/mp4' })] })); } catch (e) { return false; }
  };
  // iPhone et iPad : on enregistre par la feuille de partage (« Enregistrer la vidéo » met la vidéo dans Photos).
  // Android : la feuille de partage n'a pas d'option « Enregistrer », on télécharge donc directement
  // (la vidéo va dans Téléchargements et apparaît dans la Galerie). Le partage reste en second bouton.
  const UA = navigator.userAgent;
  const IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ANDROID = /Android/i.test(UA);
  // Navigateur intégré d'une application (WhatsApp, Facebook, Instagram…) : les téléchargements y sont souvent bloqués
  const IN_APP = /; wv\)|FBAN|FBAV|FB_IAB|Instagram|Messenger|WhatsApp|Snapchat|TikTok|musical_ly|Line\/|GSA\//i.test(UA);
  const touchSave = () => (IOS || (ANDROID && IN_APP)) && canShareFiles();
  const DL_MSG = IOS ? 'Vidéo téléchargée : elle est dans l\'app Fichiers, dossier Téléchargements.'
    : ANDROID ? 'Vidéo téléchargée : elle est dans Téléchargements et dans la Galerie (album Download). Rien ne s\'est passé ? Ouvrez la page dans Chrome.'
    : 'Vidéo téléchargée.';
  const IN_APP_MSG = 'Vous êtes dans le navigateur d\'une application : le téléchargement peut y être bloqué. Ouvrez la page dans Chrome ou Safari (menu ⋮ ou ⋯, « Ouvrir dans le navigateur »).';
  async function saveOut(blob, name, what) {
    if (touchSave()) {
      const r = await share(blob, name);
      if (r === 'ok') { say(what === 'video' ? 'Vidéo envoyée. Pour la garder dans la galerie, choisissez « Enregistrer la vidéo » dans le menu.' : 'C\'est fait.'); return; }
      if (r === 'abort') { say(what === 'video' ? 'Dans le menu de partage, « Enregistrer la vidéo » la met dans la galerie.' : ''); return; }
    }
    download(blob, name);
    say(what === 'video' ? DL_MSG
      : what === 'img' ? (ANDROID ? 'Image téléchargée : elle est dans Téléchargements et dans la Galerie.' : 'Image téléchargée.')
      : 'Fichier téléchargé. Votre coéquipier l\'ouvre avec « Importer un fichier ».', false);
    if (IN_APP) setTimeout(() => say(IN_APP_MSG, true), 2500);
  }
  function say(t, err) { const m = dlg.querySelector('.sh-msg'); m.textContent = t; m.classList.toggle('err', !!err); }

  function resetResult() {
    if (lastUrl) URL.revokeObjectURL(lastUrl);
    lastUrl = null; lastBlob = null;
    dlg.querySelector('.sh-result').hidden = true;
    dlg.querySelector('.sh-result video').removeAttribute('src');
  }
  function refresh() {
    const ok = canPlay(), type = window.VideoEncoder ? 'video/mp4' : pickType();
    const vb = dlg.querySelector('[data-x=video]');
    vb.disabled = !ok || !type || !!busy;
    dlg.querySelector('.sh-vnote').textContent = !type ? "Ce navigateur ne sait pas créer de vidéo. Essayez avec Chrome ou Edge à jour."
      : !ok ? 'Tracez des courses ou des passes, ou ajoutez des étapes, pour créer une vidéo.'
      : `Toute la séquence, à la vitesse choisie (${$('#speed').textContent.trim()}). Format ${type.startsWith('video/mp4') ? 'MP4' : 'WebM'}, vertical pour téléphone.`;
  }

  function open() {
    if (ui.playing) stop();
    resetResult(); say('');
    dlg.querySelector('.sh-prog').hidden = true;
    refresh();
    dlg.showModal();
  }

  async function onVideo() {
    resetResult();
    const prog = dlg.querySelector('.sh-prog'), bar = prog.querySelector('i'), txt = prog.querySelector('span');
    prog.hidden = false; bar.style.width = '0%'; txt.textContent = 'Création de la vidéo…';
    say('Gardez cette fenêtre ouverte pendant la création.');
    dlg.querySelectorAll('.sh-opts button').forEach(b => { b.disabled = true; });
    try {
      const r = await makeVideo(p => { bar.style.width = Math.round(p * 100) + '%'; txt.textContent = `Création de la vidéo… ${Math.round(p * 100)} %`; });
      prog.hidden = true;
      if (!r) { say('Création annulée.'); return; }
      lastBlob = r.blob; lastName = r.name; lastUrl = URL.createObjectURL(r.blob);
      const res = dlg.querySelector('.sh-result');
      res.querySelector('video').src = lastUrl;
      // Téléphone : le bouton principal ouvre la feuille de partage pour enregistrer dans la galerie
      const ts = touchSave();
      res.querySelector('[data-x=dl]').textContent = ts ? 'Enregistrer dans la galerie' : 'Télécharger la vidéo';
      const sb = res.querySelector('[data-x=share]');
      sb.hidden = !canShareFiles(); sb.textContent = ts ? 'Télécharger le fichier' : ANDROID ? 'Partager (WhatsApp…)' : 'Partager…'; sb.dataset.mode = ts ? 'file' : 'share';
      res.hidden = false;
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      res.querySelector('video').play().catch(() => {});
      if (IN_APP && !canShareFiles()) say(IN_APP_MSG, true);
      else say(r.ext === 'mp4' ? 'Vidéo prête.' : 'Vidéo prête (WebM). Certaines messageries préfèrent le MP4 : utilisez Chrome ou Edge à jour pour l\'obtenir.');
    } catch (e) {
      prog.hidden = true;
      say(e.message === 'empty' ? 'Rien à animer pour l\'instant.' : 'La vidéo n\'a pas pu être créée. Si le maillot utilise une image importée, essayez avec un motif.', true);
    } finally {
      busy = null;
      dlg.querySelectorAll('.sh-opts button').forEach(b => { b.disabled = false; });
      refresh();
    }
  }

  function mount() {
    dlg = $('#share');
    $('#shareBtn').addEventListener('click', open);
    dlg.addEventListener('close', () => { if (busy) busy.cancel(); resetResult(); });
    dlg.addEventListener('click', async e => {
      if (e.target === dlg) { dlg.close(); return; }
      const b = e.target.closest('[data-x]'); if (!b) return;
      switch (b.dataset.x) {
        case 'close': dlg.close(); break;
        case 'video': onVideo(); break;
        case 'cancel': if (busy) busy.cancel(); break;
        case 'dl': if (lastBlob) saveOut(lastBlob, lastName, 'video'); break;
        case 'share':
          if (!lastBlob) break;
          if (b.dataset.mode === 'file') { download(lastBlob, lastName); say(DL_MSG); break; }
          if ((await share(lastBlob, lastName)) === 'no') say('Le partage direct n\'est pas disponible ici : téléchargez la vidéo puis envoyez-la.', true);
          break;
        case 'img': {
          let r;
          try { r = await makeImage(); } catch (err) { say('L\'image n\'a pas pu être créée.', true); break; }
          saveOut(r.blob, r.name, 'img');
          break;
        }
        case 'json': { const r = tacticFile(); saveOut(r.blob, r.name, 'json'); break; }
      }
    });
    dlg.querySelector('[data-x=import]').addEventListener('change', async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      const m = await importFile(f);
      say(m, !m.startsWith('Tactique'));
      refresh();
    });
  }

  return { mount, makeVideo, makeImage, tacticFile, importFile, schedule };
})();
