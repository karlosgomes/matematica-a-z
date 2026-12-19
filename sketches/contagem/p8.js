/* =====================================================================
   Contagem — Problema 8 — Cinco trapézios
   (Ficha 1 de Contagem do utilizador, n.º 8, que vem de um banco de problemas coreanos; pedido do utilizador, 2026-12-19)
   Pintar os 5 trapézios (empilhados) com 3 cores: vizinhos diferentes e o de cima diferente do de baixo.
   1: 3 cores (A), 2: 2 cores (B). Casos pela cor do 3:
     3 = A: 4 com 2 cores, 5 com 1 ⇒ 3 × 2 × 1 × 2 × 1 = 12;
     3 = C (a que falta): 4 = A ⇒ 5 com 2 cores; 4 = B ⇒ 5 com 1 ⇒ 3 × 2 × 1 × (2 + 1) = 18.
   Total 30 (confirmado por força bruta); 3 × 2 × 2 × 2 × 1 = 24 está errado.
   Clicar num trapézio muda-lhe a cor (sem cor → azul → laranja → verde); conta as pinturas válidas diferentes encontradas.
   Com «Mostrar a solução», «◀ passo / passo ▶» mostra os casos com as pinturas em miniatura (1 = A, 2 = B);
   clicar numa miniatura põe-na na figura.
   ===================================================================== */
SKETCHES['cont-p8'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [203, 213, 225], fim: [29, 78, 216], sim: [22, 140, 40], nao: [220, 38, 38],
		tinta: [[29, 78, 216], [234, 88, 12], [22, 140, 40]]
	};
	const LETRA = ['A', 'B', 'C'];
	// pinturas com 1 = A, 2 = B, por caso (0: 3 = A; 1: 3 = C)
	const MINI = [[[0, 1, 0, 1, 2], [0, 1, 0, 2, 1]], [[0, 1, 2, 0, 1], [0, 1, 2, 0, 2], [0, 1, 2, 1, 2]]];
	const NPASSOS = 5;     // 0: 1 e 2; 1: 3 = A; 2: 3 = C; 3: total; 4: o erro do 24
	let passo = 0, cxSol, cor = [null, null, null, null, null], achadas = new Set(), minis = [];

	// trapézio k (0 = o de cima), como no TikZ da ficha: topo ±(1,115 + k) em y = −k, base ±(1,47 + k) em y = −k − 1
	const SX = 38, SY = 54, CX = 250, TY = 52;
	const tx = u => CX + u * SX, ty = v => TY - v * SY;
	const canto = k => [[-1.115 - k, -k], [1.115 + k, -k], [1.47 + k, -k - 1], [-1.47 - k, -k - 1]];
	const dentro = (x, y, k) => {
		const v = (TY - y) / SY; if (v > -k || v < -k - 1) return false;
		const t = -k - v, meia = 1.115 + k + t * 0.355;
		return Math.abs((x - CX) / SX) <= meia;
	};
	const valida = c => c.every(v => v !== null) && c.every((v, i) => i === 4 || v !== c[i + 1]) && c[0] !== c[4];

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Limpar', () => { cor = [null, null, null, null, null]; }, 'atalho');
		UT.botao(p, controlos, 'Esquecer as encontradas', () => { achadas = new Set(); }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let k = 0; k < 5; k++) if (dentro(x, y, k)) return { k };
			for (const m of minis) if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) return { mini: m.c };
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.mini) cor = [...a.mini];
			else cor[a.k] = cor[a.k] === null ? 0 : cor[a.k] === 2 ? null : cor[a.k] + 1;
			if (valida(cor)) achadas.add(cor.join(''));
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function rot(txt, x, y, c = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		minis = [];
		figura();
		estado();
		lado(sol, ate);
	};

	function figura() {
		for (let k = 0; k < 5; k++) {
			const c = cor[k];
			p.fill(...(c === null ? [255, 255, 255] : COR.tinta[c].map(v => v + (255 - v) * 0.25)));
			p.stroke(...COR.texto); p.strokeWeight(2);
			p.beginShape(); for (const [u, v] of canto(k)) p.vertex(tx(u), ty(v)); p.endShape(p.CLOSE);
			rot(k + 1, CX, ty(-k - 0.5) + 1, c === null ? COR.cinza : [255, 255, 255], 22, p.CENTER, p.BOLD);
		}
		// vizinhos com a mesma cor: a linha comum fica vermelha
		for (let k = 0; k < 4; k++) if (cor[k] !== null && cor[k] === cor[k + 1]) {
			p.stroke(...COR.nao); p.strokeWeight(6); p.line(tx(-1.47 - k), ty(-k - 1), tx(1.47 + k), ty(-k - 1));
		}
		// o de cima e o de baixo também têm de ser diferentes: arco à direita
		const igual = cor[0] !== null && cor[0] === cor[4];
		const x1 = tx(1.3) + 16, y1 = ty(-0.5), x2 = tx(5.3) + 16, y2 = ty(-4.5);
		p.noFill(); p.stroke(...(igual ? COR.nao : COR.claro)); p.strokeWeight(igual ? 4 : 2);
		if (!igual) p.drawingContext.setLineDash([6, 5]);
		p.bezier(x1, y1, x1 + 170, y1 - 10, x2 + 60, y2 - 120, x2, y2);
		p.drawingContext.setLineDash([]);
		rot('1 e 5 diferentes', x1 + 20, y1 - 16, igual ? COR.nao : COR.cinza, 14);
	}

	function estado() {
		let y = 370, msg, c = COR.cinza;
		const conflito = cor.some((v, i) => i < 4 && v !== null && v === cor[i + 1]) || (cor[0] !== null && cor[0] === cor[4]);
		if (conflito) { msg = 'Há dois trapézios que não podem ter a mesma cor.'; c = COR.nao; }
		else if (cor.some(v => v === null)) msg = 'Clica num trapézio para lhe mudar a cor.';
		else { msg = 'Pintura válida ✓'; c = COR.sim; }
		rot(msg, 40, y, c, 19, p.LEFT, c === COR.cinza ? p.NORMAL : p.BOLD);
		rot(`pinturas válidas diferentes que já encontraste: ${achadas.size}`, 40, y + 34, COR.texto, 17);
	}

	function mini(x, y, c) {
		const w = 34, h = 11;
		for (let k = 0; k < 5; k++) { p.fill(...COR.tinta[c[k]]); p.stroke(255); p.strokeWeight(1); p.rect(x, y + k * h, w, h); }
		p.noStroke(); p.fill(...COR.cinza); p.textSize(11); p.textAlign(p.CENTER, p.CENTER);
		p.text(c.map(v => LETRA[v]).join(''), x + w / 2, y + 5 * h + 9);
		minis.push({ x, y, w, h: 5 * h, c });
	}

	function lado(sol, ate) {
		const X = 540;
		let y = 52;
		rot('De quantas maneiras se podem pintar?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 34;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 28;
		rot('1: 3 cores (chama-lhe A);  2: 2 cores (B ≠ A).', X, y, COR.texto, 17); y += 24;
		rot('O 5 depende do 1 e do 4: separa pela cor do 3.', X, y, COR.texto, 17); y += 34;
		if (ate >= 1) {
			rot('O 3 tem a cor do 1 (A)', X, y, COR.tinta[0], 18, p.LEFT, p.BOLD); y += 23;
			rot('4: 2 cores;  5: ≠ 4 e ≠ A ⇒ 1 cor', X + 10, y, COR.cinza, 15); y += 22;
			rot('3 × 2 × 1 × 2 × 1 = 12', X + 10, y, COR.texto, 18, p.LEFT, p.BOLD);
			y += 34;
		}
		if (ate >= 2) {
			rot('O 3 tem a cor que falta (C)', X, y, COR.tinta[2], 18, p.LEFT, p.BOLD); y += 23;
			rot('4 = A ⇒ 5: 2 cores;  4 = B ⇒ 5: 1 cor', X + 10, y, COR.cinza, 15); y += 22;
			rot('3 × 2 × 1 × (2 + 1) = 18', X + 10, y, COR.texto, 18, p.LEFT, p.BOLD);
			y += 36;
		}
		if (ate >= 3) { rot('12 + 18 = 30 maneiras', X, y, COR.fim, 24, p.LEFT, p.BOLD); y += 38; }
		if (ate >= 4) {
			rot('Atenção: 3 × 2 × 2 × 2 × 1 = 24 está errado:', X, y, COR.nao, 17, p.LEFT, p.BOLD); y += 23;
			rot('se o 4 tiver a cor do 1, o 5 tem 2 cores, não 1.', X, y, COR.nao, 17);
		}
		// miniaturas à esquerda, por baixo da figura
		if (ate >= 1) {
			rot('As pinturas com 1 = A e 2 = B (clica numa para a pôr na figura):', 40, 452, COR.cinza, 15);
			rot('3 = A', 40, 500, COR.tinta[0], 17, p.LEFT, p.BOLD);
			MINI[0].forEach((c, i) => mini(96 + i * 48, 472, c));
			if (ate >= 2) { rot('3 = C', 230, 500, COR.tinta[2], 17, p.LEFT, p.BOLD); MINI[1].forEach((c, i) => mini(286 + i * 48, 472, c)); }
			if (ate >= 3) rot('5 pinturas × 6 (3 × 2 cores para o 1 e o 2) = 30', 40, 570, COR.cinza, 15);
		}
	}
};
