/* =====================================================================
   Contagem — Problema 5 — Declives numa folha quadriculada
   (Problem of the Week D, «Slope on a Plane», CEMC, Universidade de Waterloo, 2024; pedido do utilizador, 2026-12-19)
   P(8, 5); Q ≠ P com coordenadas inteiras de 1 a 20 ⇒ 20 × 20 − 1 = 399 casos possíveis.
   Declive 0: y = 5 ⇒ 20 − 1 = 19. Declive 1: y = x − 3, x de 4 a 20 ⇒ 17 − 1 = 16.
   Declive 2: y = 2x − 11, x de 6 a 15 ⇒ 10 − 1 = 9. Favoráveis 44 ⇒ P = 44/399 ≈ 0,11 (confirmado por força bruta).
   Clica-se num ponto da grelha para escolher Q (mostra PQ e o declive; clicar outra vez em Q apaga-o); «◀ passo / passo ▶» com «Mostrar a solução»
   pinta os pontos de cada declive (0 laranja, 1 violeta, 2 verde) e faz a conta.
   ===================================================================== */
SKETCHES['cont-p5'] = function (p, controlos) {
	const W = 920, H = 600;
	const N = 20, K = 25, X0 = 60, Y0 = 548;           // grelha 1..20, 25 px por unidade; (0, 0) em (X0, Y0)
	const P = { x: 8, y: 5 };
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], grelha: [226, 232, 240], ponto: [148, 163, 184], P: [29, 78, 216],
		Q: [190, 24, 93], d0: [234, 88, 12], d1: [124, 58, 237], d2: [22, 140, 40], fim: [22, 140, 40]
	};
	const DECL = [
		{ m: 0, cor: 'd0', reta: 'y = 5', conta: 'y = 5: x de 1 a 20 ⇒ 20 pontos, sem o P: 19' },
		{ m: 1, cor: 'd1', reta: 'y = x − 3', conta: 'y − 5 = x − 8 ⇒ y = x − 3: x de 4 a 20 ⇒ 17, sem o P: 16' },
		{ m: 2, cor: 'd2', reta: 'y = 2x − 11', conta: 'y − 5 = 2(x − 8) ⇒ y = 2x − 11: x de 6 a 15 ⇒ 10, sem o P: 9' }
	];
	const NPASSOS = 5;      // 0: nada; 1–3: declives 0, 1, 2; 4: probabilidade
	let passo = 0, Q = null, cxSol, sim;

	const sx = x => X0 + x * K, sy = y => Y0 - y * K;
	const pontosDe = m => { const r = []; for (let x = 1; x <= N; x++) { const y = P.y + m * (x - P.x); if (y >= 1 && y <= N && x !== P.x) r.push({ x, y }); } return r; };

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		UT.quebra(p, controlos);
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		UT.quebra(p, controlos);
		// simulação visual (2026-12-23, pedido do utilizador; simulacao.js): cada experiência é um Q ao acaso, que fica desenhado
		sim = SIMULACAO(p, { caixa: { x: 600, y: 436, w: 312, h: 158 }, P: 44 / 399, Ptex: '44/399 ≈ 0,11', fMin: 0.3, nInicial: 100,
			experiencia: () => { do { Q = { x: 1 + Math.floor(Math.random() * N), y: 1 + Math.floor(Math.random() * N) }; } while (Q.x === P.x && Q.y === P.y);
				const dx = Q.x - P.x, dy = Q.y - P.y; return dx !== 0 && [0, 1, 2].includes(dy / dx); } });
		sim.botoes(controlos);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		// clicar perto de um ponto da grelha escolhe Q (o Reveal escala o slide: converte-se pelo retângulo do canvas)
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const ponto = (x, y) => {
			const a = Math.round((x - X0) / K), b = Math.round((Y0 - y) / K);
			return a >= 1 && a <= N && b >= 1 && b <= N && Math.hypot(sx(a) - x, sy(b) - y) < K * 0.5 && !(a === P.x && b === P.y) ? { x: a, y: b } : null;
		};
		cv.addEventListener('pointerdown', e => {
			const q = ponto(...pos(e)); if (!q) return;
			Q = Q && Q.x === q.x && Q.y === q.y ? null : q;   // clicar outra vez em Q apaga-o (pedido do utilizador)
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = ponto(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function rot(txt, x, y, cor = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	const mdc = (a, b) => b ? mdc(b, a % b) : Math.abs(a);
	function declive(q) {
		const dy = q.y - P.y, dx = q.x - P.x;
		if (dx === 0) return 'não tem declive (reta vertical)';
		const g = mdc(dy, dx), s = dx * dy < 0 ? '−' : '';
		const n = Math.abs(dy) / g, d = Math.abs(dx) / g;
		return `declive = ${dy} / ${dx} = ${s}${d === 1 ? n : n + '/' + d}`.replace(/-/g, '−');
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		sim.passo();
		grelha();
		for (let k = 1; k <= Math.min(ate, 3); k++) linha(DECL[k - 1], k === ate);
		if (Q) segmentoQ();
		pontoP();
		lado(sol, ate);
		sim.desenha(sol);
	};

	function grelha() {
		p.stroke(...COR.grelha); p.strokeWeight(1);
		for (let i = 1; i <= N; i++) { p.line(sx(i), sy(0.5), sx(i), sy(N + 0.5)); p.line(sx(0.5), sy(i), sx(N + 0.5), sy(i)); }
		p.stroke(...COR.texto); p.strokeWeight(2);
		p.line(sx(0), sy(0), sx(N + 1.2), sy(0)); p.line(sx(0), sy(0), sx(0), sy(N + 1.2));
		p.noStroke(); p.fill(...COR.texto);
		p.triangle(sx(N + 1.2) + 8, sy(0), sx(N + 1.2), sy(0) - 5, sx(N + 1.2), sy(0) + 5);
		p.triangle(sx(0), sy(N + 1.2) - 8, sx(0) - 5, sy(N + 1.2), sx(0) + 5, sy(N + 1.2));
		rot('x', sx(N + 1.2) + 10, sy(0) - 14, COR.texto, 18, p.LEFT, p.ITALIC);
		rot('y', sx(0) + 10, sy(N + 1.2) - 6, COR.texto, 18, p.LEFT, p.ITALIC);
		for (const v of [1, 5, 10, 15, 20]) { rot(v, sx(v), sy(0) + 14, COR.cinza, 13, p.CENTER); rot(v, sx(0) - 8, sy(v), COR.cinza, 13, p.RIGHT); }
		p.noStroke(); p.fill(...COR.ponto);
		for (let x = 1; x <= N; x++) for (let y = 1; y <= N; y++) p.circle(sx(x), sy(y), 4);
	}

	function linha(d, novo) {
		const c = COR[d.cor];
		// reta recortada ao quadrado [1, 20]²
		let x1 = 1, x2 = N;
		if (d.m > 0) { x1 = Math.max(1, P.x + (1 - P.y) / d.m); x2 = Math.min(N, P.x + (N - P.y) / d.m); }
		p.stroke(...c, novo ? 200 : 110); p.strokeWeight(2);
		p.line(sx(x1), sy(P.y + d.m * (x1 - P.x)), sx(x2), sy(P.y + d.m * (x2 - P.x)));
		p.noStroke(); p.fill(...c);
		for (const q of pontosDe(d.m)) p.circle(sx(q.x), sy(q.y), novo ? 11 : 9);
	}

	function segmentoQ() {
		p.stroke(...COR.Q); p.strokeWeight(3); p.line(sx(P.x), sy(P.y), sx(Q.x), sy(Q.y));
		p.noStroke(); p.fill(...COR.Q); p.circle(sx(Q.x), sy(Q.y), 13);
		rot('Q', sx(Q.x) + 9, sy(Q.y) - 13, COR.Q, 19, p.LEFT, p.BOLD);
	}

	function pontoP() {
		p.noStroke(); p.fill(...COR.P); p.circle(sx(P.x), sy(P.y), 13);
		rot('P', sx(P.x) - 10, sy(P.y) - 14, COR.P, 19, p.RIGHT, p.BOLD);
	}

	function lado(sol, ate) {
		const X = 600;
		let y = 70;
		if (Q) {
			rot(`Q(${Q.x}, ${Q.y})`, X, y, COR.Q, 21, p.LEFT, p.BOLD); y += 30;
			rot(declive(Q), X, y, COR.texto, 18, p.LEFT); y += 44;
		} else { rot('Clica num ponto da grelha', X, y, COR.cinza, 18); rot('para escolher Q.', X, y + 26, COR.cinza, 18); y += 70; }
		rot('casos possíveis: 20 × 20 − 1 = 399', X, y, COR.texto, 18); y += 40;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 32;
		if (ate === 0) { rot('Para cada declive, os pontos Q', X, y, COR.texto, 18); rot('estão numa reta que passa por P.', X, y + 26, COR.texto, 18); return; }
		for (let k = 1; k <= Math.min(ate, 3); k++) {
			const d = DECL[k - 1], c = COR[d.cor], n = pontosDe(d.m).length;
			rot(`declive ${d.m}:  ${d.reta}`, X, y, c, 19, p.LEFT, p.BOLD);
			rot(`${n} pontos`, 895, y, c, 19, p.RIGHT, p.BOLD); y += 26;
			if (k === ate) { quebra(d.conta, X, y, 300).forEach(l => { rot(l, X + 10, y, COR.cinza, 15); y += 20; }); }
			y += 12;
		}
		if (ate === 4) {
			y += 6;
			rot('favoráveis: 19 + 16 + 9 = 44', X, y, COR.texto, 19); y += 34;
			rot('P = 44/399 ≈ 0,11', X, y, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}
	function quebra(txt, x, y, larg) {   // parte o texto em linhas que cabem em larg píxeis
		p.textSize(15); const pal = txt.split(' '), L = []; let l = '';
		for (const w of pal) { const t = l ? l + ' ' + w : w; if (p.textWidth(t) > larg && l) { L.push(l); l = w; } else l = t; }
		if (l) L.push(l); return L;
	}
};
