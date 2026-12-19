/* =====================================================================
   Contagem — Problema 6 — Bilhetes para a peça de teatro
   (Problem of the Week D, «Come Get Your Tickets!», CEMC, Universidade de Waterloo, 2025; pedido do utilizador, 2026-12-19)
   Bilhetes de 4 algarismos de 0 a 9 (com repetição) ⇒ 10⁴ = 10 000 casos possíveis.
   Soma ≥ 34 ⇒ falta 0, 1 ou 2 para 36 = 9 + 9 + 9 + 9:
     36: 9999 (1); 35: um 8 e três 9 (4); 34: um 7 e três 9 (4) ou dois 8 e dois 9 (⁴C₂ = 6) ⇒ 10.
   Favoráveis 15 ⇒ P = 15/10 000 = 3/2000 = 0,0015 (confirmado por força bruta).
   Clica-se nas setas (ou na metade de cima/de baixo) de cada algarismo para o mudar; «Bilhete ao acaso» e «Tirar 1000»
   simulam a distribuição; com «Mostrar a solução», «◀ passo / passo ▶» mostra os 15 bilhetes favoráveis por grupos
   (clicar num deles põe-no no bilhete grande).
   ===================================================================== */
SKETCHES['cont-p6'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], papel: [255, 247, 230], borda: [180, 120, 40],
		s36: [234, 88, 12], s35: [124, 58, 237], s34: [22, 140, 40], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93]
	};
	// os 15 bilhetes favoráveis, por grupos (passos 1, 2, 3)
	const todos = [];
	for (let n = 0; n < 10000; n++) { const d = String(n).padStart(4, '0').split('').map(Number); if (d[0] + d[1] + d[2] + d[3] >= 34) todos.push(d); }
	const soma = d => d.reduce((a, b) => a + b, 0);
	const GRUPOS = [
		{ s: 36, cor: 's36', titulo: 'soma 36 (falta 0): 9999', n: 1, conta: ['só há um: todos os algarismos são 9'] },
		{ s: 35, cor: 's35', titulo: 'soma 35 (falta 1): um 8, três 9', n: 4, conta: ['o 8 pode estar em qualquer um dos 4 lugares'] },
		{ s: 34, cor: 's34', titulo: 'soma 34 (falta 2):', n: 10, conta: ['um 7 e três 9: 4 lugares para o 7 ⇒ 4', 'dois 8 e dois 9: lugares dos 8: ⁴C₂ = 6', '4 + 6 = 10'] }
	];
	const NPASSOS = 5;     // 0: ideia; 1–3: somas 36, 35, 34; 4: probabilidade
	let passo = 0, cxSol, dig = [4, 0, 7, 2], tirados = 0, bons = 0;

	// geometria do bilhete grande
	const BX = 40, BY = 50, BW = 430, BH = 220, CX0 = 78, CW = 82, CG = 14, CY = 105, CH = 110;
	const cx = i => CX0 + i * (CW + CG);
	// bilhetes pequenos (por baixo)
	const PX0 = 40, PY0 = 418, PW = 158, PH = 42, PGX = 14, PGY = 16;
	const pequeno = k => ({ x: PX0 + (k % 5) * (PW + PGX), y: PY0 + Math.floor(k / 5) * (PH + PGY) });
	const tem7 = d => d.includes(7) ? 0 : 1;   // na soma 34: primeiro os do 7, depois os dos dois 8
	const ordem = [...todos].sort((a, b) => soma(b) - soma(a) || tem7(a) - tem7(b) || b.join('').localeCompare(a.join('')));
	const grupoDe = d => soma(d) === 36 ? 1 : soma(d) === 35 ? 2 : 3;

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '🎲 Bilhete ao acaso', () => { tirar(1); }, 'atalho');
		UT.botao(p, controlos, 'Tirar 1000', () => { tirar(1000); }, 'atalho');
		UT.botao(p, controlos, 'Recomeçar', () => { tirados = 0; bons = 0; }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 4; i++) if (x >= cx(i) && x <= cx(i) + CW && y >= CY - 34 && y <= CY + CH + 34) return { i, sobe: y < CY + CH / 2 };
			if (cxSol.checked()) for (let k = 0; k < ordem.length; k++) {
				const q = pequeno(k);
				if (grupoDe(ordem[k]) <= passo && x >= q.x && x <= q.x + PW && y >= q.y && y <= q.y + PH) return { k };
			}
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.k !== undefined) dig = [...ordem[a.k]];
			else dig[a.i] = (dig[a.i] + (a.sobe ? 1 : 9)) % 10;
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function tirar(n) {
		for (let k = 0; k < n; k++) {
			const d = [0, 0, 0, 0].map(() => Math.floor(Math.random() * 10));
			tirados++; if (soma(d) >= 34) bons++;
			if (k === n - 1) dig = d;
		}
	}

	function rot(txt, x, y, cor = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	// bilhete com as pontas recortadas (meias-luas nos lados)
	function forma(x, y, w, h, r, cor, borda, peso) {
		p.fill(...cor); p.stroke(...borda); p.strokeWeight(peso);
		p.beginShape();
		p.vertex(x, y); p.vertex(x + w, y); p.vertex(x + w, y + h / 2 - r);
		for (let a = -90; a <= 90; a += 10) p.vertex(x + w - r * Math.cos(a * Math.PI / 180), y + h / 2 + r * Math.sin(a * Math.PI / 180));
		p.vertex(x + w, y + h); p.vertex(x, y + h); p.vertex(x, y + h / 2 + r);
		for (let a = 90; a >= -90; a -= 10) p.vertex(x + r * Math.cos(a * Math.PI / 180), y + h / 2 + r * Math.sin(a * Math.PI / 180));
		p.endShape(p.CLOSE);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		bilheteGrande();
		simulacao();
		lado(sol, ate);
		if (sol && ate >= 1) pequenos(ate);
	};

	function bilheteGrande() {
		forma(BX, BY, BW, BH, 22, COR.papel, COR.borda, 2);
		rot('PEÇA DE TEATRO DA ESCOLA', BX + BW / 2, BY + 22, COR.borda, 15, p.CENTER, p.BOLD);
		for (let i = 0; i < 4; i++) {
			const x = cx(i);
			p.fill(255); p.stroke(...COR.borda); p.strokeWeight(1.5); p.rect(x, CY, CW, CH, 8);
			rot(dig[i], x + CW / 2, CY + CH / 2 + 2, COR.texto, 78, p.CENTER, p.BOLD);
			p.noStroke(); p.fill(...COR.cinza);
			const m = x + CW / 2;
			p.triangle(m, CY - 26, m - 13, CY - 8, m + 13, CY - 8);
			p.triangle(m, CY + CH + 26, m - 13, CY + CH + 8, m + 13, CY + CH + 8);
		}
		const s = soma(dig), ok = s >= 34;
		rot(`soma: ${dig.join(' + ')} = ${s}`, BX + 10, 306, COR.texto, 22);
		rot(ok ? '≥ 34 ✓' : '< 34', BX + 290, 306, ok ? COR.sim : COR.nao, 22, p.LEFT, p.BOLD);
	}

	function simulacao() {
		if (!tirados) { rot('Muda os algarismos nas setas ou tira bilhetes ao acaso.', BX + 10, 346, COR.cinza, 16); return; }
		rot(`bilhetes tirados: ${tirados.toLocaleString('pt-PT')}   com soma ≥ 34: ${bons}`, BX + 10, 340, COR.texto, 17);
		rot(`frequência relativa: ${UT.fmt(bons / tirados, 4)}`, BX + 10, 366, COR.cinza, 17);
	}

	function lado(sol, ate) {
		const X = 505;
		let y = 66;
		rot('casos possíveis:', X, y, COR.texto, 18); y += 26;
		rot('10 × 10 × 10 × 10 = 10 000', X + 10, y, COR.texto, 18); y += 38;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 30;
		if (ate === 0) {
			rot('A maior soma é 9 + 9 + 9 + 9 = 36.', X, y, COR.texto, 18); y += 26;
			rot('Soma ≥ 34 ⇒ faltam 0, 1 ou 2 para 36.', X, y, COR.texto, 18);
			return;
		}
		for (let k = 1; k <= Math.min(ate, 3); k++) {
			const g = GRUPOS[k - 1], c = COR[g.cor];
			rot(g.titulo, X, y, c, 18, p.LEFT, p.BOLD);
			rot(`${g.n}`, 900, y, c, 19, p.RIGHT, p.BOLD); y += 24;
			if (k === ate) { g.conta.forEach(l => { rot(l, X + 10, y, COR.cinza, 15); y += 19; }); }
			y += 8;
		}
		if (ate === 4) {
			y += 4;
			rot('favoráveis: 1 + 4 + 10 = 15', X, y, COR.texto, 19); y += 34;
			rot('P = 15/10 000 = 3/2000 = 0,0015', X, y, COR.fim, 22, p.LEFT, p.BOLD);
		}
	}

	function pequenos(ate) {
		rot('Bilhetes com soma ≥ 34 (clica num para o pôr em cima):', PX0, PY0 - 22, COR.cinza, 15);
		ordem.forEach((d, k) => {
			const gr = grupoDe(d); if (gr > ate) return;
			const q = pequeno(k), c = COR[GRUPOS[gr - 1].cor];
			forma(q.x, q.y, PW, PH, 7, [255, 255, 255], c, gr === ate && ate <= 3 ? 2.5 : 1.5);
			rot(d.join(' '), q.x + PW / 2, q.y + PH / 2 + 1, c, 24, p.CENTER, p.BOLD);
		});
	}
};
