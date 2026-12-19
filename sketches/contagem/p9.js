/* =====================================================================
   Contagem — Problema 9 — Soma par
   (Ficha 3 de Contagem do utilizador, «Soma par», que vem do Portal da OBMEP (UNICAMP); pedido do utilizador, 2026-12-19)
   Três números naturais diferentes de 1 a 30 com soma par. 15 pares e 15 ímpares; soma par ⇔ três pares ou um par e dois ímpares:
   ¹⁵C₃ = 455 e 15 × ¹⁵C₂ = 15 × 105 = 1575 ⇒ 2030 (confirmado por força bruta; é metade de ³⁰C₃ = 4060).
   Clica-se em três números para os escolher (a soma e o padrão de paridade aparecem; um 4.º clique troca o mais antigo);
   com «Mostrar a solução», «◀ passo / passo ▶» mostra a tabela das paridades, os dois casos e o total.
   Caixa «Outra resolução: troca x ↦ 31 − x» (exclusiva com «Mostrar a solução»; pedido do utilizador, 2026-12-19): os «espelhos»
   31 − x dos números escolhidos (simetria da grelha em relação ao centro), a soma s ↦ 93 − s muda de paridade ⇒ tantas escolhas
   de soma par como de soma ímpar ⇒ ³⁰C₃ / 2 = 2030; só funciona porque há 15 pares e 15 ímpares.
   ===================================================================== */
SKETCHES['cont-p9'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93],
		par: [29, 78, 216], impar: [234, 88, 12], sel: [30, 41, 59], esp: [124, 58, 237]
	};
	const NPASSOS = 4;     // 0: paridades; 1: três pares; 2: um par e dois ímpares; 3: total
	let passo = 0, cxSol, cxOutra, esc = [];

	const COLS = 6, R = 27, GX0 = 70, GY0 = 70, GD = 66;     // grelha 6 × 5 de bolas
	const centro = n => ({ x: GX0 + ((n - 1) % COLS) * GD, y: GY0 + Math.floor((n - 1) / COLS) * GD });

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Limpar', () => { esc = []; }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxOutra = UT.caixa(p, controlos, 'Outra resolução: troca x ↦ 31 − x', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; else cxOutra.checked(false); });
		cxOutra.changed(() => { if (cxOutra.checked()) { cxSol.checked(false); passo = 0; } });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => { for (let n = 1; n <= 30; n++) { const c = centro(n); if (Math.hypot(x - c.x, y - c.y) <= R) return n; } return null; };
		cv.addEventListener('pointerdown', e => {
			const n = alvo(...pos(e)); if (!n) return;
			if (esc.includes(n)) esc = esc.filter(v => v !== n);
			else { esc.push(n); if (esc.length > 3) esc.shift(); }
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
		const outra = cxOutra.checked();
		if (outra) espelhos();
		bolas(sol ? ate : -1, outra);
		if (outra) { escolhaEspelho(); ladoOutra(); return; }
		escolha();
		lado(sol, ate);
	};

	function bolas(ate, outra) {
		for (let n = 1; n <= 30; n++) {
			const c = centro(n), par = n % 2 === 0, base = par ? COR.par : COR.impar;
			const apagada = ate === 1 && !par;                 // no passo dos três pares, os ímpares ficam esbatidos
			const s = esc.includes(n);
			p.fill(...base.map(v => v + (255 - v) * (s ? 0 : apagada ? 0.9 : 0.78)));
			p.stroke(...(s ? COR.sel : base.map(v => v + (255 - v) * (apagada ? 0.7 : 0.3)))); p.strokeWeight(s ? 3.5 : 1.5);
			p.circle(c.x, c.y, 2 * R);
			if (outra && esc.includes(31 - n)) {         // espelho de um número escolhido
				p.noFill(); p.stroke(...COR.esp); p.strokeWeight(4); p.drawingContext.setLineDash([5, 4]); p.circle(c.x, c.y, 2 * R + 8); p.drawingContext.setLineDash([]);
			}
			rot(n, c.x, c.y + 1, s ? [255, 255, 255] : apagada ? [190, 190, 190] : base, 22, p.CENTER, p.BOLD);
		}
		rot('pares', GX0 - R, GY0 + 5 * GD + 2, COR.par, 17, p.LEFT, p.BOLD);
		rot('ímpares', GX0 - R + 62, GY0 + 5 * GD + 2, COR.impar, 17, p.LEFT, p.BOLD);
	}

	function escolha() {
		const y = 450;
		if (esc.length < 3) { rot(`Clica em três números (faltam ${3 - esc.length}).`, 40, y, COR.cinza, 18); return; }
		const s = esc[0] + esc[1] + esc[2], ok = s % 2 === 0;
		rot(`${esc.join(' + ')} = ${s}`, 40, y, COR.texto, 22);
		rot(ok ? 'par ✓' : 'ímpar', 270, y, ok ? COR.sim : COR.nao, 22, p.LEFT, p.BOLD);
		const np = esc.filter(v => v % 2 === 0).length;
		rot(`${np} par${np === 1 ? '' : 'es'} e ${3 - np} ímpar${3 - np === 1 ? '' : 'es'}`, 40, y + 32, COR.cinza, 17);
	}

	function lado(sol, ate) {
		const X = 520;
		let y = 60;
		rot('Três números diferentes de 1 a 30,', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 26;
		rot('com soma par: quantas escolhas?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 36;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 28;
		rot('De 1 a 30 há 15 pares e 15 ímpares.', X, y, COR.texto, 17); y += 32;
		// tabela das paridades (o caso da escolha atual fica realçado)
		const np = esc.length === 3 ? esc.filter(v => v % 2 === 0).length : -1;
		const LIN = [[3, 'par + par + par', 'par'], [2, 'par + par + ímpar', 'ímpar'], [1, 'par + ímpar + ímpar', 'par'], [0, 'ímpar + ímpar + ímpar', 'ímpar']];
		for (const [k, txt, res] of LIN) {
			const bom = res === 'par';
			if (k === np) { p.noStroke(); p.fill(241, 245, 249); p.rect(X - 6, y - 14, 370, 28, 5); }
			rot(txt, X, y, COR.texto, 16);
			rot(`soma ${res}`, X + 200, y, bom ? COR.sim : COR.cinza, 16, p.LEFT, bom ? p.BOLD : p.NORMAL);
			if (bom && ate >= 1) rot(bom ? '✓' : '', X + 290, y, COR.sim, 16);
			y += 26;
		}
		y += 14;
		if (ate >= 1) {
			rot('três pares:', X, y, COR.par, 18, p.LEFT, p.BOLD);
			rot('¹⁵C₃ = 455', X + 190, y, COR.texto, 19, p.LEFT, p.BOLD); y += 32;
		}
		if (ate >= 2) {
			rot('um par e dois ímpares:', X, y, COR.impar, 18, p.LEFT, p.BOLD); y += 26;
			rot('15 × ¹⁵C₂ = 15 × 105 = 1575', X + 10, y, COR.texto, 19, p.LEFT, p.BOLD); y += 36;
		}
		if (ate >= 3) {
			rot('455 + 1575 = 2030', X, y, COR.fim, 24, p.LEFT, p.BOLD); y += 34;
			rot('(repara: ³⁰C₃ = 4060 e 2030 é metade)', X, y, COR.cinza, 15);
		}
	}

	// ---- outra resolução: a troca x ↦ 31 − x (simetria da grelha em relação ao centro) ----
	function espelhos() {
		const cx = GX0 + 2.5 * GD, cy = GY0 + 2 * GD;
		p.stroke(...COR.esp, 140); p.strokeWeight(2); p.drawingContext.setLineDash([6, 5]);
		for (const n of esc) { const a = centro(n), b = centro(31 - n); p.line(a.x, a.y, b.x, b.y); }
		p.drawingContext.setLineDash([]);
		p.noStroke(); p.fill(...COR.esp); p.circle(cx, cy, 8);
	}
	function escolhaEspelho() {
		const y = 440;
		if (esc.length < 3) { rot(`Clica em três números (faltam ${3 - esc.length}).`, 40, y, COR.cinza, 18); return; }
		const s = esc[0] + esc[1] + esc[2], t = 93 - s, m = esc.map(v => 31 - v);
		const par = v => v % 2 === 0 ? 'par' : 'ímpar';
		rot(`${esc.join(' + ')} = ${s}`, 40, y, COR.texto, 21);
		rot(par(s), 300, y, s % 2 === 0 ? COR.sim : COR.nao, 20, p.LEFT, p.BOLD);
		rot(`${m.join(' + ')} = ${t}`, 40, y + 34, COR.esp, 21);
		rot(par(t), 300, y + 34, t % 2 === 0 ? COR.sim : COR.nao, 20, p.LEFT, p.BOLD);
		rot(`(93 − ${s} = ${t}: a paridade muda)`, 40, y + 64, COR.cinza, 15);
	}
	function ladoOutra() {
		const X = 520;
		let y = 60;
		rot('Outra resolução: a troca x ↦ 31 − x', X, y, COR.esp, 19, p.LEFT, p.BOLD); y += 34;
		const L = [
			['Troca cada número x por 31 − x', COR.texto], ['(1 ↔ 30, 2 ↔ 29, …: a grelha roda meia volta).', COR.cinza], ['', 0],
			['• Números diferentes passam a números', COR.texto], ['   diferentes, também de 1 a 30.', COR.texto],
			['• A soma s passa a 93 − s; como 93 é ímpar,', COR.texto], ['   a soma muda sempre de paridade.', COR.texto],
			['• Trocar duas vezes volta ao início.', COR.texto], ['', 0],
			['Cada escolha de soma par corresponde a uma', COR.texto], ['só de soma ímpar, e vice-versa: há tantas', COR.texto],
			['de soma par como de soma ímpar.', COR.texto]
		];
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16); y += t ? 23 : 10; }
		y += 14;
		rot('³⁰C₃ / 2 = 4060 / 2 = 2030', X, y, COR.fim, 24, p.LEFT, p.BOLD); y += 36;
		rot('Só funciona porque há 15 pares e 15 ímpares:', X, y, COR.nao, 15, p.LEFT, p.BOLD); y += 20;
		rot('de 1 a 31, 32 − x leva pares em pares.', X, y, COR.nao, 15);
	}
};
