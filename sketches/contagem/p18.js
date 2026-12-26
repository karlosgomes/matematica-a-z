/* =====================================================================
   Contagem — Problema 18 — Passeio pelos círculos
   (prova de acesso ao ensino superior, 2009 — n.º 20 do capítulo «Permutações e combinações»
   de coreanos/Probabilidades_muitos_variaveis_aleatorias.pdf, #5144; pedido do utilizador, 2026-12-26)
   Oito circunferências de raio r (2 filas de 4), tangentes umas às outras, num relvado retangular; A = ponto mais à
   esquerda da circunferência de baixo à esquerda, B = ponto mais à direita da de cima à direita.
   Cada quarto de circunferência anda r para a esquerda ou para a direita; de A a B são 8r ⇒ o caminho mais curto tem
   8 quartos, todos para a direita. Somando os números em cada ponto de tangência: 40 caminhos (confirmado em Python).
   No último passo, a caixa «Ver como grelha quadrada» (pedido do utilizador, 2026-12-26) roda a figura 45° numa animação:
   os quartos de circunferência passam a segmentos de uma grelha quadrada (5 para cima, 3 para a direita, como no
   Problema 16), só com os pontos que contam; os pontos que faltam nos cantos ficam a cinzento claro (por isso 40 e não 56).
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
	let passo = 0, cxSol, cxGrelha, t = 0;
	// grelha quadrada: a = quartos para cima e à direita, b = quartos para baixo e à direita; rodando 45° no sentido
	// contrário ao dos ponteiros, a fica para cima e b para a direita (A no canto de baixo à esquerda, B em (3, 5))
	const GX = 170, GY = 400, S = 60;
	const grelha = v => { const [x, y] = nos[v], dx = (x - X0) / R, dy = (YB - y) / R; return [GX + (dx - dy) / 2 * S, GY - (dx + dy) / 2 * S]; };
	const mistura = (u, w, k) => [u[0] + (w[0] - u[0]) * k, u[1] + (w[1] - u[1]) * k];
	const temPonto = new Set(Object.keys(nos).map(v => grelha(v).map(Math.round).join(',')));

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
		UT.quebra(p, controlos);
		cxGrelha = UT.caixa(p, controlos, 'Ver como grelha quadrada', false);
		C.ligar(cv);
	};

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked();
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		const fim = sol && passo === NPASSOS - 1;
		cxGrelha.style('display', fim ? '' : 'none');
		if (!fim) { cxGrelha.checked(false); t = 0; }
		t = Math.max(0, Math.min(1, t + (cxGrelha.checked() ? 0.025 : -0.025)));
		if (t > 0) desenhaGrelha((1 - Math.cos(Math.PI * t)) / 2);
		else {
			p.noStroke(); p.fill(222, 236, 214); p.rect(X0, YB - 3 * R, 8 * R, 4 * R);   // relvado
			C.desenha(sol ? Math.min(passo, C.D) : -1);
			C.estado(40, 410);
		}
		lado(sol);
	};

	// figura a meio da rotação (k = 0: circunferências; k = 1: grelha quadrada)
	function desenhaGrelha(k) {
		const pos = v => mistura(nos[v], grelha(v), k), fora = v => C.fora.has(v);
		const al = a => Math.round(255 * a);
		p.noStroke(); p.fill(222, 236, 214, al(1 - k)); p.rect(X0, YB - 3 * R, 8 * R, 4 * R);
		// grelha completa 3 × 5, a tracejado claro, com os pontos que faltam
		p.stroke(...C.COR.claro, al(k)); p.strokeWeight(1.5); p.drawingContext.setLineDash([4, 6]);
		for (let b = 0; b <= 3; b++) p.line(GX + b * S, GY, GX + b * S, GY - 5 * S);
		for (let a = 0; a <= 5; a++) p.line(GX, GY - a * S, GX + 3 * S, GY - a * S);
		p.drawingContext.setLineDash([]);
		for (let a = 0; a <= 5; a++) for (let b = 0; b <= 3; b++) {
			const x = GX + b * S, y = GY - a * S;
			if (temPonto.has(x + ',' + y)) continue;
			p.stroke(...C.COR.claro, al(k)); p.strokeWeight(2); p.fill(255); p.circle(x, y, 11);
		}
		// arcos que se endireitam em segmentos
		p.noFill(); p.strokeCap(p.ROUND);
		for (const [u, w, arco] of arestas) {
			const apagada = fora(u) || fora(w);
			if (apagada) p.stroke(...C.COR.claro, al(1 - k)); else p.stroke(...C.COR.rede);
			p.strokeWeight(apagada ? 2.2 : 2.2 + 0.8 * k);
			const pu = grelha(u), pw = grelha(w);
			p.beginShape();
			for (let i = 0; i <= 24; i++) {
				const s = i / 24, ang = arco.a1 + s * (arco.a2 - arco.a1);
				const q = mistura([arco.cx + R * Math.cos(ang), arco.cy + R * Math.sin(ang)], mistura(pu, pw, s), k);
				p.vertex(q[0], q[1]);
			}
			p.endShape();
		}
		// pontos: os que não contam desaparecem; nos outros, o número de caminhos
		for (const v of Object.keys(nos)) {
			const [x, y] = pos(v);
			if (fora(v)) { p.stroke(255, al(1 - k)); p.strokeWeight(1.5); p.fill(...C.COR.claro, al(1 - k)); p.circle(x, y, 9); continue; }
			const n = C.num[v], txt = String(n), c = v === V(1, 4) ? C.COR.sim : C.COR.texto;
			p.textSize(17); p.textStyle(p.BOLD);
			const w = Math.max(26, p.textWidth(txt) + 12);
			p.stroke(...c); p.strokeWeight(v === V(1, 4) ? 2.5 : 1.5); p.fill(255);
			p.rect(x - w / 2, y - 13, w, 26, 7);
			C.rot(txt, x, y + 1, c, 17, p.CENTER, p.BOLD);
		}
		const [ax, ay] = pos(V(0, 0)), [bx, by] = pos(V(1, 4));
		C.rot('A', ax - 30, ay, C.COR.texto, 24, p.CENTER, p.BOLD);
		C.rot('B', bx + 30, by, C.COR.texto, 24, p.CENTER, p.BOLD);
	}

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
		if (t > 0.5) C.paragrafo('Rodando a figura 45°, cada quarto de circunferência passa a ser um segmento de uma grelha quadrada: o caminho mais curto tem 5 segmentos para cima e 3 para a direita, como no Problema 16. Só que nos cantos faltam pontos (a cinzento), por isso não são ⁸C₃ = 56 caminhos, mas sim 40.', X, y + 90, L);
	}
};
