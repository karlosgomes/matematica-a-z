/* =====================================================================
   Contagem — Problema 16 — Ruas em quadrícula
   (Coreia do Sul, prova de acesso ao ensino superior, 2018 — n.º 21 do capítulo «Permutações e combinações»
   de coreanos/Probabilidades_muitos_variaveis_aleatorias.pdf, #1700; pedido do utilizador, 2026-12-26)
   Quadrícula 5 × 3, A(0, 0), P(2, 2), B(5, 3): caminhos mais curtos de A a B que passam por P.
   De A a P: ⁴C₂ = 6; de P a B: ⁴C₁ = 4; 6 × 4 = 24 (confirmado por contagem em Python).
   O aluno desenha caminhos clicando nos cruzamentos (utilitário caminhos.js); com «Mostrar a solução», os números
   de caminhos em cada cruzamento, camada a camada (só os do retângulo A–P e do retângulo P–B);
   caixa «Resolução com combinações» (exclusiva).
   ===================================================================== */
SKETCHES['cont-p16'] = function (p, controlos) {
	const W = 920, H = 600, X0 = 60, Y0 = 330, S = 80, NI = 5, NJ = 3;
	const nos = {}, arestas = [];
	for (let i = 0; i <= NI; i++) for (let j = 0; j <= NJ; j++) {
		nos[i + ',' + j] = [X0 + S * i, Y0 - S * j];
		if (i < NI) arestas.push([i + ',' + j, (i + 1) + ',' + j]);
		if (j < NJ) arestas.push([i + ',' + j, i + ',' + (j + 1)]);
	}
	const C = CAMINHOS(p, {
		W, H, nos, arestas, A: '0,0', B: '5,3', obrigatorio: '2,2',
		rotulos: { '0,0': ['A', -22, 14], '5,3': ['B', 30, -16], '2,2': ['P', 22, -24] },
		unidade: ['rua', 'ruas']
	});
	const NPASSOS = C.D + 2;
	let passo = 0, cxSol, cxComb, sim, ultimo = null;
	// simulação (2026-12-26, pedido do utilizador): um caminho mais curto ao acaso — as 8 ruas (5 → e 3 ↑) baralhadas,
	// os ⁸C₃ = 56 caminhos igualmente prováveis; sucesso se passar por P (2 ↑ nas 4 primeiras); P = 24/56 = 3/7.
	function caminhoAoAcaso() {
		const m = ['d', 'd', 'd', 'd', 'd', 'c', 'c', 'c'];
		for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
		const ok = m.slice(0, 4).filter(x => x === 'c').length === 2;
		ultimo = { m, ok };
		return ok;
	}

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Recomeçar o caminho', () => C.recomecar(), 'atalho');
		UT.botao(p, controlos, 'Esquecer os encontrados', () => C.esquecer(), 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxComb = UT.caixa(p, controlos, 'Resolução com combinações', false);
		cxSol.changed(() => { passo = 0; if (cxSol.checked()) cxComb.checked(false); });
		cxComb.changed(() => { if (cxComb.checked()) { cxSol.checked(false); passo = 0; } });
		UT.quebra(p, controlos);
		sim = SIMULACAO(p, { caixa: { x: 20, y: 452, w: 480, h: 140 }, P: 24 / 56, Ptex: '24/56 = 3/7 ≈ 0,43', fMin: 0.6, nInicial: 100, experiencia: caminhoAoAcaso });
		sim.botoes(controlos);
		C.ligar(cv);
	};

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), comb = cxComb.checked();
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		const ate = sol ? Math.min(passo, C.D) : -1;
		const emA = (u, v) => [u, v].every(w => { const [i, j] = w.split(',').map(Number); return i <= 2 && j <= 2; });
		const emB = (u, v) => [u, v].every(w => { const [i, j] = w.split(',').map(Number); return i >= 2 && j >= 2; });
		C.desenha(ate, comb ? { realce: (u, v) => emA(u, v) ? [253, 215, 170] : emB(u, v) ? [221, 214, 254] : null } : {});
		sim.passo();
		if (ultimo && sim.n > 0) {        // o último caminho sorteado, por cima (verde se passou por P)
			let i = 0, j = 0;
			p.noFill(); p.stroke(...(ultimo.ok ? [22, 140, 40, 170] : [234, 88, 12, 170])); p.strokeWeight(5);
			p.beginShape(); p.vertex(X0, Y0);
			for (const d of ultimo.m) { if (d === 'd') i++; else j++; p.vertex(X0 + S * i, Y0 - S * j); }
			p.endShape();
		}
		C.estado(40, 382);
		sim.desenha(sol || comb);
		lado(sol, comb, ate);
	};

	function lado(sol, comb, ate) {
		const X = 520, L = 370;
		let y = 50;
		y = C.paragrafo('Quantos caminhos mais curtos de A a B passam por P?', X, y, L, C.COR.texto, 19, p.BOLD) + 6;
		if (comb) {
			y = C.paragrafo('O caminho mais curto anda sempre para a direita ou para cima.', X, y, L);
			y = C.paragrafo('De A a P (a laranja): 4 ruas, 2 para a direita e 2 para cima. Basta escolher quais das 4 são para cima: ⁴C₂ = 6.', X, y + 4, L);
			y = C.paragrafo('De P a B (a violeta): 4 ruas, 3 para a direita e 1 para cima: ⁴C₁ = 4.', X, y + 4, L);
			y = C.paragrafo('Cada caminho de A a P continua por qualquer caminho de P a B (princípio da multiplicação):', X, y + 4, L);
			C.rot('6 × 4 = 24 caminhos', X, y + 22, C.COR.cam, 26, p.LEFT, p.BOLD);
			return;
		}
		if (!sol) {
			if (sim.n > 0) {
				y = Math.max(y, 400);
				y = C.paragrafo('Simulação: cada experiência é um caminho mais curto de A a B ao acaso (verde se passa por P). Há ⁸C₃ = 56, todos igualmente prováveis.', X, y, L, C.COR.cinza, 15);
				C.rot(`Por P passam cerca de 56 × ${UT.fmt(sim.ok / sim.n, 3)} ≈ ${UT.fmt(56 * sim.ok / sim.n, 1)} caminhos.`, X, y + 8, C.COR.texto, 16, p.LEFT, p.BOLD);
			}
			return;
		}
		C.rot(`passo ${passo + 1} de ${NPASSOS}`, X, y, C.COR.cinza, 15, p.LEFT); y += 28;
		y = C.paragrafo('O caminho mais curto tem 8 ruas: 5 para a direita e 3 para cima, sem nunca voltar para trás.', X, y, L);
		y = C.paragrafo('Em cada cruzamento escreve-se de quantas maneiras lá se chega: a soma do número do cruzamento à esquerda com o do cruzamento de baixo.', X, y + 4, L);
		y = C.paragrafo('Como tem de passar por P, só contam os cruzamentos entre A e P e entre P e B.', X, y + 4, L, C.COR.cinza);
		if (ate >= 1 && passo <= C.D) C.rot(`cruzamentos a ${ate} rua${ate === 1 ? '' : 's'} de A (a laranja)`, X, y + 10, C.COR.novo, 16, p.LEFT, p.BOLD);
		y += 40;
		if (ate >= 4) y = C.paragrafo('Em P há 6. Depois de P só se chega vindo de P: o 6 vai sendo somado até B.', X, y, L);
		if (passo === NPASSOS - 1) C.rot('24 caminhos', X, y + 24, C.COR.sim, 28, p.LEFT, p.BOLD);
	}
};
