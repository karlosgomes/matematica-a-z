/* =====================================================================
   Contagem — Problema 15 — Quadrados no octógono
   (Problem of the Week E, «Octosquares?», CEMC, Universidade de Waterloo, 2024; pedido do utilizador, 2026-12-21)
   Vértices de um octógono regular rotulados ao acaso com A, …, H. P(ABCD é um quadrado)?
   Só importam os lugares de A, B, C, D: ⁸A₄ = 1680. Favoráveis: quadrado (2) × lugar de A nesse quadrado (4) × sentido (2) = 16.
   P = 16/1680 = 1/105 (confirmado por força bruta). Caixa «Contando todos os rótulos»: 16 × 4! = 384 em 8! = 40 320 ⇒ 1/105.
   Caixa «Fixar o A» (pedido do utilizador, 2026-12-21; sem dizer «permutações circulares»): rodar não muda a resposta ⇒ A num vértice fixo,
   7! = 5040 possíveis; B a dois vértices de A (2), C oposto (1), D (1), as outras 4! ⇒ 48 ⇒ 48/5040 = 1/105; ou só com B, C, D:
   2/⁷A₃ = 2/210; e, como curiosidade do 12.º ano, a forma da solução do CEMC 2/7 × 1/6 × 1/5.
   Animação: octógono com os rótulos; clicar num vértice e depois noutro troca os rótulos; «🎲 Rotular ao acaso»; simulação visual
   (`simulacao.js`, 2026-12-23, pedido do utilizador: ▶ Simular, velocidade, Recomeçar; cada rotulação aparece no octógono e o gráfico
   da frequência relativa converge para 1/105, cuja reta aparece com qualquer das resoluções); a figura A → B → C → D → A desenhada a laranja, «é um quadrado ✓» ou não. Com a solução, os 2 quadrados,
   os 16 lugares favoráveis em miniatura (clicar põe essa rotulação) e as contas.
   ===================================================================== */
SKETCHES['cont-p15'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], oct: [124, 58, 237], fundo: [243, 238, 255],
		abcd: [234, 88, 12], sq: [[29, 78, 216], [22, 140, 40]], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93], sel: [234, 88, 12]
	};
	const LET = 'ABCDEFGH';
	const NPASSOS = 4;     // 0: casos possíveis ⁸A₄; 1: os 2 quadrados; 2: 16 favoráveis; 3: P
	let passo = 0, cxSol, cxTodos, cxFixo, rot8 = [...'ABCDEFGH'], escolhido = -1, minis = [], sim;
	// rot8[k] = letra no vértice k (0 = em cima à esquerda, sentido dos ponteiros do relógio)
	const OX = 220, OY = 200, OR = 132;
	const vert = (k, cx = OX, cy = OY, r = OR) => { const a = (112.5 - 45 * k) * Math.PI / 180; return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) }; };
	const lugar = (letra, rr = rot8) => rr.indexOf(letra);
	const eQuadrado = (rr = rot8) => {
		const q = [...'ABCD'].map(l => lugar(l, rr));
		return q.every((v, i) => [2, 6].includes(((q[(i + 1) % 4] - v) % 8 + 8) % 8));
	};
	// as 16 posições favoráveis de (A, B, C, D)
	const FAV = [];
	for (const s of [0, 1]) for (let i = 0; i < 4; i++) for (const sent of [1, -1]) FAV.push([0, 1, 2, 3].map(j => (s + 2 * (((i + sent * j) % 4 + 4) % 4)) % 8));

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '🎲 Rotular ao acaso', () => { rot8 = baralha(); escolhido = -1; }, 'atalho');
		// simulação visual: cada experiência é uma rotulação ao acaso, que fica no octógono
		sim = SIMULACAO(p, { caixa: { x: 22, y: 438, w: 430, h: 156 }, P: 1 / 105, Ptex: '1/105 ≈ 0,0095', fMin: 0.03, nInicial: 100,
			experiencia: () => { rot8 = baralha(); return eQuadrado(); } });
		sim.botoes(controlos);
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxTodos = UT.caixa(p, controlos, 'Contando todos os rótulos', false);
		cxFixo = UT.caixa(p, controlos, 'Fixar o A', false);
		const so = c => [cxSol, cxTodos, cxFixo].forEach(o => { if (o !== c) o.checked(false); });   // as três excluem-se
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; else so(cxSol); });
		cxTodos.changed(() => { if (cxTodos.checked()) { so(cxTodos); passo = 0; } });
		cxFixo.changed(() => { if (cxFixo.checked()) { so(cxFixo); passo = 0; } });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let k = 0; k < 8; k++) { const v = vert(k, OX, OY, OR + 26); if (Math.hypot(x - v.x, y - v.y) < 24) return { k }; }
			for (const m of minis) if (Math.hypot(x - m.x, y - m.y) < m.r + 6) return { m: m.q };
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) { escolhido = -1; return; }
			if (a.m) {                   // pôr essa rotulação favorável (as outras letras pela ordem que sobra)
				const r = Array(8).fill(null); a.m.forEach((v, j) => { r[v] = 'ABCD'[j]; });
				const resto = [...'EFGH']; for (let k = 0; k < 8; k++) if (!r[k]) r[k] = resto.shift();
				rot8 = r; escolhido = -1;
			} else if (escolhido < 0) escolhido = a.k;
			else { if (escolhido !== a.k) [rot8[escolhido], rot8[a.k]] = [rot8[a.k], rot8[escolhido]]; escolhido = -1; }
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};
	function baralha() { const r = [...LET]; for (let i = 7; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }

	function rot(txt, x, y, c = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), todos = cxTodos.checked(), ate = sol ? passo : -1;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		minis = [];
		if (sim.passo() > 0) escolhido = -1;
		octogono(ate);
		estado();
		if (cxFixo.checked()) fixo();
		if (sol) lado(ate); else if (todos) ladoTodos(); else if (cxFixo.checked()) ladoFixo(); else rot('A figura ABCD é um quadrado?', 470, 60, COR.texto, 19, p.LEFT, p.BOLD);
		if (sol && ate >= 2) miniaturas();
	};

	function octogono(ate) {
		p.fill(...COR.fundo); p.stroke(...COR.oct); p.strokeWeight(2.5);
		p.beginShape(); for (let k = 0; k < 8; k++) { const v = vert(k); p.vertex(v.x, v.y); } p.endShape(p.CLOSE);
		if (ate >= 1) for (const s of [0, 1]) {        // os dois quadrados de vértices alternados
			p.noFill(); p.stroke(...COR.sq[s], 170); p.strokeWeight(2); p.drawingContext.setLineDash([7, 6]);
			p.beginShape(); for (let i = 0; i < 4; i++) { const v = vert(s + 2 * i); p.vertex(v.x, v.y); } p.endShape(p.CLOSE);
			p.drawingContext.setLineDash([]);
		}
		// A → B → C → D → A
		p.noFill(); p.stroke(...COR.abcd); p.strokeWeight(4);
		p.beginShape(); for (const l of 'ABCD') { const v = vert(lugar(l)); p.vertex(v.x, v.y); } p.endShape(p.CLOSE);
		for (let k = 0; k < 8; k++) {
			const v = vert(k), t = vert(k, OX, OY, OR + 26), l = rot8[k], abcd = 'ABCD'.includes(l);
			p.noStroke(); p.fill(...(abcd ? COR.abcd : COR.oct)); p.circle(v.x, v.y, 9);
			if (k === escolhido) { p.noFill(); p.stroke(...COR.sel); p.strokeWeight(3); p.circle(t.x, t.y, 38); }
			rot(l, t.x, t.y + 1, abcd ? COR.abcd : COR.texto, 24, p.CENTER, p.ITALIC);
		}
	}

	function estado() {
		const ok = eQuadrado();
		rot('A → B → C → D → A:', 30, 385, COR.texto, 17);
		rot(ok ? 'é um quadrado ✓' : 'não é um quadrado', 190, 385, ok ? COR.sim : COR.nao, 17, p.LEFT, p.BOLD);
		rot(escolhido < 0 ? 'Clica num vértice e depois noutro para trocar os rótulos.' : 'Agora clica no vértice com que queres trocar.', 30, 408, COR.cinza, 14);
		sim.desenha(cxSol.checked() || cxTodos.checked() || cxFixo.checked());
	}

	function lado(ate) {
		const X = 470;
		let y = 56;
		rot('A figura ABCD é um quadrado?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 28;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 28;
		const L = [['Só importam os lugares de A, B, C e D', COR.texto], ['(sequências de 4 vértices diferentes):', COR.texto], ['⁸A₄ = 8 × 7 × 6 × 5 = 1680 casos possíveis', COR.texto]];
		if (ate >= 1) L.push(['', 0], ['Só há 2 quadrados: os de vértices alternados', COR.texto], ['(a azul e a verde, a tracejado).', COR.cinza]);
		if (ate >= 2) L.push(['', 0], ['ABCD é quadrado se A, B, C, D seguem à volta', COR.texto], ['de um deles: quadrado (2) × lugar de A (4)', COR.texto], ['× sentido (2) = 16 casos favoráveis (em baixo).', COR.texto]);
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16); y += t ? 22 : 10; }
		if (ate >= 3) { y += 14; rot('P = 16/1680 = 1/105 ≈ 0,0095', X, y, COR.fim, 24, p.LEFT, p.BOLD); }
	}

	function ladoTodos() {
		const X = 470;
		let y = 56;
		rot('Contando todos os rótulos', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 34;
		const L = [['Casos possíveis: as 8 letras pelos 8 vértices,', COR.texto], ['8! = 40 320 rotulações.', COR.texto], ['', 0],
			['Favoráveis: os 16 lugares de A, B, C, D e,', COR.texto], ['para cada um, as outras 4 letras nos 4 vértices', COR.texto], ['que sobram: 16 × 4! = 384.', COR.texto]];
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16); y += t ? 22 : 10; }
		y += 16;
		rot('P = 384/40 320 = 1/105', X, y, COR.fim, 24, p.LEFT, p.BOLD); y += 32;
		rot('(dá o mesmo: as letras E, F, G, H não contam)', X, y, COR.cinza, 14);
	}

	function miniaturas() {
		const X0 = 470, Y0 = 400, D = 54, R = 20;
		rot('Os 16 casos favoráveis (clica num):', X0, Y0 - 26, COR.cinza, 14);
		FAV.forEach((q, i) => {
			const cx = X0 + 24 + (i % 8) * D, cy = Y0 + 22 + Math.floor(i / 8) * (D + 18);
			const atual = q.every((v, j) => rot8[v] === 'ABCD'[j]);
			p.fill(atual ? [255, 237, 213] : 255); p.stroke(...(atual ? COR.sel : [170, 180, 196])); p.strokeWeight(atual ? 2.5 : 1.2);
			p.beginShape(); for (let k = 0; k < 8; k++) { const v = vert(k, cx, cy, R); p.vertex(v.x, v.y); } p.endShape(p.CLOSE);
			p.noFill(); p.stroke(...COR.sq[q[0] % 2]); p.strokeWeight(1.6);
			p.beginShape(); for (const v of q) { const w = vert(v, cx, cy, R); p.vertex(w.x, w.y); } p.endShape(p.CLOSE);
			const a = vert(q[0], cx, cy, R + 7);
			rot('A', a.x, a.y, COR.abcd, 10, p.CENTER, p.BOLD);
			const b = vert(q[1], cx, cy, R + 7); rot('B', b.x, b.y, COR.cinza, 10, p.CENTER, p.BOLD);
			minis.push({ x: cx, y: cy, r: R, q });
		});
	}

	// ---- «Fixar o A»: marcas no octógono à volta do lugar de A ----
	function fixo() {
		const a = lugar('A'), v = vert(a);
		p.noFill(); p.stroke(...COR.abcd); p.strokeWeight(3); p.circle(v.x, v.y, 26);
		const marca = (k, txt, c) => { const w = vert(k, OX, OY, OR - 30); p.noStroke(); p.fill(255, 255, 255, 220); p.circle(w.x, w.y, 30); rot(txt, w.x, w.y, c, 14, p.CENTER, p.BOLD); };
		marca((a + 2) % 8, 'B?', COR.sim); marca((a + 6) % 8, 'B?', COR.sim); marca((a + 4) % 8, 'C', COR.fim);
		const w = vert(a, OX, OY, OR - 30); rot('fixo', w.x, w.y, COR.abcd, 13, p.CENTER, p.BOLD);
	}
	function ladoFixo() {
		const X = 470;
		let y = 56;
		rot('Fixar o A', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 34;
		const L = [['Rodar o octógono não muda a resposta: pode', COR.texto], ['pôr-se o A sempre no mesmo vértice.', COR.texto], ['', 0],
			['Casos possíveis: as outras 7 letras nos 7 vértices', COR.texto], ['que sobram: 7! = 5040.', COR.texto], ['', 0],
			['Favoráveis: B a dois vértices de A, de um lado', COR.texto], ['ou do outro (2); C no vértice oposto a A (1);', COR.texto],
			['D no que falta do quadrado (1); E, F, G, H nos', COR.texto], ['outros 4 vértices (4! = 24): 2 × 24 = 48.', COR.texto]];
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16); y += t ? 22 : 10; }
		y += 14;
		rot('P = 48/5040 = 1/105', X, y, COR.fim, 24, p.LEFT, p.BOLD); y += 30;
		// só com B, C e D (pedido do utilizador, 2026-12-21) e a forma da solução do CEMC
		rot('Ou só com B, C e D: ⁷A₃ = 7 × 6 × 5 = 210 lugares', X, y, COR.texto, 16); y += 22;
		rot('possíveis e 2 favoráveis: P = 2/210 = 1/105.', X, y, COR.texto, 16); y += 28;
		rot('No 12.º ano, como produto de probabilidades:', X, y, COR.cinza, 15); y += 22;
		rot('2/7 × 1/6 × 1/5 = 2/210 = 1/105', X, y, COR.cinza, 16, p.LEFT, p.BOLD); y += 26;
		rot('(no octógono: os dois lugares possíveis de B e o de C)', X, y, COR.cinza, 13);
	}
};
