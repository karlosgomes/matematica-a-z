/* =====================================================================
   Contagem — Problema 19 — Caminhos numa faixa de quadrados
   (prova de acesso ao ensino superior, 2008 — n.º 24 do capítulo «Permutações e combinações»
   de coreanos/Probabilidades_muitos_variaveis_aleatorias.pdf, #4803; pedido do utilizador, 2026-12-26)
   Quadrados divididos em 3 faixas horizontais (Figura 1) e em 3 faixas verticais (Figura 2), colados alternadamente
   (1, 2, 1, 2, …); A = vértice de cima à esquerda, Bₙ = vértice de baixo à direita do n-ésimo quadrado.
   aₙ = número de caminhos mais curtos de A a Bₙ = 3n + 1 (cada quadrado acrescenta 3: os caminhos que descem por
   dentro dele); a₃ + a₇ = 10 + 22 = 32 (confirmado por contagem em Python).
   Rede: pontos onde as linhas se cruzam ou dobram; os troços sem cruzamentos pelo meio são arestas com peso
   (comprimento em terços do lado), tratadas pelo caminhos.js. O aluno escolhe Bₙ (n = 1 … 7) e desenha caminhos;
   com «Mostrar a solução», a rede dos 7 quadrados e os números quadrado a quadrado, até aₙ = 3n + 1 e a₃ + a₇ = 32.
   ===================================================================== */
SKETCHES['cont-p19'] = function (p, controlos) {
	const W = 920, H = 600, X0 = 50, Y0 = 96, S = 108, U = S / 3, NMAX = 7;
	const SUB = '₀₁₂₃₄₅₆₇₈₉';
	const B = k => (3 * k) + ',3';                                   // canto de baixo à direita do quadrado k
	const pos = id => { const [x, y] = id.split(',').map(Number); return [X0 + x * U, Y0 + y * U]; };

	// rede de n quadrados: arestas unitárias (em terços do lado), depois juntam-se os troços sem cruzamentos
	function rede(n) {
		const un = [];
		for (let k = 0; k < n; k++) {
			const x0 = 3 * k;
			for (let y = 0; y < 3; y++) { un.push([x0, y, x0, y + 1]); un.push([x0 + 3, y, x0 + 3, y + 1]); }
			for (let x = 0; x < 3; x++) { un.push([x0 + x, 0, x0 + x + 1, 0]); un.push([x0 + x, 3, x0 + x + 1, 3]); }
			if (k % 2 === 0) { for (const y of [1, 2]) for (let x = 0; x < 3; x++) un.push([x0 + x, y, x0 + x + 1, y]); }
			else { for (const x of [1, 2]) for (let y = 0; y < 3; y++) un.push([x0 + x, y, x0 + x, y + 1]); }
		}
		const viz = {}, id = (x, y) => x + ',' + y;
		const liga = (a, b) => { (viz[a] = viz[a] || new Set()).add(b); };
		for (const [x1, y1, x2, y2] of un) { liga(id(x1, y1), id(x2, y2)); liga(id(x2, y2), id(x1, y1)); }
		const reto = v => {                                          // ponto a meio de um troço reto, sem cruzamento
			if (viz[v].size !== 2) return false;
			const [[ax, ay], [bx, by]] = [...viz[v]].map(w => w.split(',').map(Number));
			return ax === bx || ay === by;
		};
		const nos = {}, arestas = [], vistas = new Set();
		for (const v in viz) if (!reto(v) || v === '0,0' || v === B(n)) nos[v] = pos(v);
		for (const v in nos) for (const w0 of viz[v]) {
			let ant = v, w = w0, peso = 1;
			while (!(w in nos)) { const seg = [...viz[w]].find(z => z !== ant); ant = w; w = seg; peso++; }
			const ch = v < w ? v + '|' + w : w + '|' + v;
			if (!vistas.has(ch)) { vistas.add(ch); arestas.push([v, w, null, peso]); }
		}
		return { nos, arestas };
	}
	const C = [null];
	for (let n = 1; n <= NMAX; n++) {
		const { nos, arestas } = rede(n);
		C.push(CAMINHOS(p, {
			W, H, nos, arestas, A: '0,0', B: B(n),
			rotulos: { '0,0': ['A', -28, -16], [B(n)]: ['B' + SUB[n], 0, 30] },
			unidade: ['terço do lado', 'terços do lado']
		}));
	}
	const NPASSOS = NMAX + 2;
	let n = 3, passo = 0, cxSol, botoesN = {};

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		for (let k = 1; k <= NMAX; k++) botoesN[k] = UT.botao(p, controlos, 'B' + SUB[k], () => escolher(k), 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, 'Recomeçar o caminho', () => C[n].recomecar(), 'atalho');
		UT.botao(p, controlos, 'Esquecer os encontrados', () => C[n].esquecer(), 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { passo = 0; escolher(cxSol.checked() ? NMAX : 3); C[NMAX].recomecar(); });
		escolher(3);
		// um só canvas para as 7 redes: os cliques vão para a rede escolhida
		for (let k = 1; k <= NMAX; k++) { const kk = k; C[k].ligar({ addEventListener: (t, f, o) => cv.addEventListener(t, e => { if (kk === n) f(e); }, o), getBoundingClientRect: () => cv.getBoundingClientRect(), get style() { return cv.style; } }); }
	};
	function escolher(k) {
		n = k;
		Object.entries(botoesN).forEach(([j, b]) => +j === n ? b.removeClass('atalho') : b.addClass('atalho'));
	}

	// linhas dos quadrados de k0 a k1 − 1 (para os que ficam fora da rede escolhida, a cinzento claro)
	function quadrados(k0, k1, cor) {
		p.stroke(...cor); p.strokeWeight(2); p.noFill();
		for (let k = k0; k < k1; k++) {
			const x = X0 + k * S;
			p.rect(x, Y0, S, S);
			for (let i = 1; i <= 2; i++) k % 2 === 0 ? p.line(x, Y0 + i * U, x + S, Y0 + i * U) : p.line(x + i * U, Y0, x + i * U, Y0 + S);
		}
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), c = C[n];
		controlos.querySelectorAll('button').forEach(b => {
			if (/passo/.test(b.textContent)) b.disabled = !sol;
			if (/^B/.test(b.textContent)) b.disabled = sol;
		});
		quadrados(n, NMAX, [226, 232, 240]);
		p.noStroke(); p.fill(148, 163, 184); p.textSize(22); p.textAlign(p.LEFT, p.CENTER); p.text('…', X0 + NMAX * S + 30, Y0 + S);
		if (sol) {
			const k = Math.min(passo, NMAX);                               // números até ao quadrado k
			c.desenha(0, {
				visivel: v => passo > 0 && +v.split(',')[0] <= 3 * k,
				cor: v => {
					const [x, y] = v.split(',').map(Number);
					if (y === 3 && x % 3 === 0 && x > 0) return c.COR.sim;       // os cantos Bₖ
					return passo <= NMAX && x > 3 * (k - 1) ? c.COR.novo : c.COR.texto;
				}
			});
		} else c.desenha(-1);
		// rótulos dos outros Bₖ
		for (let k = 1; k <= NMAX; k++) {
			if (k === n) continue;
			const [x, y] = pos(B(k));
			if (k > n) { p.noStroke(); p.fill(203, 213, 225); p.circle(x, y, 8); }
			c.rot('B' + SUB[k], x, y + 30, k < n ? c.COR.texto : [148, 163, 184], 20, p.CENTER, p.BOLD);
		}
		if (!sol) {
			c.rot(`Escolhe o ponto B${SUB[n]} e desenha caminhos mais curtos de A até B${SUB[n]}, seguindo as linhas.`, 40, 290, c.COR.texto, 18, p.LEFT, p.BOLD);
			c.estado(40, 330);
		} else texto();
	};

	function texto() {
		const c = C[NMAX], X = 40, L = 840;
		let y = 280;
		c.rot(`passo ${passo + 1} de ${NPASSOS}`, X, y, c.COR.cinza, 15, p.LEFT); y += 26;
		y = c.paragrafo('Em cada ponto escreve-se de quantas maneiras lá se chega pelo caminho mais curto (só para a direita e para baixo): a soma dos números dos pontos de onde se pode vir. Um quadrado de cada vez.', X, y, L);
		const k = Math.min(passo, NMAX);
		if (passo >= 1) {
			const lista = [];
			for (let j = 1; j <= k; j++) lista.push(`a${SUB[j]} = ${c.num[B(j)]}`);
			y = c.paragrafo(lista.join('    '), X, y + 4, L, c.COR.sim, 19, p.BOLD);
		}
		if (passo === 1) y = c.paragrafo('No quadrado da Figura 1 só se desce pelos lados: o lado esquerdo tem 1 em todos os pontos e, no lado direito, cada ponto junta o de cima e o da esquerda.', X, y + 4, L);
		if (passo === 2) y = c.paragrafo('No quadrado da Figura 2 só se desce pelo lado esquerdo e pelos dois riscos verticais, a partir de cima: cada um traz 1 caminho ao lado de baixo.', X, y + 4, L);
		if (passo >= 3 && passo <= NMAX) y = c.paragrafo('Em cada quadrado, o canto de baixo à direita recebe o número do canto de baixo à esquerda, mais 3 caminhos que descem por dentro do quadrado.', X, y + 4, L);
		if (passo === NPASSOS - 1) {
			y = c.paragrafo('Começa em 4 e cada quadrado acrescenta 3: aₙ = 4 + 3(n − 1) = 3n + 1 (progressão aritmética de razão 3).', X, y + 4, L);
			c.rot('a₃ + a₇ = 10 + 22 = 32', X, y + 26, c.COR.sim, 28, p.LEFT, p.BOLD);
		}
	}
};
