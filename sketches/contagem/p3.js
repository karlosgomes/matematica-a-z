/* =====================================================================
   Contagem — Problema 3 — A banca de cachorros-quentes
   (Problem of the Week D, «Lunchtime», CEMC, Universidade de Waterloo; pedido do utilizador, 2026-12-19)
   125 clientes; ketchup 82, picles 47, mostarda 80; mostarda e ketchup sem picles 32; mostarda e picles sem ketchup 5;
   os três = 2 × nenhum; exatamente dois = 2 × os três.
   Nenhum x, os três 2x, exatamente dois 4x ⇒ ketchup e picles sem mostarda 4x − 37; só ketchup 87 − 6x;
   só picles 79 − 6x; só mostarda 43 − 2x; soma 209 − 7x = 125 ⇒ x = 12 ⇒ os três: 2x = 24.
   Diagrama de Venn de três círculos com as regiões em função de x, uma por passo (◀ passo / passo ▶, só com
   «Mostrar a solução»); no fim, a equação e os valores (15, 11, 24, 32, 7, 5, 19, 12).
   ===================================================================== */
SKETCHES['cont-p3'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		K: [200, 40, 40], P: [34, 139, 60], M: [190, 140, 0],
		texto: [30, 41, 59], cinza: [100, 116, 139], novo: [239, 108, 0], fim: [22, 140, 40]
	};
	const NOME = { K: 'ketchup', P: 'picles', M: 'mostarda' };
	const RAIO = 120, C = { K: { x: 190, y: 200 }, P: { x: 322, y: 200 }, M: { x: 256, y: 312 } };
	// regiões: expressão em x, valor com x = 12, passo em que aparece, explicação
	const REG = [
		{ k: '', x: 455, y: 430, e: 'x', v: 12, passo: 1, t: 'Seja x o número de clientes sem nenhum condimento.' },
		{ k: 'KPM', x: 256, y: 238, e: '2x', v: 24, passo: 2, t: 'Os três condimentos: o dobro de nenhum, 2x.' },
		{ k: 'KM', x: 196, y: 282, e: '32', v: 32, passo: 3, t: 'Mostarda e ketchup sem picles: 32 (é dado).' },
		{ k: 'PM', x: 316, y: 282, e: '5', v: 5, passo: 4, t: 'Mostarda e picles sem ketchup: 5 (é dado).' },
		{ k: 'KP', x: 256, y: 165, e: '4x − 37', v: 11, passo: 5, t: 'Exatamente dois: 4x. Ketchup e picles sem mostarda: 4x − 32 − 5 = 4x − 37.' },
		{ k: 'K', x: 130, y: 172, e: '87 − 6x', v: 15, passo: 6, t: 'Só ketchup: 82 − 32 − 2x − (4x − 37) = 87 − 6x.' },
		{ k: 'P', x: 382, y: 172, e: '79 − 6x', v: 7, passo: 7, t: 'Só picles: 47 − 5 − 2x − (4x − 37) = 79 − 6x.' },
		{ k: 'M', x: 256, y: 372, e: '43 − 2x', v: 19, passo: 8, t: 'Só mostarda: 80 − 32 − 2x − 5 = 43 − 2x.' }
	];
	const NPASSOS = 11;   // 0: vazio; 1–8: regiões; 9: equação; 10: valores
	let passo = 0, cxSol;

	p.setup = function () {
		p.createCanvas(W, H);
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		UT.quebra(p, controlos);
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
	};

	function rot(txt, x, y, cor = COR.texto, tam = 20, ah = p.CENTER, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		venn(ate);
		lado(ate);
		texto(sol, ate);
	};

	function venn(ate) {
		p.noFill(); p.stroke(...COR.texto); p.strokeWeight(2); p.rect(20, 50, 470, 410, 6);
		rot('125 clientes', 30, 442, COR.cinza, 16, p.LEFT);
		for (const t of ['K', 'P', 'M']) {
			p.fill(...COR[t], 22); p.stroke(...COR[t]); p.strokeWeight(3.5); p.circle(C[t].x, C[t].y, 2 * RAIO);
		}
		rot(NOME.K, C.K.x - 82, C.K.y - RAIO + 2, COR.K, 20, p.CENTER, p.BOLD);
		rot(NOME.P, C.P.x + 82, C.P.y - RAIO + 2, COR.P, 20, p.CENTER, p.BOLD);
		rot(NOME.M, C.M.x, C.M.y + RAIO + 14, COR.M, 20, p.CENTER, p.BOLD);
		for (const r of REG) {
			if (r.passo > ate) continue;
			const valores = ate >= 10, novo = r.passo === ate || (ate === 10 && r.e !== String(r.v));
			const txt = valores ? String(r.v) : r.e;
			if (novo) { p.noStroke(); p.fill(255, 237, 213); p.rectMode(p.CENTER); p.rect(r.x, r.y, Math.max(44, 13 * txt.length + 14), 38, 10); p.rectMode(p.CORNER); }
			const destaque = valores && r.k === 'KPM';
			rot(txt, r.x, r.y, destaque ? COR.fim : novo ? COR.novo : COR.texto, txt.length > 3 ? 23 : 28, p.CENTER, p.BOLD);
		}
	}

	function lado(ate) {         // os dados (à direita) e, no fim, a equação
		const L = [
			['ketchup', '82'], ['picles', '47'], ['mostarda', '80'],
			['mostarda e ketchup, sem picles', '32'], ['mostarda e picles, sem ketchup', '5'],
			['os três', '2 × nenhum'], ['exatamente dois', '2 × os três'], ['total', '125']
		];
		rot('dados', 520, 70, COR.cinza, 16, p.LEFT);
		L.forEach(([n, v], i) => {
			const y = 100 + i * 34;
			rot(n, 520, y, COR.texto, 18, p.LEFT);
			rot(v, 895, y, COR.texto, 19, p.RIGHT, p.BOLD);
		});
		if (ate >= 9) {
			const y = 390;
			rot('A soma das oito regiões é 125:', 520, y, COR.texto, 19, p.LEFT);
			rot('(87 − 6x) + (4x − 37) + 2x + 32', 540, y + 32, COR.texto, 19, p.LEFT);
			rot('  + (79 − 6x) + 5 + (43 − 2x) + x = 125', 540, y + 60, COR.texto, 19, p.LEFT);
			rot('209 − 7x = 125  ⇔  7x = 84  ⇔  x = 12', 540, y + 94, COR.novo, 21, p.LEFT, p.BOLD);
		}
	}

	function texto(sol, ate) {
		const y = 500;
		if (!sol) { rot('Chama x aos que não puseram nenhum condimento e escreve cada região em função de x.', 30, y, COR.cinza, 18, p.LEFT); return; }
		rot(`passo ${ate + 1} de ${NPASSOS}`, 30, y, COR.cinza, 15, p.LEFT);
		let t = '';
		if (ate === 0) t = 'Há duas condições com «o dobro»: escolhe-se uma incógnita para as ligar.';
		else if (ate <= 8) t = REG.find(r => r.passo === ate).t;
		else if (ate === 9) t = 'As oito regiões juntas são os 125 clientes.';
		if (t) rot(t, 30, y + 32, COR.texto, 19, p.LEFT);
		if (ate === 10) {
			rot('Com x = 12: 15 + 11 + 24 + 32 + 7 + 5 + 19 + 12 = 125.', 30, y + 32, COR.texto, 19, p.LEFT);
			rot('Os três condimentos: 2x = 24 clientes.', 30, y + 66, COR.fim, 22, p.LEFT, p.BOLD);
		}
	}
};
