/* =====================================================================
   Contagem — Problema 17 — Ruas em ziguezague
   (Coreia do Sul, prova de acesso ao ensino superior, 2013 — n.º 13 do capítulo «Permutações e combinações»
   de coreanos/Probabilidades_muitos_variaveis_aleatorias.pdf, #1188; pedido do utilizador, 2026-12-26)
   Rede de losangos em V invertido + V: em coordenadas (a, b) da rede (a ↘, b ↗), três faixas de quadrados
   a ∈ [0, 4] × b ∈ [0, 1], a ∈ [3, 4] × b ∈ [0, 4], a ∈ [3, 6] × b ∈ [3, 4]; A = (0, 0), C = (4, 0), D = (4, 4),
   B = (6, 4). Caminhos mais curtos = 10 passos, sempre para a direita (↘ ou ↗).
   Sem passar por C nem por D: 24. Sem restrições 43; por C 1 × 3 = 3; por D 17 × 1 = 17; por C e D 1;
   43 − (3 + 17 − 1) = 24 (confirmado por contagem em Python).
   Com «Mostrar a solução», os números em cada ponto (0 em C e D); caixa «Pelo complementar» (exclusiva) com os
   números da rede sem restrições.
   ===================================================================== */
SKETCHES['cont-p17'] = function (p, controlos) {
	const W = 920, H = 600, X0 = 48, Y0 = 150, S = 42;
	const FAIXAS = [[0, 4, 0, 1], [3, 4, 0, 4], [3, 6, 3, 4]];
	const nos = {}, chaves = new Set(), arestas = [];
	for (const [a0, a1, b0, b1] of FAIXAS) for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) {
		nos[a + ',' + b] = [X0 + (a + b) * S, Y0 + (a - b) * S];
		const lig = (u, v) => { const k = u + '|' + v; if (!chaves.has(k)) { chaves.add(k); arestas.push([u, v]); } };
		if (a < a1) lig(a + ',' + b, (a + 1) + ',' + b);
		if (b < b1) lig(a + ',' + b, a + ',' + (b + 1));
	}
	const base = { W, H, nos, arestas, A: '0,0', B: '6,4', rotulos: { '0,0': ['A', -32, 0], '6,4': ['B', 32, 0], '4,0': ['C', 0, 28], '4,4': ['D', 0, -28] } };
	const C = CAMINHOS(p, { ...base, proibidos: ['4,0', '4,4'] });
	const C0 = CAMINHOS(p, base);     // sem restrições, para a resolução pelo complementar
	const NPASSOS = C.D + 2;
	let passo = 0, cxSol, cxComp;

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Recomeçar o caminho', () => C.recomecar(), 'atalho');
		UT.botao(p, controlos, 'Esquecer os encontrados', () => C.esquecer(), 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxComp = UT.caixa(p, controlos, 'Resolução pelo complementar', false);
		cxSol.changed(() => { passo = 0; if (cxSol.checked()) cxComp.checked(false); });
		cxComp.changed(() => { if (cxComp.checked()) { cxSol.checked(false); passo = 0; } });
		C.ligar(cv);
	};

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), comp = cxComp.checked();
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		if (comp) C0.desenha(C0.D, { semLaranja: true });
		else C.desenha(sol ? Math.min(passo, C.D) : -1);
		if (!comp) C.estado(40, 410);
		lado(sol, comp);
	};

	function lado(sol, comp) {
		const X = 530, L = 360;
		let y = 50;
		y = C.paragrafo('Quantos caminhos mais curtos de A a B não passam por C nem por D?', X, y, L, C.COR.texto, 19, p.BOLD) + 6;
		if (comp) {
			y = C.paragrafo('Os números na rede contam todos os caminhos mais curtos, sem restrições: 43 até B.', X, y, L);
			y = C.paragrafo('Por C: 1 até C (o número em C) e 3 de C até B ⇒ 1 × 3 = 3.', X, y + 4, L);
			y = C.paragrafo('Por D: 17 até D e 1 de D até B ⇒ 17 × 1 = 17.', X, y + 4, L);
			y = C.paragrafo('Por C e por D: 1 × 1 × 1 = 1, contado nas duas parcelas (como no diagrama de Venn).', X, y + 4, L);
			y = C.paragrafo('Passam por C ou por D: 3 + 17 − 1 = 19.', X, y + 4, L);
			C.rot('43 − 19 = 24 caminhos', X, y + 24, C.COR.cam, 26, p.LEFT, p.BOLD);
			return;
		}
		if (!sol) return;
		C.rot(`passo ${passo + 1} de ${NPASSOS}`, X, y, C.COR.cinza, 15, p.LEFT); y += 28;
		y = C.paragrafo('O caminho mais curto tem 10 passos, todos para a direita (↘ ou ↗).', X, y, L);
		y = C.paragrafo('Em cada ponto escreve-se de quantas maneiras lá se chega: a soma dos números dos pontos de onde se pode vir.', X, y + 4, L);
		y = C.paragrafo('Em C e em D escreve-se 0: por aí não se pode passar.', X, y + 4, L, C.COR.nao);
		const ate = Math.min(passo, C.D);
		if (ate >= 1 && passo <= C.D) C.rot(`pontos a ${ate} passo${ate === 1 ? '' : 's'} de A (a laranja)`, X, y + 10, C.COR.novo, 16, p.LEFT, p.BOLD);
		if (passo === NPASSOS - 1) C.rot('24 caminhos', X, y + 50, C.COR.sim, 28, p.LEFT, p.BOLD);
	}
};
