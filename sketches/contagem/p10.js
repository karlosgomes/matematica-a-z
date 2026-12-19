/* =====================================================================
   Contagem — Problema 10 — Bolas numeradas
   (Ficha 1 de Contagem do utilizador, n.º 7, que vem de um banco de problemas coreanos; pedido do utilizador, 2026-12-19)
   Saco com bolas 0, 1, 2, 3; tiram-se três com reposição: a, b, c. Ternos com bc/a inteiro, por casos segundo a:
     a = 0: a fração não existe (0); a = 1: 16; a = 2: bc par ⇒ 16 − 2 × 2 = 12; a = 3: bc múltiplo de 3 ⇒ 16 − 2 × 2 = 12.
   Total 40 (confirmado por força bruta).
   As bolas a, b, c mudam com as setas ▲ ▼; a tabela b × c mostra bc com a casa atual realçada; com «Mostrar a solução»,
   «◀ passo / passo ▶» percorre os valores de a (casas que servem a verde) e soma; clicar numa casa muda b e c.
   ===================================================================== */
SKETCHES['cont-p10'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], bola: [241, 245, 249], fim: [29, 78, 216],
		sim: [22, 140, 40], nao: [190, 24, 93], verde: [220, 252, 231], vermelho: [254, 226, 226], sel: [234, 88, 12]
	};
	const CASOS = [
		{ a: 0, n: 0, txt: ['a = 0: a fração não existe'], conta: '0' },
		{ a: 1, n: 16, txt: ['a = 1: bc é sempre divisível por 1'], conta: '16' },
		{ a: 2, n: 12, txt: ['a = 2: bc tem de ser par;', 'só é ímpar se b e c forem 1 ou 3: 2 × 2 = 4'], conta: '16 − 4 = 12' },
		{ a: 3, n: 12, txt: ['a = 3: bc tem de ser múltiplo de 3 (o 0 também é);', 'só não é se b e c forem 1 ou 2: 2 × 2 = 4'], conta: '16 − 4 = 12' }
	];
	const NPASSOS = 6;     // 0: ideia; 1–4: a = 0, 1, 2, 3; 5: total
	let passo = 0, cxSol, bola = [2, 3, 1];

	const BX0 = 70, BY = 124, BR = 48, BG = 120;          // bolas a, b, c
	const bx = i => BX0 + i * BG;
	const TX = 120, TY = 362, TC = 54;                    // tabela b (colunas) × c (linhas)

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); if (passo >= 1 && passo <= 4) bola[0] = passo - 1; }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 3; i++) if (Math.abs(x - bx(i)) <= BR && y >= BY - BR - 32 && y <= BY + BR + 32) return { i, sobe: y < BY };
			const j = Math.floor((x - TX) / TC), k = Math.floor((y - TY) / TC);
			if (j >= 0 && j < 4 && k >= 0 && k < 4) return { b: j, c: k };
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.b !== undefined) { bola[1] = a.b; bola[2] = a.c; }
			else bola[a.i] = (bola[a.i] + (a.sobe ? 1 : 3)) % 4;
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
		bolas();
		tabela(sol && ate >= 1 && ate <= 4);
		lado(sol, ate);
	};

	function bolas() {
		const nomes = ['a', 'b', 'c'];
		for (let i = 0; i < 3; i++) {
			const x = bx(i);
			rot(nomes[i], x, BY - BR - 44, COR.cinza, 20, p.CENTER, p.ITALIC);
			p.fill(...COR.bola); p.stroke(...COR.texto); p.strokeWeight(2); p.circle(x, BY, 2 * BR);
			p.noStroke(); p.fill(255); p.circle(x - BR * 0.35, BY - BR * 0.4, BR * 0.5);
			rot(bola[i], x, BY + 2, COR.texto, 46, p.CENTER);
			p.fill(...COR.cinza);
			p.triangle(x, BY - BR - 26, x - 12, BY - BR - 8, x + 12, BY - BR - 8);
			p.triangle(x, BY + BR + 26, x - 12, BY + BR + 8, x + 12, BY + BR + 8);
		}
		const [a, b, c] = bola;
		let txt, ok;
		if (a === 0) { txt = `bc / a = ${b * c} / 0`; ok = null; }
		else { txt = `bc / a = ${b} × ${c} / ${a} = ${b * c} / ${a}`; ok = (b * c) % a === 0; }
		rot(txt, 30, 250, COR.texto, 21);
		rot(ok === null ? 'não existe' : ok ? 'inteiro ✓' : 'não é inteiro', 300, 250, ok ? COR.sim : COR.nao, 20, p.LEFT, p.BOLD);
		rot('Muda as bolas com as setas ▲ ▼ ou clica numa casa da tabela.', 30, 280, COR.cinza, 15);
	}

	function tabela(pintar) {
		const a = bola[0];
		rot(`bc  (com a = ${a})`, TX + 2 * TC, TY - 58, COR.texto, 17, p.CENTER, p.BOLD);
		rot('b', TX + 2 * TC, TY - 34, COR.cinza, 15, p.CENTER, p.ITALIC);
		rot('c', TX - 48, TY + 2 * TC, COR.cinza, 15, p.CENTER, p.ITALIC);
		for (let j = 0; j < 4; j++) { rot(j, TX + j * TC + TC / 2, TY - 10, COR.cinza, 15, p.CENTER); rot(j, TX - 14, TY + j * TC + TC / 2, COR.cinza, 15, p.CENTER); }
		for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
			const v = j * k, x = TX + j * TC, y = TY + k * TC;
			let f = [255, 255, 255];
			if (pintar) f = a === 0 ? COR.claro : v % a === 0 ? COR.verde : COR.vermelho;
			p.fill(...f); p.stroke(...COR.claro); p.strokeWeight(1.5); p.rect(x, y, TC, TC);
			rot(v, x + TC / 2, y + TC / 2 + 1, pintar && a > 0 && v % a !== 0 ? COR.nao : COR.texto, 20, p.CENTER, p.BOLD);
		}
		p.noFill(); p.stroke(...COR.sel); p.strokeWeight(3.5); p.rect(TX + bola[1] * TC + 1.5, TY + bola[2] * TC + 1.5, TC - 3, TC - 3);
	}

	function lado(sol, ate) {
		const X = 470;
		let y = 50;
		rot('Quantos ternos (a, b, c) dão bc/a inteiro?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 36;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 30;
		if (ate === 0) {
			['Separa por casos, segundo o valor de a.', 'Para b e c há sempre 4 × 4 = 16 hipóteses', '(as 16 casas da tabela).']
				.forEach(l => { rot(l, X, y, COR.texto, 17); y += 25; });
			return;
		}
		for (let k = 0; k < Math.min(ate, 4); k++) {
			const cs = CASOS[k], atual = k === ate - 1;
			if (atual) {
				cs.txt.forEach(l => { rot(l, X, y, COR.texto, 16); y += 22; });
				rot(cs.conta, X + 10, y, COR.sel, 20, p.LEFT, p.BOLD); y += 34;
			} else {
				rot(`a = ${cs.a}`, X, y, COR.cinza, 17);
				rot(`${cs.n}`, X + 120, y, COR.texto, 18, p.LEFT, p.BOLD); y += 28;
			}
		}
		if (ate === 5) {
			y += 6;
			rot('0 + 16 + 12 + 12 = 40 ternos', X, y, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}
};
