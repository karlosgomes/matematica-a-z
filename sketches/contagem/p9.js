/* =====================================================================
   Contagem — Problema 9 — Soma par
   (Ficha 3 de Contagem do utilizador, «Soma par», que vem do Portal da OBMEP (UNICAMP); pedido do utilizador, 2026-12-19)
   Três números naturais diferentes de 1 a 30 com soma par. 15 pares e 15 ímpares; soma par ⇔ três pares ou um par e dois ímpares:
   ¹⁵C₃ = 455 e 15 × ¹⁵C₂ = 15 × 105 = 1575 ⇒ 2030 (confirmado por força bruta; é metade de ³⁰C₃ = 4060).
   Clica-se em três números para os escolher (a soma e o padrão de paridade aparecem; um 4.º clique troca o mais antigo);
   com «Mostrar a solução», «◀ passo / passo ▶» mostra a tabela das paridades, os dois casos e o total.
   ===================================================================== */
SKETCHES['cont-p9'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93],
		par: [29, 78, 216], impar: [234, 88, 12], sel: [30, 41, 59]
	};
	const NPASSOS = 4;     // 0: paridades; 1: três pares; 2: um par e dois ímpares; 3: total
	let passo = 0, cxSol, esc = [];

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
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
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
		bolas(sol ? ate : -1);
		escolha();
		lado(sol, ate);
	};

	function bolas(ate) {
		for (let n = 1; n <= 30; n++) {
			const c = centro(n), par = n % 2 === 0, base = par ? COR.par : COR.impar;
			const apagada = ate === 1 && !par;                 // no passo dos três pares, os ímpares ficam esbatidos
			const s = esc.includes(n);
			p.fill(...base.map(v => v + (255 - v) * (s ? 0 : apagada ? 0.9 : 0.78)));
			p.stroke(...(s ? COR.sel : base.map(v => v + (255 - v) * (apagada ? 0.7 : 0.3)))); p.strokeWeight(s ? 3.5 : 1.5);
			p.circle(c.x, c.y, 2 * R);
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
};
