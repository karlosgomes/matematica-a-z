/* =====================================================================
   Problema 19 — As quatro rodas
   (imagem de um problema em inglês, de origem desconhecida, enviada pelo utilizador; pedido de 2026-12-11)
   Rodas A, B, C, D de raios 1, 5, 2 e 3 cm, encostadas e sem escorregar; D dá 1 volta por segundo.
   Os pontos de contacto percorrem arcos iguais ⇒ raio × voltas por segundo é igual em todas:
   3 × 1 = 2 × 1,5 = 5 × 0,6 = 1 × f_A ⇒ f_A = 3 voltas/s (os raios de B e C não contam).
   19.2: ω_D = 2π rad/s, ω_A = 6π rad/s. 19.3: sentidos alternados (A ↻, B ↺, C ↻, D ↺): A e D em sentidos contrários.
   19.4: marca de A no ponto mais alto em t = 0: h(t) = cos(6πt) (amplitude 1 cm, período 1/3 s).
   Cursores: voltas/s de D e raio de B (A não muda). Animação escondida ao abrir, resposta só com «Mostrar a solução».
   ===================================================================== */
SKETCHES['trig-p19'] = function (p, controlos) {
	const W = 920, H = 600;
	const NOMES = ['A', 'B', 'C', 'D'];
	const SENTIDO = [1, -1, 1, -1];                          // +1: sentido dos ponteiros do relógio (no ecrã)
	const ANG = [35.5, -29.7, 30].map(a => a * Math.PI / 180); // direção centro → centro seguinte (y para cima)
	const COR = {
		fundo: [[219, 234, 254], [226, 232, 240], [220, 252, 231], [254, 243, 199]],
		borda: [[29, 78, 216], [71, 85, 105], [5, 150, 105], [180, 83, 9]],
		marca: [220, 38, 38], aux: [5, 150, 105], texto: [30, 41, 59], cinza: [100, 116, 139], grelha: [226, 232, 240]
	};
	const ZONA = { x0: 20, x1: 900, y0: 200, y1: 530 };       // onde cabem as rodas
	const GR = { x0: 600, x1: 895, y0: 22, y1: 172, tmax: 1 }; // gráfico de h (19.4)

	let t = 0, aAnimar = false, al = 0;
	let slF, slB, btPlay, cxLenta, cxContar, cxSol, itens = [];
	const botoes = {};

	p.setup = function () {
		p.createCanvas(W, H);
		p.textFont('Source Sans Pro');
		slF = UT.slider(p, controlos, 'voltas/s de D', 0.5, 2, 1, 0.5);
		slB = UT.slider(p, controlos, 'raio de B (cm)', 2, 8, 5, 1);
		UT.quebra(p, controlos);
		btPlay = UT.botao(p, controlos, '▶ Rodar', () => { aAnimar ? parar() : (aAnimar = true, btPlay.html('⏸ Pausa')); });
		UT.botao(p, controlos, 't = 0', () => { parar(); t = 0; }, 'atalho');
		cxLenta = UT.caixa(p, controlos, 'Câmara lenta (×¼)', true);
		cxContar = UT.caixa(p, controlos, 'Contar as voltas', false);
		UT.quebra(p, controlos);
		for (const a of [1, 2, 3, 4]) {
			botoes[a] = UT.botao(p, controlos, `19.${a}`, () => { escolher(al === a ? 0 : a); if (al === 4) { parar(); t = 0; } }, 'atalho');
		}
		UT.quebra(p, controlos);
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		itens = [...controlos.closest('section').querySelectorAll('ul.condicoes li')];
		escolher(0);
	};

	function parar() { aAnimar = false; btPlay.html('▶ Rodar'); }
	// a alínea escolhida: botão azul (os outros claros) e destaque no enunciado
	function escolher(a) {
		al = a;
		Object.entries(botoes).forEach(([k, b]) => +k === al ? b.removeClass('atalho') : b.addClass('atalho'));
		itens.forEach((li, i) => { li.classList.toggle('atual', al === i + 1); li.classList.toggle('outra', al !== 0 && al !== i + 1); });
	}

	/* ---------------- valores ---------------- */
	const raios = () => [1, slB.value(), 2, 3];
	const voltas = () => { const r = raios(), fD = slF.value(); return r.map(ri => fD * r[3] / ri); };
	// números sem zeros à direita: 3 → «3», 1,5 → «1,5», 0,6 → «0,6»
	const n = x => UT.fmt(x, 2).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');
	const pi = c => (Math.abs(c - 1) < 1e-9 ? '' : n(c)) + 'π';

	function geometria() {
		const r = raios(), c = [{ x: 0, y: 0 }];
		for (let i = 0; i < 3; i++) {
			const d = r[i] + r[i + 1];
			c.push({ x: c[i].x + d * Math.cos(ANG[i]), y: c[i].y + d * Math.sin(ANG[i]) });
		}
		const xmin = Math.min(...c.map((q, i) => q.x - r[i])), xmax = Math.max(...c.map((q, i) => q.x + r[i]));
		const ymin = Math.min(...c.map((q, i) => q.y - r[i])), ymax = Math.max(...c.map((q, i) => q.y + r[i]));
		const k = Math.min((ZONA.x1 - ZONA.x0) / (xmax - xmin), (ZONA.y1 - ZONA.y0) / (ymax - ymin), 46);
		const ox = (ZONA.x0 + ZONA.x1) / 2 - k * (xmin + xmax) / 2, oy = (ZONA.y0 + ZONA.y1) / 2 + k * (ymin + ymax) / 2;
		return { k, r, c: c.map(q => ({ x: ox + k * q.x, y: oy - k * q.y })) };
	}

	p.draw = function () {
		if (aAnimar) t += (cxLenta.checked() ? 0.25 : 1) * p.deltaTime / 1000;
		p.background(255);
		const G = geometria(), f = voltas();
		if (al === 4) grafico(f[0]);
		for (let i = 0; i < 4; i++) roda(G, f, i);
		if (cxSol.checked() && al === 1) contactos(G, f);
		if (al === 3) setas(G);
		if (al === 4) alturaA(G, f[0]);
		textos(f);
	};

	/* ---------------- desenho ---------------- */
	function rot(txt, x, y, cor = COR.texto, tam = 18, ah = p.CENTER, estilo = p.BOLD) {
		p.stroke(255); p.strokeWeight(5); p.strokeJoin(p.ROUND);
		p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	const angulo = (f, i) => SENTIDO[i] * 2 * Math.PI * f[i] * t;   // a partir do ponto mais alto
	const naBorda = (G, i, a, extra = 0) => {
		const R = G.r[i] * G.k + extra;
		return { x: G.c[i].x + R * Math.sin(a), y: G.c[i].y - R * Math.cos(a) };
	};

	function roda(G, f, i) {
		const { x, y } = G.c[i], R = G.r[i] * G.k, a = angulo(f, i);
		p.fill(...COR.fundo[i]); p.stroke(...COR.borda[i]); p.strokeWeight(3); p.circle(x, y, 2 * R);
		p.strokeWeight(1.5); p.stroke(...COR.borda[i], 150);           // raios, para se ver a roda girar
		for (let k = 0; k < 6; k++) { const q = naBorda(G, i, a + k * Math.PI / 3, -3); p.line(x, y, q.x, q.y); }
		p.noStroke(); p.fill(...COR.borda[i]); p.circle(x, y, 7);
		const m = naBorda(G, i, a, -2);
		p.fill(...COR.marca); p.stroke(255); p.strokeWeight(2); p.circle(m.x, m.y, 13);
		// nome e raio por baixo
		rot(NOMES[i], x, y + R + 18, COR.borda[i], 22);
		rot(`r = ${n(G.r[i])} cm`, x, y + R + 38, COR.cinza, 14, p.CENTER, p.NORMAL);
		if (i === 3) rot(`${n(f[3])} volta${f[3] === 1 ? '' : 's'}/s`, x + R + 6, y - R + 6, COR.borda[3], 17, p.LEFT);
		if (cxContar.checked()) rot(`${n(Math.floor(f[i] * t * 10) / 10)} volta${Math.floor(f[i] * t * 10) === 10 ? '' : 's'}`, x, y + Math.min(R / 2, 30), COR.texto, 15);
	}

	function contactos(G) {        // 19.1: os pontos de contacto percorrem arcos iguais
		for (let i = 0; i < 3; i++) {
			const a = G.c[i], b = G.c[i + 1], s = G.r[i] / (G.r[i] + G.r[i + 1]);
			const x = a.x + s * (b.x - a.x), y = a.y + s * (b.y - a.y);
			p.noStroke(); p.fill(...COR.aux); p.circle(x, y, 14);
		}
	}

	function setas(G) {            // 19.3: o sentido de cada roda (a de A é dada; as outras só com a solução)
		for (let i = 0; i < 4; i++) {
			if (i > 0 && !cxSol.checked()) continue;
			const { x, y } = G.c[i], R = G.r[i] * G.k + 12, s = SENTIDO[i];
			const a0 = -Math.PI / 2 - s * 0.55, a1 = -Math.PI / 2 + s * 0.55;  // à volta do ponto mais alto
			p.noFill(); p.stroke(...COR.borda[i]); p.strokeWeight(3);
			p.arc(x, y, 2 * R, 2 * R, Math.min(a0, a1), Math.max(a0, a1));
			const px = x + R * Math.cos(a1), py = y + R * Math.sin(a1);
			const tx = -s * Math.sin(a1), ty = s * Math.cos(a1);             // tangente no sentido do movimento
			p.noStroke(); p.fill(...COR.borda[i]);
			p.triangle(px + 11 * tx, py + 11 * ty, px - 7 * ty, py + 7 * tx, px + 7 * ty, py - 7 * tx);
			if (cxSol.checked()) rot(s > 0 ? '↻' : '↺', x, y - R - 16, COR.borda[i], 24);
		}
	}

	function alturaA(G, fA) {      // 19.4: a roda A ampliada, com a altura h da marca em relação ao centro
		const a = angulo([fA], 0), R = 58, c = { x: 478, y: 108 };
		const m = { x: c.x + R * Math.sin(a), y: c.y - R * Math.cos(a) };
		p.fill(...COR.fundo[0]); p.stroke(...COR.borda[0]); p.strokeWeight(3); p.circle(c.x, c.y, 2 * R);
		p.stroke(...COR.cinza); p.strokeWeight(1); p.drawingContext.setLineDash([4, 4]);
		p.line(c.x - R - 14, c.y, c.x + R + 14, c.y); p.drawingContext.setLineDash([]);
		p.stroke(...COR.marca); p.strokeWeight(4); p.line(m.x, c.y, m.x, m.y);
		p.noStroke(); p.fill(...COR.borda[0]); p.circle(c.x, c.y, 7);
		p.fill(...COR.marca); p.stroke(255); p.strokeWeight(2); p.circle(m.x, m.y, 14);
		rot('h', m.x + (Math.sin(a) > 0 ? 12 : -12), (m.y + c.y) / 2, COR.marca, 18, Math.sin(a) > 0 ? p.LEFT : p.RIGHT);
		rot('roda A (ampliada)', c.x, c.y + R + 16, COR.borda[0], 14, p.CENTER, p.NORMAL);
		if (t <= GR.tmax) {
			p.stroke(...COR.marca, 110); p.strokeWeight(1); p.drawingContext.setLineDash([3, 5]);
			p.line(m.x, m.y, gx(t), gy(Math.cos(2 * Math.PI * fA * t))); p.drawingContext.setLineDash([]);
		}
	}
	const gy = h => (GR.y0 + GR.y1) / 2 - h * (GR.y1 - GR.y0) / 2 * 0.85;
	const gx = ti => GR.x0 + (GR.x1 - GR.x0) * ti / GR.tmax;

	function grafico(fA) {
		const h = ti => Math.cos(2 * Math.PI * fA * ti);
		p.stroke(...COR.grelha); p.strokeWeight(1);
		for (const v of [-1, 1]) p.line(GR.x0, gy(v), GR.x1, gy(v));
		p.stroke(...COR.texto); p.strokeWeight(1.5);
		p.line(GR.x0, gy(0), GR.x1 + 8, gy(0)); p.line(GR.x0, GR.y1, GR.x0, GR.y0 - 4);
		p.noStroke(); p.fill(...COR.texto); p.textSize(13); p.textStyle(p.NORMAL);
		p.textAlign(p.RIGHT, p.CENTER); for (const v of [-1, 1]) p.text(v, GR.x0 - 5, gy(v));
		p.textAlign(p.CENTER, p.TOP); for (const ti of [0.5, 1]) p.text(UT.fmt(ti, 1).replace(',0', ''), gx(ti), gy(0) + 4);
		rot('t (s)', GR.x1 + 8, gy(0) - 14, COR.texto, 14, p.RIGHT, p.NORMAL);
		rot('h (cm)', GR.x0 + 6, GR.y0 - 6, COR.texto, 14, p.LEFT, p.NORMAL);
		p.noFill();
		if (cxSol.checked()) {     // a curva toda
			p.stroke(...COR.marca, 80); p.strokeWeight(2);
			p.beginShape(); for (let ti = 0; ti <= GR.tmax + 1e-9; ti += 0.002) p.vertex(gx(ti), gy(h(ti))); p.endShape();
		}
		p.stroke(...COR.marca); p.strokeWeight(3);    // o rasto até ao instante t
		const tf = Math.min(t, GR.tmax);
		p.beginShape(); for (let ti = 0; ti < tf; ti += 0.002) p.vertex(gx(ti), gy(h(ti))); p.vertex(gx(tf), gy(h(tf))); p.endShape();
		if (t <= GR.tmax) { p.noStroke(); p.fill(...COR.marca); p.circle(gx(t), gy(h(t)), 10); }
	}

	function textos(f) {
		const linha = (txt, i, cor = COR.texto, est = p.NORMAL) => {
			p.noStroke(); p.fill(...cor); p.textSize(17); p.textStyle(est); p.textAlign(p.LEFT, p.CENTER); p.text(txt, 20, 48 + 23 * i);
		};
		p.noStroke(); p.fill(...COR.texto); p.textSize(19); p.textStyle(p.BOLD); p.textAlign(p.LEFT, p.CENTER);
		p.text(`t = ${UT.fmt(t, 2)} s`, 20, 20);
		if (!cxSol.checked()) return;
		const r = raios(), [fA, fB, fC, fD] = f;
		let L = [];
		if (al === 0) L = [['Escolhe uma alínea.', COR.cinza]];
		const v = 2 * fD * r[3];                         // velocidade da borda, em π cm/s
		if (al === 1) L = [
			['f = frequência (voltas por segundo). Em cada volta, um ponto da borda percorre'],
			['o perímetro 2πr; por isso, a velocidade linear da borda é  v = 2πr × f.'],
			[`v(D) = 2π × ${n(r[3])} × ${n(fD)} = ${pi(v)} cm/s`],
			[`Sem escorregar, a borda de todas as rodas anda a ${pi(v)} cm/s (contactos a verde):`],
			[`v(A) = 2π × ${n(r[0])} × f(A) = ${pi(v)}  ⇔  f(A) = ${n(fA)} voltas por segundo`, COR.aux, p.BOLD],
			['(os raios de B e C não contam: experimenta mudar o raio de B)']];
		if (al === 2) L = [
			['Uma volta são 2π radianos:  ω = 2π × f.'],
			[`ω(D) = 2π × ${n(fD)} = ${pi(2 * fD)} rad/s;   ω(A) = 2π × ${n(fA)} = ${pi(2 * fA)} rad/s`, COR.aux, p.BOLD],
			['Na mesma roda, ω é igual em todos os pontos; v = ω × r cresce com a distância ao centro.'],
			[`Entre rodas encostadas, v é igual (${pi(v)} cm/s) ⇒ ω = v / r: a roda mais pequena gira mais depressa.`]];
		if (al === 3) L = [
			['Duas rodas encostadas giram em sentidos contrários:'],
			['A ↻,  B ↺,  C ↻,  D ↺.'],
			['A e D giram em sentidos contrários (há 3 contactos).', COR.aux, p.BOLD]];
		if (al === 4) L = [
			[`A dá ${n(fA)} voltas/s: período 1/${n(fA)} s, ω = ${pi(2 * fA)} rad/s.`],
			['Amplitude = raio = 1 cm; h(0) = 1 (ponto mais alto).'],
			[`h(t) = cos(${pi(2 * fA)}t)`, COR.aux, p.BOLD],
			['(o sentido não importa: cos(−x) = cos x)']];
		L.forEach(([txt, cor, est], i) => linha(txt, i, cor, est));
	}
};
