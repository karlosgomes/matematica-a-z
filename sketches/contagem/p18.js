/* =====================================================================
   Contagem — Problema 18 — Passeio pelos círculos
   (Coreia do Sul, prova de acesso ao ensino superior, 2009 — n.º 20 do capítulo «Permutações e combinações»
   de coreanos/Probabilidades_muitos_variaveis_aleatorias.pdf, #5144; pedido do utilizador, 2026-12-26)
   Oito circunferências de raio r (2 filas de 4), tangentes umas às outras, num relvado retangular; A = ponto mais à
   esquerda da circunferência de baixo à esquerda, B = ponto mais à direita da de cima à direita.
   Cada quarto de circunferência anda r para a esquerda ou para a direita; de A a B são 8r ⇒ o caminho mais curto tem
   8 quartos, todos para a direita. Somando os números em cada ponto de tangência: 40 caminhos (confirmado em Python).
   ===================================================================== */
SKETCHES['cont-p18'] = function (p, controlos) {
	const W = 920, H = 600, X0 = 62, R = 48, YB = 300;
	const nos = {}, arestas = [];
	const V = (r, c) => 'V' + r + c, Hn = (k, c) => 'H' + k + c;    // V: pontos à esquerda/direita; H: em cima/em baixo
	for (let r = 0; r < 2; r++) for (let c = 0; c <= 4; c++) nos[V(r, c)] = [X0 + 2 * R * c, YB - 2 * R * r];
	for (let k = 0; k < 3; k++) for (let c = 0; c < 4; c++) nos[Hn(k, c)] = [X0 + R * (2 * c + 1), YB - 2 * R * k + R];
	for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
		const cx = X0 + R * (2 * c + 1), cy = YB - 2 * R * r, arco = (a1, a2) => ({ cx, cy, r: R, a1, a2 });
		const Q = Math.PI / 2;
		arestas.push([V(r, c + 1), Hn(r, c), arco(0, Q)]);          // direita → baixo
		arestas.push([Hn(r, c), V(r, c), arco(Q, 2 * Q)]);          // baixo → esquerda
		arestas.push([V(r, c), Hn(r + 1, c), arco(2 * Q, 3 * Q)]);  // esquerda → cima
		arestas.push([Hn(r + 1, c), V(r, c + 1), arco(3 * Q, 4 * Q)]); // cima → direita
	}
	const C = CAMINHOS(p, {
		W, H, nos, arestas, A: V(0, 0), B: V(1, 4),
		rotulos: { [V(0, 0)]: ['A', -30, 0], [V(1, 4)]: ['B', 30, 0] },
		unidade: ['quarto de circunferência', 'quartos de circunferência']
	});
	const NPASSOS = C.D + 2;
	let passo = 0, cxSol;

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Recomeçar o caminho', () => C.recomecar(), 'atalho');
		UT.botao(p, controlos, 'Esquecer os encontrados', () => C.esquecer(), 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { passo = 0; });
		C.ligar(cv);
	};

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked();
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		// relvado
		p.noStroke(); p.fill(222, 236, 214); p.rect(X0, YB - 3 * R, 8 * R, 4 * R);
		C.desenha(sol ? Math.min(passo, C.D) : -1);
		C.estado(40, 410);
		lado(sol);
	};

	function lado(sol) {
		const X = 520, L = 370;
		let y = 50;
		y = C.paragrafo('Quantos caminhos mais curtos há de A até B?', X, y, L, C.COR.texto, 19, p.BOLD) + 6;
		if (!sol) return;
		C.rot(`passo ${passo + 1} de ${NPASSOS}`, X, y, C.COR.cinza, 15, p.LEFT); y += 28;
		y = C.paragrafo('Cada quarto de circunferência anda um raio para a esquerda ou para a direita. De A a B são 8 raios: o caminho mais curto tem 8 quartos, todos para a direita.', X, y, L);
		y = C.paragrafo('Em cada ponto de tangência escreve-se de quantas maneiras lá se chega: a soma dos números dos pontos de onde se pode vir.', X, y + 4, L);
		const ate = Math.min(passo, C.D);
		if (ate >= 1 && passo <= C.D) C.rot(`pontos a ${ate} quarto${ate === 1 ? '' : 's'} de A (a laranja)`, X, y + 10, C.COR.novo, 16, p.LEFT, p.BOLD);
		if (passo === NPASSOS - 1) C.rot('40 caminhos', X, y + 50, C.COR.sim, 28, p.LEFT, p.BOLD);
	}
};
