/* =====================================================================
   Produto escalar · Problema 19 — um vetor perpendicular a PQ
   (questão 10 de um teste, imagem enviada pelo utilizador; pedido do utilizador, 2026-12-02; nos moldes do Problema 18)
   a(1 − k, k², −1), P(1, 2, 3), Q(4, 1, 2): PQ = (3, −1, −1), a · PQ = 3(1 − k) − k² + 1 = −k² − 3k + 4.
   a ⊥ PQ ⇔ a · PQ = 0 (a nunca é nulo: a 3.ª coordenada é −1) ⇔ k² + 3k − 4 = 0 ⇔ k = 1 ∨ k = −4.
   k = 1: a = (0, 1, −1);  k = −4: a = (5, 16, −1).
   Como a(−4) é muito comprido, o 3D mostra só a DIREÇÃO de a (seta de comprimento fixo, com origem em O) e PQ
   também com origem em O; o ângulo entre os dois fica reto nas soluções.
   À direita, o gráfico de f(k) = a · PQ: arrasta-se o ponto do gráfico (íman em k = −4 e k = 1);
   arrastar o resto do canvas roda a vista (espaco3d.js). Interpretação: R = O + a ∈ β: 3x − y − z = 0 (β ⊥ PQ, passa em O).
   ===================================================================== */
SKETCHES['pe-p19'] = function (p, controlos) {
	const W = 920, H = 600;
	const P = [1, 2, 3], Q = [4, 1, 2], PQ = [3, -1, -1], NPQ = Math.sqrt(11);
	const A = k => [1 - k, k * k, -1], f = k => -k * k - 3 * k + 4;
	const COR = { texto: [30, 41, 59], cinza: [100, 116, 139], eixo: [71, 85, 105], plano: [21, 101, 192], a: [21, 101, 192], pq: [123, 31, 162], curva: [0, 131, 143], verde: [46, 125, 50], laranja: [239, 108, 0] };
	const AZ = 28, EL = 18, LA = 2.4;                       // LA: comprimento das setas de direção
	const E = ESPACO3D(p, { W, H, cx: 255, cy: 330, k: 62, n: PQ, L: 3, az: AZ, el: EL, d: 0 });
	// gráfico de f(k): caixa e escalas
	const G = { x0: 560, x1: 902, y0: 18, y1: 296, k0: -6, k1: 3, f0: -11, f1: 8 };
	const GX = k => G.x0 + 22 + (k - G.k0) / (G.k1 - G.k0) * (G.x1 - G.x0 - 34);
	const GY = v => G.y1 - 16 - (v - G.f0) / (G.f1 - G.f0) * (G.y1 - G.y0 - 30);
	const GK = x => G.k0 + (x - G.x0 - 22) / (G.x1 - G.x0 - 34) * (G.k1 - G.k0);
	let k = -1.5, cxSol, cxInt, arrastoK = false;
	const fmt = x => UT.fmt(x, Math.abs(x - Math.round(x)) < 1e-9 ? 0 : 2).replace('-', '−');

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		cv.style.cursor = 'grab'; cv.style.touchAction = 'none';
		let ultimo = null;
		const local = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const noGrafico = (x, y) => x >= G.x0 && x <= G.x1 && y >= G.y0 && y <= G.y1;
		const kDe = x => {
			const kk = Math.max(-5.6, Math.min(2.6, GK(x)));
			for (const s of [-4, 1]) if (Math.abs(kk - s) < 0.15) return s;   // íman nas soluções
			return Math.round(kk * 10) / 10;
		};
		cv.addEventListener('pointerdown', e => {
			const [x, y] = local(e);
			arrastoK = noGrafico(x, y);
			if (arrastoK) k = kDe(x);
			ultimo = [e.clientX, e.clientY];
			cv.setPointerCapture(e.pointerId); cv.style.cursor = arrastoK ? 'ew-resize' : 'grabbing'; e.stopPropagation(); e.preventDefault();
		});
		cv.addEventListener('pointermove', e => {
			const [x, y] = local(e);
			if (!ultimo) { cv.style.cursor = noGrafico(x, y) ? 'ew-resize' : 'grab'; return; }
			if (arrastoK) { k = kDe(x); return; }
			const esc = (window.Reveal && Reveal.getScale && Reveal.getScale()) || 1;
			E.az -= (e.clientX - ultimo[0]) / esc * 0.4; E.el = Math.max(-60, Math.min(80, E.el + (e.clientY - ultimo[1]) / esc * 0.4));
			ultimo = [e.clientX, e.clientY];
		});
		const fim = () => { ultimo = null; arrastoK = false; cv.style.cursor = 'grab'; };
		cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
		['touchstart', 'touchmove', 'mousedown'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));

		p.createSpan('Arrasta o ponto do gráfico (muda k), ou o fundo para rodar a vista ·').parent(controlos).addClass('dica-arrastar');
		UT.botao(p, controlos, 'Vista inicial', () => { E.az = AZ; E.el = EL; }, 'atalho');
		UT.quebra(p, controlos);
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxInt = UT.caixa(p, controlos, 'Interpretação geométrica', false);
		cxSol.changed(() => { if (cxSol.checked()) cxInt.checked(false); });
		cxInt.changed(() => { if (cxInt.checked()) cxSol.checked(false); });
	};

	const ponto = (X, nome, cor, dx, dy, coord, r = 10) => {
		const q = E.pr(X);
		p.noStroke(); p.fill(...cor); p.circle(q.x, q.y, r);
		if (nome) E.rot(nome, q.x + dx, q.y + dy, cor, 21, p.CENTER, p.ITALIC);
		if (coord) E.rot(coord, q.x + dx, q.y + dy + 19, COR.cinza, 14, p.CENTER, p.NORMAL);
	};

	function grafico(v, corV, sol) {
		p.fill(255, 245); p.stroke(226, 232, 240); p.strokeWeight(1.5); p.rect(G.x0, G.y0, G.x1 - G.x0, G.y1 - G.y0, 10);
		// grelha e eixos
		p.strokeWeight(1);
		for (let i = G.k0; i <= G.k1; i++) { p.stroke(236, 240, 245); p.line(GX(i), GY(G.f0), GX(i), GY(G.f1)); }
		for (let j = -10; j <= 8; j += 2) { p.stroke(236, 240, 245); p.line(GX(G.k0), GY(j), GX(G.k1), GY(j)); }
		p.stroke(...COR.eixo, 170); p.strokeWeight(1.4);
		p.line(GX(G.k0), GY(0), GX(G.k1), GY(0)); p.line(GX(0), GY(G.f0), GX(0), GY(G.f1));
		p.noStroke(); p.fill(...COR.cinza); p.textSize(13); p.textStyle(p.NORMAL); p.textAlign(p.CENTER, p.TOP);
		for (const i of [-5, -4, -3, -2, -1, 1, 2]) p.text(String(i).replace('-', '−'), GX(i), GY(0) + 4);
		p.textAlign(p.RIGHT, p.CENTER);
		for (const j of [-8, -4, 4]) p.text(String(j).replace('-', '−'), GX(0) - 5, GY(j));
		E.rot('k', GX(G.k1) - 4, GY(0) - 14, COR.eixo, 17, p.CENTER, p.ITALIC);
		E.linha([['a', COR.a, p.BOLDITALIC, true], [' · ', COR.texto], ['PQ', COR.pq, p.BOLDITALIC, true]], GX(0) + 8, GY(G.f1) + 4, 16);
		// a curva f(k) = −k² − 3k + 4
		p.noFill(); p.stroke(...COR.curva); p.strokeWeight(2.4); p.beginShape();
		for (let kk = -5.6; kk <= 2.6 + 1e-9; kk += 0.05) p.vertex(GX(kk), GY(f(kk)));
		p.endShape();
		if (sol) for (const s of [-4, 1]) {
			p.noStroke(); p.fill(...COR.verde); p.circle(GX(s), GY(0), 11);
			E.rot('k = ' + String(s).replace('-', '−'), GX(s), GY(0) + 34, COR.verde, 16, p.CENTER, p.BOLD);
		}
		// o ponto que se arrasta
		p.stroke(...corV, 120); p.strokeWeight(1.2); p.drawingContext.setLineDash([4, 4]);
		p.line(GX(k), GY(0), GX(k), GY(v)); p.drawingContext.setLineDash([]);
		p.stroke(255); p.strokeWeight(3); p.fill(...corV); p.circle(GX(k), GY(v), 17);
	}

	// Interpretação geométrica, em vista afastada (escala 1:5, eixos de −20 a 20): R = O + a percorre a parábola
	// (1 − k, k², −1) no plano z = −1 e a ⊥ PQ ⇔ R ∈ β: 3x − y − z = 0 (passa em O, ⊥ PQ)
	const SIG = 0.2, S5 = X => E.mul(X, SIG);
	function interpretacao(a, zero) {
		E.L = 3.7;                                   // β com ±18,5 (em unidades reais)
		E.desenharPlano(COR.plano, 34);
		{ const c = E.pr(E.add(E.mul(E.e1, 3.4), E.mul(E.e2, -3.4))); E.rot('β', c.x, c.y, COR.plano, 26, p.CENTER, p.ITALIC); }
		E.eixos(4.4, COR.eixo);
		for (const v of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const q = E.pr(E.mul(v, 4)); E.rot('20', q.x + 12, q.y + 12, COR.cinza, 14, p.CENTER, p.NORMAL); }
		// a parábola de R
		for (let kk = -5.6; kk < 2.6 - 1e-9; kk += 0.05) E.seg(S5(A(kk)), S5(A(Math.min(kk + 0.05, 2.6))), COR.curva, 2, 220);
		// PQ com origem em O (normal a β), aumentado para se ver
		E.seta([0, 0, 0], E.mul(E.unit(PQ), 1.3), COR.pq, 2.6);
		{ const q = E.pr(E.mul(E.unit(PQ), 1.45)); E.nomeVetor('PQ', q.x + 8, q.y + 6, COR.pq, 18); }
		// os dois pontos da parábola que estão em β
		for (const [s, txt, dx, dy] of [[1, 'R(0, 1, −1)', 40, 24], [-4, 'R(5, 16, −1)', 0, 26]]) {
			const q = E.pr(S5(A(s)));
			p.noStroke(); p.fill(...COR.verde); p.circle(q.x, q.y, 11);
			E.rot(txt, q.x + dx, q.y + dy, COR.verde, 15, p.CENTER, p.BOLD);
		}
		// a = OR e o ponto R atual
		const Rk = S5(a);
		E.seta([0, 0, 0], Rk, COR.a, 3.2);
		{ const m = E.pr(E.mul(Rk, 0.55)); E.nomeVetor('a', m.x - 14, m.y - 14, COR.a, 21); }
		{ const q = E.pr(Rk); p.stroke(255); p.strokeWeight(3); p.fill(...(zero ? COR.verde : COR.a)); p.circle(q.x, q.y, 14); E.rot('R', q.x + 14, q.y - 14, COR.a, 20, p.CENTER, p.ITALIC); }
		const q0 = E.pr([0, 0, 0]);
		p.noStroke(); p.fill(...COR.texto); p.circle(q0.x, q0.y, 7);
		E.rot('O', q0.x - 14, q0.y + 14, COR.texto, 19, p.CENTER, p.ITALIC);
	}

	p.draw = function () {
		E.camara();
		p.background(255);
		const v = f(k), zero = Math.abs(v) < 1e-9, corV = zero ? COR.verde : COR.laranja;
		const a = A(k), ua = E.unit(a), upq = E.unit(PQ);
		const sol = cxSol.checked(), int = cxInt.checked();
		if (int) interpretacao(a, zero);
		else {
			E.L = 0;                                 // sem plano, nada fica escondido
			E.eixos(4.6, COR.eixo);
			// P, Q e o vetor PQ
			E.seta(P, Q, COR.pq, 3);
			ponto(P, 'P', COR.pq, -12, -24, '(1, 2, 3)', 8);
			ponto(Q, 'Q', COR.pq, -16, 16, '(4, 1, 2)', 8);
			{ const m = E.pr(E.mul(E.add(P, Q), 0.5)); E.nomeVetor('PQ', m.x, m.y + 26, COR.pq, 20); }
			// PQ e a direção de a, com origem em O
			const T1 = E.mul(upq, LA), T2 = E.mul(ua, LA);
			E.seta([0, 0, 0], T1, COR.pq, 2.6);
			{ const q = E.pr(E.mul(T1, 1.12)); E.nomeVetor('PQ', q.x + 10, q.y + 4, COR.pq, 18); }
			// ângulo entre as duas direções: reto nas soluções, arco nos outros casos
			if (zero) E.reto(ua, upq, COR.verde, 0.42);
			else {
				const th = Math.acos(Math.max(-1, Math.min(1, E.dot(ua, upq))));
				const w = E.unit(E.add(ua, E.mul(upq, -E.dot(ua, upq))));   // perpendicular a PQ, no plano dos dois vetores
				let ant = null;
				for (let i = 0; i <= 30; i++) {
					const t = th * i / 30, X = E.add(E.mul(upq, 0.6 * Math.cos(t)), E.mul(w, 0.6 * Math.sin(t)));
					if (ant) E.seg(ant, X, corV, 2.2);
					ant = X;
				}
			}
			E.seta([0, 0, 0], T2, COR.a, 3.4);
			{ const q = E.pr(E.mul(T2, 1.12)); E.nomeVetor('a', q.x - 6, q.y - 8, COR.a, 22); }
			const q0 = E.pr([0, 0, 0]);
			p.noStroke(); p.fill(...COR.texto); p.circle(q0.x, q0.y, 8);
			E.rot('O', q0.x - 14, q0.y + 14, COR.texto, 19, p.CENTER, p.ITALIC);
		}

		grafico(v, corV, sol || int);

		// valores atuais: em baixo, à esquerda
		const th = Math.acos(Math.max(-1, Math.min(1, E.dot(ua, upq)))) * 180 / Math.PI;
		let y = H - 78;
		const L1 = (pecas, tam = 18, x = 16) => { E.linha(pecas, x, y, tam); y += 26; };
		L1([['k = ' + UT.fmt(k, 1).replace('-', '−') + '     ', COR.texto, p.BOLD], ['a', COR.a, p.BOLDITALIC, true], [' = (' + fmt(a[0]) + '; ' + fmt(a[1]) + '; −1)', COR.a]]);
		L1([['a', COR.a, p.BOLDITALIC, true], [' · ', null], ['PQ', COR.pq, p.BOLDITALIC, true], [' = ' + fmt(v), corV, p.BOLD], ...(zero ? [['   ⇒   ', corV, p.BOLD], ['a', COR.a, p.BOLDITALIC, true], [' ⊥ ', corV, p.BOLD], ['PQ', COR.pq, p.BOLDITALIC, true]] : [['   ângulo ≈ ' + UT.fmt(th, 1) + '°', corV, p.BOLD]])]);
		if (int) L1([['(vista afastada: eixos de −20 a 20; R = O + ', COR.cinza], ['a', COR.cinza, p.ITALIC, true], [' percorre a parábola)', COR.cinza]], 15);
		else L1([['(no 3D, a seta de ', COR.cinza], ['a', COR.cinza, p.ITALIC, true], [' mostra só a direção: comprimento fixo)', COR.cinza]], 15);

		// solução e interpretação: à direita, por baixo do gráfico
		y = 330;
		const L2 = (pecas, tam = 17) => { E.linha(pecas, G.x0 + 10, y, tam); y += 27; };
		if (sol || int) { p.fill(255, 245); p.stroke(226, 232, 240); p.strokeWeight(1.5); p.rect(G.x0, 310, G.x1 - G.x0, int ? 182 : 154, 10); }
		if (sol) {
			L2([['PQ', COR.pq, p.BOLDITALIC, true], [' = Q − P = (3, −1, −1)', null]]);
			L2([['a', COR.a, p.BOLDITALIC, true], [' · ', null], ['PQ', COR.pq, p.BOLDITALIC, true], [' = 3(1 − k) − k² + 1 = −k² − 3k + 4', null]]);
			L2([['a', COR.a, p.BOLDITALIC, true], ['  ≠  ', null], ['0', null, p.BOLD, true], ['  (a 3.ª coordenada é −1), logo', null]]);
			L2([['a', COR.a, p.BOLDITALIC, true], [' ⊥ ', null], ['PQ', COR.pq, p.BOLDITALIC, true], [' ⇔ ', null], ['a', COR.a, p.BOLDITALIC, true], [' · ', null], ['PQ', COR.pq, p.BOLDITALIC, true], [' = 0 ⇔ k² + 3k − 4 = 0', null]]);
			L2([['⇔ k = (−3 ± 5)/2 ⇔ ', null], ['k = 1  ∨  k = −4', COR.verde, p.BOLD]], 18);
		}
		if (int) {
			L2([['β: 3x − y − z = 0 passa em O e é ⊥ ', null], ['PQ', COR.pq, p.BOLDITALIC, true]]);
			L2([['a', COR.a, p.BOLDITALIC, true], [' ⊥ ', null], ['PQ', COR.pq, p.BOLDITALIC, true], [' ⇔ R = O + ', null], ['a', COR.a, p.BOLDITALIC, true], [' está em β', null]]);
			L2([['R(1 − k, k², −1) ∈ β ⇔ −k² − 3k + 4 = 0', null]]);
			L2([['k = 1:  ', COR.verde, p.BOLD], ['a', COR.verde, p.BOLDITALIC, true], [' = (0, 1, −1)', COR.verde, p.BOLD]]);
			L2([['k = −4:  ', COR.verde, p.BOLD], ['a', COR.verde, p.BOLDITALIC, true], [' = (5, 16, −1)', COR.verde, p.BOLD]]);
			L2([['A parábola de R atravessa β nesses dois pontos.', COR.cinza]], 15);
		}
	};
};
