/* =====================================================================
   Contagem — Problema 7 — Soma 14
   (Ficha 1 de Contagem do utilizador, n.º 6, que vem de um banco de problemas coreanos; pedido do utilizador, 2026-12-19)
   Dado lançado três vezes, ternos ordenados (a, b, c) com a + b + c = 14.
   Primeiro os números sem ordem, depois as ordens: 6 6 2 (3), 6 5 3 (6), 6 4 4 (3), 5 5 4 (3) ⇒ 15
   (se o maior fosse 4 ou menos, a soma seria no máximo 12; confirmado por força bruta).
   Os dados mudam com as setas ▲ ▼; com «Mostrar a solução», «◀ passo / passo ▶» mostra os casos e os 15 ternos
   (clicar num terno põe-no nos dados grandes).
   ===================================================================== */
SKETCHES['cont-p7'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], borda: [71, 85, 105], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93],
		g: [[234, 88, 12], [124, 58, 237], [22, 140, 40], [14, 116, 144]]
	};
	const CASOS = [
		{ nums: [6, 6, 2], n: 3, porque: 'o 2 pode sair em qualquer dos 3 lançamentos' },
		{ nums: [6, 5, 3], n: 6, porque: 'três números diferentes: 3 × 2 × 1 = 6' },
		{ nums: [6, 4, 4], n: 3, porque: 'o 6 pode sair em qualquer dos 3 lançamentos' },
		{ nums: [5, 5, 4], n: 3, porque: 'o 4 pode sair em qualquer dos 3 lançamentos' }
	];
	const chave = t => [...t].sort((x, y) => y - x).join(' ');
	const casoDe = t => CASOS.findIndex(c => c.nums.join(' ') === chave(t));
	const ternos = [];
	for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c === 14) ternos.push([a, b, c]);
	ternos.sort((s, t) => casoDe(s) - casoDe(t) || t.join('').localeCompare(s.join('')));
	const NPASSOS = 6;     // 0: ideia; 1–4: casos; 5: total
	let passo = 0, cxSol, dado = [3, 5, 2];

	const DX0 = 60, DY = 105, DL = 112, DG = 34;          // dados grandes
	const dx = i => DX0 + i * (DL + DG);
	const PX0 = 40, PY0 = 420, PW = 160, PH = 44, PGX = 12, PGY = 12, PL = 36;   // ternos pequenos
	const pequeno = k => ({ x: PX0 + (k % 5) * (PW + PGX), y: PY0 + Math.floor(k / 5) * (PH + PGY) });

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 3; i++) if (x >= dx(i) && x <= dx(i) + DL && y >= DY - 34 && y <= DY + DL + 34) return { i, sobe: y < DY + DL / 2 };
			if (cxSol.checked()) for (let k = 0; k < ternos.length; k++) {
				const q = pequeno(k);
				if (casoDe(ternos[k]) < passo && x >= q.x && x <= q.x + PW && y >= q.y && y <= q.y + PH) return { k };
			}
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.k !== undefined) dado = [...ternos[a.k]];
			else dado[a.i] = (dado[a.i] - 1 + (a.sobe ? 1 : 5)) % 6 + 1;
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function rot(txt, x, y, cor = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	const PONTOS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
		5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
	function face(x, y, l, v, borda, peso) {
		p.fill(255); p.stroke(...borda); p.strokeWeight(peso); p.rect(x, y, l, l, l * 0.16);
		p.noStroke(); p.fill(...COR.texto);
		for (const [i, j] of PONTOS[v]) p.circle(x + l / 2 + i * l * 0.27, y + l / 2 + j * l * 0.27, l * 0.17);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		dados();
		lado(sol, ate);
		if (sol && ate >= 1) pequenos(ate);
	};

	function dados() {
		const nomes = ['a', 'b', 'c'];
		for (let i = 0; i < 3; i++) {
			const x = dx(i), m = x + DL / 2;
			rot(nomes[i], m, DY - 50, COR.cinza, 20, p.CENTER, p.ITALIC);
			face(x, DY, DL, dado[i], COR.borda, 2.5);
			p.noStroke(); p.fill(...COR.cinza);
			p.triangle(m, DY - 26, m - 12, DY - 8, m + 12, DY - 8);
			p.triangle(m, DY + DL + 26, m - 12, DY + DL + 8, m + 12, DY + DL + 8);
		}
		const s = dado[0] + dado[1] + dado[2], ok = s === 14;
		rot(`a + b + c = ${dado.join(' + ')} = ${s}`, DX0, 300, COR.texto, 22);
		rot(ok ? '= 14 ✓' : '≠ 14', DX0 + 290, 300, ok ? COR.sim : COR.nao, 22, p.LEFT, p.BOLD);
		rot('Muda os dados com as setas ▲ ▼.', DX0, 336, COR.cinza, 16);
	}

	function lado(sol, ate) {
		const X = 520;
		let y = 60;
		rot('Quantos ternos (a, b, c) têm soma 14?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 38;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 30;
		if (ate === 0) {
			['1.º os três números, sem olhar à ordem;', '2.º as ordens de cada grupo.', '',
				'O maior número é 5 ou 6: se fosse 4 ou menos,', 'a soma seria no máximo 4 + 4 + 4 = 12.']
				.forEach(l => { rot(l, X, y, COR.texto, 17); y += 25; });
			return;
		}
		for (let k = 0; k < Math.min(ate, 4); k++) {
			const c = CASOS[k], cor = COR.g[k];
			rot(c.nums.join(', '), X, y, cor, 20, p.LEFT, p.BOLD);
			rot(`${c.n} ordens`, 900, y, cor, 19, p.RIGHT, p.BOLD); y += 23;
			if (k === ate - 1) { rot(c.porque, X + 10, y, COR.cinza, 15); y += 22; }
			y += 8;
		}
		if (ate === 5) {
			y += 4;
			rot('3 + 6 + 3 + 3 = 15 ternos', X, y, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}

	function pequenos(ate) {
		rot('Os ternos (clica num para o pôr nos dados):', PX0, PY0 - 22, COR.cinza, 15);
		ternos.forEach((t, k) => {
			const g = casoDe(t); if (g >= ate) return;
			const q = pequeno(k), cor = COR.g[g];
			p.noFill(); p.stroke(...cor); p.strokeWeight(g === ate - 1 && ate <= 4 ? 2.5 : 1.3); p.rect(q.x, q.y, PW, PH, 6);
			for (let i = 0; i < 3; i++) face(q.x + 10 + i * (PL + 12), q.y + (PH - PL) / 2, PL, t[i], cor, 1.2);
		});
	}
};
