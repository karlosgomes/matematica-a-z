/* =====================================================================
   Contagem — Problema 11 — Cápsulas de café
   (Ficha 1 de Contagem do utilizador, n.º 10, que vem do ENEM 2026, Q139; pedido do utilizador, 2026-12-19)
   Kits de 12 cápsulas: tradicionais ≥ 2, suaves, fortes e extrafortes ≥ 1, suaves = fortes.
   Casos pelo n.º de suaves (= fortes): 1 e 1 ⇒ restam 10, tradicionais de 2 a 9 ⇒ 8; 2 e 2 ⇒ 8, de 2 a 7 ⇒ 6;
   3 e 3 ⇒ 6, de 2 a 5 ⇒ 4; 4 e 4 ⇒ 4, de 2 a 3 ⇒ 2; 5 e 5 ⇒ restam 2 < 3 ⇒ nenhum. Total 20 (confirmado por força bruta).
   As quatro quantidades mudam com as setas ▲ ▼ e as condições ficam ✓/✗; conta os kits válidos diferentes encontrados;
   com «Mostrar a solução», «◀ passo / passo ▶» preenche a tabela dos casos e mostra os kits em miniatura (clicar põe-no em cima).
   ===================================================================== */
SKETCHES['cont-p11'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93],
		sel: [234, 88, 12]
	};
	const TIPOS = [
		{ nome: 'tradicional', cor: [146, 84, 44] }, { nome: 'suave', cor: [222, 170, 90] },
		{ nome: 'forte', cor: [170, 40, 50] }, { nome: 'extraforte', cor: [40, 40, 48] }
	];
	const CASOS = [
		{ s: 1, resto: 10, t: 'de 2 a 9', n: 8 }, { s: 2, resto: 8, t: 'de 2 a 7', n: 6 },
		{ s: 3, resto: 6, t: 'de 2 a 5', n: 4 }, { s: 4, resto: 4, t: 'de 2 a 3', n: 2 }
	];
	const kitsDe = s => { const r = []; for (let t = 2; 12 - 2 * s - t >= 1; t++) r.push([t, s, s, 12 - 2 * s - t]); return r; };
	const NPASSOS = 7;     // 0: ideia; 1–4: 1 a 4 suaves; 5: 5 suaves (impossível); 6: total
	let passo = 0, cxSol, q = [4, 2, 2, 4], achados = new Set(), minis = [];

	const QX0 = 70, QG = 110, QY = 112;                  // contadores
	const qx = i => QX0 + i * QG;

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Esquecer os encontrados', () => { achados = new Set(); }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 4; i++) if (Math.abs(x - qx(i)) <= 36 && y >= QY - 52 && y <= QY + 52) return { i, sobe: y < QY };
			for (const m of minis) if (x >= m.x && x <= m.x + m.w && y >= m.y && y <= m.y + m.h) return { kit: m.k };
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.kit) q = [...a.kit];
			else q[a.i] = Math.max(0, Math.min(12, q[a.i] + (a.sobe ? 1 : -1)));
			if (condicoes().every(c => c.ok)) achados.add(q.join(','));
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function rot(txt, x, y, c = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	const total = () => q[0] + q[1] + q[2] + q[3];
	const condicoes = () => [
		{ txt: `12 cápsulas (tens ${total()})`, ok: total() === 12 },
		{ txt: 'pelo menos 2 tradicionais', ok: q[0] >= 2 },
		{ txt: 'pelo menos 1 suave, 1 forte e 1 extraforte', ok: q[1] >= 1 && q[2] >= 1 && q[3] >= 1 },
		{ txt: 'tantas suaves como fortes', ok: q[1] === q[2] }
	];

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		minis = [];
		contadores();
		kit();
		verificar();
		lado(sol, ate);
		if (sol && ate >= 1) miniaturas(Math.min(ate, 4));
	};

	function capsula(x, y, r, cor) {
		p.fill(...cor); p.stroke(255); p.strokeWeight(1.5); p.circle(x, y, 2 * r);
		p.noFill(); p.stroke(255, 255, 255, 110); p.strokeWeight(1); p.circle(x, y, 1.2 * r);
	}

	function contadores() {
		for (let i = 0; i < 4; i++) {
			const x = qx(i), t = TIPOS[i];
			rot(t.nome, x, QY - 66, t.cor, 16, p.CENTER, p.BOLD);
			p.noStroke(); p.fill(...COR.cinza);
			p.triangle(x, QY - 50, x - 12, QY - 32, x + 12, QY - 32);
			p.triangle(x, QY + 50, x - 12, QY + 32, x + 12, QY + 32);
			rot(q[i], x, QY + 1, COR.texto, 40, p.CENTER, p.BOLD);
		}
	}

	function kit() {
		const R = 14, D = 32, X0 = 40, Y0 = 210;
		p.noFill(); p.stroke(...COR.claro); p.strokeWeight(2); p.rect(X0 - 12, Y0 - 24, 12 * D + 8, 2 * D + 16, 8);
		let k = 0;
		for (let i = 0; i < 4; i++) for (let j = 0; j < q[i]; j++, k++) {
			if (k >= 24) break;
			capsula(X0 + R + (k % 12) * D, Y0 + Math.floor(k / 12) * D, R, TIPOS[i].cor);
		}
	}

	function verificar() {
		let y = 286;
		const cs = condicoes();
		for (const c of cs) { rot(c.ok ? '✓' : '✗', 40, y, c.ok ? COR.sim : COR.nao, 18, p.LEFT, p.BOLD); rot(c.txt, 64, y, COR.texto, 17); y += 24; }
		const ok = cs.every(c => c.ok);
		y += 8;
		rot(ok ? 'Kit válido ✓' : 'Ainda não é um kit válido.', 40, y, ok ? COR.sim : COR.cinza, 18, p.LEFT, ok ? p.BOLD : p.NORMAL);
		rot(`kits válidos diferentes que já encontraste: ${achados.size}`, 40, y + 28, COR.texto, 16);
	}

	function lado(sol, ate) {
		const X = 490;
		let y = 50;
		rot('Quantos kits diferentes se podem formar?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 36;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 28;
		if (ate === 0) {
			['Separa por casos, segundo o n.º de suaves', '(que é igual ao de fortes).', 'Escolhidas as tradicionais (pelo menos 2),', 'as extrafortes ficam determinadas.']
				.forEach(l => { rot(l, X, y, COR.texto, 17); y += 25; });
			return;
		}
		// tabela dos casos
		const COLS = [['suaves = fortes', 0], ['restam', 130], ['tradicionais', 200], ['kits', 340]];
		COLS.forEach(([t, dx]) => rot(t, X + dx, y, COR.cinza, 14, p.LEFT, p.BOLD)); y += 8;
		p.stroke(...COR.claro); p.strokeWeight(1.5); p.line(X, y, X + 400, y); y += 20;
		for (let k = 0; k < Math.min(ate, 4); k++) {
			const c = CASOS[k], atual = k === ate - 1;
			const cor = atual ? COR.sel : COR.texto;
			rot(`${c.s} e ${c.s}`, X + 30, y, cor, 18, p.LEFT, atual ? p.BOLD : p.NORMAL);
			rot(c.resto, X + 140, y, cor, 18, p.LEFT, atual ? p.BOLD : p.NORMAL);
			rot(c.t, X + 200, y, cor, 18, p.LEFT, atual ? p.BOLD : p.NORMAL);
			rot(c.n, X + 350, y, cor, 19, p.LEFT, p.BOLD); y += 28;
		}
		if (ate >= 5) {
			rot('5 e 5', X + 30, y, COR.nao, 18, p.LEFT, ate === 5 ? p.BOLD : p.NORMAL);
			rot('2', X + 140, y, COR.nao, 18);
			rot('faltam cápsulas', X + 200, y, COR.nao, 18);
			rot('0', X + 350, y, COR.nao, 19, p.LEFT, p.BOLD); y += 24;
			if (ate === 5) { rot('restam 2, mas são precisas 2 tradicionais + 1 extraforte = 3', X, y, COR.cinza, 14); y += 22; }
		}
		if (ate === 6) {
			y += 12;
			rot('8 + 6 + 4 + 2 = 20 kits', X, y, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}

	function miniaturas(ate) {
		const Y0 = 466, LH = 32, w = 7, h = 14;
		rot('Os kits (clica num para o pôr em cima):', 40, Y0 - 18, COR.cinza, 14);
		for (let k = 0; k < ate; k++) {
			const y = Y0 + k * LH;
			rot(`${k + 1} e ${k + 1}`, 40, y + h / 2, COR.cinza, 14);
			kitsDe(k + 1).forEach((kt, j) => {
				const x = 90 + j * (12 * w + 12);
				let c = 0;
				for (let i = 0; i < 4; i++) for (let n = 0; n < kt[i]; n++, c++) { p.fill(...TIPOS[i].cor); p.stroke(255); p.strokeWeight(1); p.rect(x + c * w, y, w, h); }
				p.noStroke(); p.fill(...COR.cinza); p.textSize(10); p.textAlign(p.CENTER, p.CENTER); p.text(kt.join('·'), x + 6 * w, y + h + 8);
				minis.push({ x, y, w: 12 * w, h, k: kt });
			});
		}
	}
};
