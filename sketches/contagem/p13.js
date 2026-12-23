/* =====================================================================
   Contagem — Problema 13 — O número preferido
   (Problem of the Week D, «Favourite Number 2», CEMC, Universidade de Waterloo, 2026; pedido do utilizador, 2026-12-19)
   Números de três algarismos com soma dos algarismos 9: c + d + u = 9, c ≥ 1. Com a = c − 1: a + d + u = 8, tudo ≥ 0.
   Resolução pedida pelo utilizador (bolas e separadores, fora do programa): 8 bolas e 2 separadores em fila, ¹⁰C₂ = 45;
   nenhum algarismo passa de 9. P = 1/45. Caixa «Resolução por casos» (no programa): c = 1, …, 9 dá 9 + 8 + … + 1 = 45.
   Os algarismos mudam com ▲▼; «Ao acaso» escolhe um dos 45; com a solução, a fila de bolas e separadores (clicar num lugar
   põe ou tira um separador) acompanha o número, e a grelha dos 45 números aparece (clicar num põe-no nos algarismos).
   ===================================================================== */
SKETCHES['cont-p13'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93],
		bola: [234, 88, 12], sep: [30, 41, 59], g: [[29, 78, 216], [124, 58, 237], [22, 140, 40]], sel: [234, 88, 12]
	};
	const NUMS = []; for (let n = 100; n < 1000; n++) { const c = Math.floor(n / 100), d = Math.floor(n / 10) % 10, u = n % 10; if (c + d + u === 9) NUMS.push([c, d, u]); }
	const NPASSOS = 5;     // 0: c − 1; 1: bolas e separadores; 2: ¹⁰C₂; 3: nenhum passa de 9 (grelha); 4: P
	let passo = 0, cxSol, cxCasos, dig = [3, 2, 4], celulas = [], sim, vinnie = null;

	const DX0 = 60, DY = 70, DW = 90, DH = 110, DG = 20;
	const dx = i => DX0 + i * (DW + DG);
	const FX0 = 40, FY = 330, FS = 40;                    // fila de 10 lugares
	const soma = () => dig[0] + dig[1] + dig[2];
	const valido = () => dig[0] >= 1 && soma() === 9;
	// fila: a = c − 1 bolas, separador, d bolas, separador, u bolas
	const fila = () => { const a = dig[0] - 1; return [...Array(a).fill(0), 1, ...Array(dig[1]).fill(0), 1, ...Array(dig[2]).fill(0)]; };
	const deFila = f => { const s = f.map((v, i) => v ? i : -1).filter(i => i >= 0); return [s[0] + 1, s[1] - s[0] - 1, 9 - s[1]]; };

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '🎲 Ao acaso', () => { dig = [...NUMS[Math.floor(Math.random() * NUMS.length)]]; }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxCasos = UT.caixa(p, controlos, 'Resolução por casos', false);
		UT.quebra(p, controlos);
		// simulação visual (2026-12-23, pedido do utilizador; simulacao.js): o número de Ayumi é o que está em cima;
		// em cada experiência, Vinnie escreve ao acaso um dos 45 números de soma 9
		sim = SIMULACAO(p, { caixa: { x: 22, y: 418, w: 430, h: 176 }, P: 1 / 45, Ptex: '1/45 ≈ 0,022', fMin: 0.06, nInicial: 100,
			experiencia: () => { vinnie = NUMS[Math.floor(Math.random() * NUMS.length)]; return valido() && vinnie.join('') === dig.join(''); } });
		sim.botoes(controlos);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; else cxCasos.checked(false); });
		cxCasos.changed(() => { if (cxCasos.checked()) { cxSol.checked(false); passo = 0; } });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 3; i++) if (x >= dx(i) && x <= dx(i) + DW && y >= DY - 34 && y <= DY + DH + 34) return { i, sobe: y < DY + DH / 2 };
			if (filaVisivel() && valido()) for (let k = 0; k < 10; k++) if (Math.abs(x - (FX0 + k * FS + FS / 2)) < FS / 2 && Math.abs(y - FY) < 26) return { k };
			for (const c of celulas) if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return { n: c.n };
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.n) dig = [...a.n];
			else if (a.k !== undefined) {           // tocar num lugar: o separador mais perto passa para aqui (ficam sempre 2)
				const f = fila(); if (!f[a.k]) {
					const s = f.map((v, i) => v ? i : -1).filter(i => i >= 0);
					const mais = Math.abs(s[0] - a.k) <= Math.abs(s[1] - a.k) ? 0 : 1;
					f[s[mais]] = 0; f[a.k] = 1; dig = deFila(f);
				}
			} else {
				const lo = a.i === 0 ? 1 : 0;
				dig[a.i] = a.sobe ? (dig[a.i] === 9 ? lo : dig[a.i] + 1) : (dig[a.i] === lo ? 9 : dig[a.i] - 1);
			}
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};
	const filaVisivel = () => cxSol.checked() && passo >= 1;

	function rot(txt, x, y, c = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), casos = cxCasos.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		celulas = [];
		sim.passo();
		algarismos();
		if (filaVisivel()) desenhaFila();
		else rot('Muda os algarismos com as setas ▲ ▼ ou escolhe um número ao acaso.', DX0, FY, COR.cinza, 16);
		if (sol) lado(ate); else if (casos) ladoCasos(); else rot('Quantos números de três algarismos têm soma 9?', 470, 60, COR.texto, 19, p.LEFT, p.BOLD);
		if ((sol && ate >= 3) || casos) grelha(casos);
		else {          // sem a grelha dos 45, a simulação por baixo
			sim.desenha(sol);
			const t = !valido() ? 'O número de Ayumi (em cima) tem de ter soma 9.' : vinnie ? `Vinnie escreveu ${vinnie.join('')}` + (vinnie.join('') === dig.join('') ? ' — acertou!' : '') : '';
			if (t) rot(t, 470, 440, valido() ? [124, 58, 237] : [190, 24, 93], 16, p.LEFT, p.BOLD);
		}
	};

	function algarismos() {
		const nomes = ['centenas', 'dezenas', 'unidades'];
		for (let i = 0; i < 3; i++) {
			const x = dx(i), m = x + DW / 2;
			p.fill(255); p.stroke(...COR.g[i]); p.strokeWeight(2.5); p.rect(x, DY, DW, DH, 8);
			rot(dig[i], m, DY + DH / 2 + 2, COR.g[i], 72, p.CENTER, p.BOLD);
			p.noStroke(); p.fill(...COR.cinza);
			p.triangle(m, DY - 26, m - 12, DY - 8, m + 12, DY - 8);
			p.triangle(m, DY + DH + 26, m - 12, DY + DH + 8, m + 12, DY + DH + 8);
			rot(nomes[i], m, DY + DH + 44, COR.g[i], 14, p.CENTER);
		}
		const ok = valido();
		rot(`${dig.join(' + ')} = ${soma()}`, DX0, 278, COR.texto, 22);
		rot(ok ? 'soma 9 ✓' : 'soma ≠ 9', DX0 + 200, 278, ok ? COR.sim : COR.nao, 20, p.LEFT, p.BOLD);
	}

	function desenhaFila() {
		if (!valido()) { rot('Este número não tem soma 9: não há fila.', FX0, FY, COR.nao, 16); return; }
		const f = fila(), s = f.map((v, i) => v ? i : -1).filter(i => i >= 0);
		const grupo = k => k < s[0] ? 0 : k < s[1] ? 1 : 2;
		for (let k = 0; k < 10; k++) {
			const x = FX0 + k * FS + FS / 2;
			if (f[k]) { p.stroke(...COR.sep); p.strokeWeight(5); p.line(x, FY - 22, x, FY + 22); }
			else { p.noStroke(); p.fill(...COR.g[grupo(k)]); p.circle(x, FY, 26); }
			if (passo >= 2) rot(k + 1, x, FY + 36, COR.cinza, 12, p.CENTER);
		}
		const t = `${dig[0] - 1} bola${dig[0] - 1 === 1 ? '' : 's'} | ${dig[1]} bola${dig[1] === 1 ? '' : 's'} | ${dig[2]} bola${dig[2] === 1 ? '' : 's'}   →   c − 1 = ${dig[0] - 1}, d = ${dig[1]}, u = ${dig[2]}`;
		rot(t, FX0, FY + (passo >= 2 ? 60 : 42), COR.texto, 15);
	}

	function lado(ate) {
		const X = 470;
		let y = 50;
		rot('Quantos números de três algarismos têm soma 9?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 30;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 28;
		const L = [];
		L.push(['Sejam c, d e u os algarismos: c + d + u = 9, com c ≥ 1.', COR.texto]);
		L.push(['Tira-se 1 às centenas: c − 1 + d + u = 8, tudo ≥ 0.', COR.texto]);
		if (ate >= 1) { L.push(['', 0]); L.push(['Cada número é uma fila de 8 bolas e 2 separadores:', COR.texto]);
			L.push(['bolas antes, entre e depois dos separadores', COR.cinza]); L.push(['= c − 1, d e u (clica num lugar da fila).', COR.cinza]); }
		if (ate >= 2) { L.push(['', 0]); L.push(['Escolhem-se os 2 lugares dos separadores', COR.texto]); L.push(['entre os 10: ¹⁰C₂ = 45 filas.', COR.texto]); }
		if (ate >= 3) { L.push(['', 0]); L.push(['Nenhum algarismo passa de 9 (c − 1, d, u ≤ 8):', COR.texto]); L.push(['servem os 45 (todos em baixo).', COR.texto]); }
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16); y += t ? 22 : 10; }
		if (ate >= 4) {
			y += 14;
			rot('Vinnie escreve um dos 45, ao acaso:', X, y, COR.texto, 17); y += 34;
			rot('P = 1/45', X, y, COR.fim, 26, p.LEFT, p.BOLD); y += 30;
			rot('(bolas e separadores: fora do programa; ver «Resolução por casos»)', X, y, COR.cinza, 13);
		}
	}

	function ladoCasos() {
		const X = 470;
		let y = 50;
		rot('Resolução por casos', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 30;
		rot('Separa-se pelo algarismo das centenas, c (de 1 a 9).', X, y, COR.texto, 16); y += 22;
		rot('d + u = 9 − c: há 10 − c maneiras (de d = 0 a d = 9 − c).', X, y, COR.texto, 16); y += 32;
		for (let c = 1; c <= 9; c++) {
			const col = (c - 1) % 3, lin = Math.floor((c - 1) / 3);
			rot(`c = ${c}: ${10 - c}`, X + col * 140, y + lin * 26, c === dig[0] ? COR.sel : COR.texto, 17, p.LEFT, c === dig[0] ? p.BOLD : p.NORMAL);
		}
		y += 3 * 26 + 14;
		rot('9 + 8 + 7 + … + 1 = 45', X, y, COR.texto, 20, p.LEFT, p.BOLD); y += 36;
		rot('P = 1/45', X, y, COR.fim, 26, p.LEFT, p.BOLD);
	}

	function grelha(porCasos) {
		const X0 = 22, Y0 = 444, CW = 58, CH = 38;
		rot(porCasos ? 'Os 45 números (uma linha por algarismo das centenas):' : 'Os 45 números (clica num para o pôr em cima):', X0, Y0 - 18, COR.cinza, 14);
		NUMS.forEach(([c, d, u], k) => {
			// por casos: coluna = c; sem casos: 15 colunas
			let x, y, w = CW - 6, h = CH - 8;
			if (porCasos) { const i = NUMS.slice(0, k).filter(n => n[0] === c).length; x = X0 + i * 88; y = Y0 + (c - 1) * 18.5 - 6; w = 80; h = 17; }
			else { x = X0 + (k % 15) * CW; y = Y0 + Math.floor(k / 15) * CH; }
			const atual = c === dig[0] && d === dig[1] && u === dig[2];
			p.fill(atual ? [255, 237, 213] : 255); p.stroke(...(atual ? COR.sel : COR.claro)); p.strokeWeight(atual ? 2.5 : 1.2); p.rect(x, y, w, h, 4);
			rot(`${c}${d}${u}`, x + w / 2, y + h / 2 + 1, atual ? COR.sel : COR.texto, porCasos ? 13 : 17, p.CENTER, atual ? p.BOLD : p.NORMAL);
			celulas.push({ x, y, w, h, n: [c, d, u] });
		});
	}
};
