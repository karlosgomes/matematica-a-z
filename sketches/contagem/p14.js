/* =====================================================================
   Contagem — Problema 14 — Voluntários no banco alimentar
   (Problem of the Week E, «Free Time», CEMC, Universidade de Waterloo, 2025; pedido do utilizador, 2026-12-21)
   n voluntários; 50 % à segunda, 80 % à quarta, 90 % à sexta; 18 nos três dias; os outros em exatamente dois.
   Contar as disponibilidades: 0,5n + 0,8n + 0,9n = 2,2n = 3 × 18 + 2(n − 18) = 2n + 18 ⇒ n = 90.
   Regiões: só seg e qua 9, só seg e sex 18, só qua e sex 45 (confirmado por força bruta).
   Caixa «Resolução pelas faltas»: cada um falta no máximo a um dia; faltam 50 %, 20 % e 10 % ⇒ 0,8n = n − 18 ⇒ n = 90.
   Exploração: n muda com os botões; o Venn mostra as regiões que os dados obrigam para esse n
   (a = 0,2n − 9, b = 0,3n − 9, c = 0,6n − 9) e compara a soma das regiões com n.
   ===================================================================== */
SKETCHES['cont-p14'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		S: [214, 64, 84], Q: [29, 78, 216], X: [8, 145, 178],
		texto: [30, 41, 59], cinza: [100, 116, 139], novo: [239, 108, 0], fim: [22, 140, 40], nao: [190, 24, 93]
	};
	const NOME = { S: 'segunda', Q: 'quarta', X: 'sexta' };
	const RAIO = 118, C = { S: { x: 190, y: 205 }, X: { x: 320, y: 205 }, Q: { x: 255, y: 315 } };
	const NPASSOS = 6;     // 0: só 2 ou 3 dias; 1: centro 18; 2: 2,2n; 3: 2n + 18; 4: n = 90; 5: regiões
	let passo = 0, cxSol, cxFaltas, n = 60;
	const fmt = v => Number.isInteger(v) ? String(v) : UT.fmt(v, 1);
	const reg = m => ({ SQ: 0.2 * m - 9, SX: 0.3 * m - 9, QX: 0.6 * m - 9 });   // só dois dias, para m voluntários

	p.setup = function () {
		p.createCanvas(W, H);
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'n − 10', () => { n = Math.max(20, n - 10); }, 'atalho');
		UT.botao(p, controlos, 'n − 1', () => { n = Math.max(20, n - 1); }, 'atalho');
		UT.botao(p, controlos, 'n + 1', () => { n = Math.min(200, n + 1); }, 'atalho');
		UT.botao(p, controlos, 'n + 10', () => { n = Math.min(200, n + 10); }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); if (passo >= 4) n = 90; }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxFaltas = UT.caixa(p, controlos, 'Resolução pelas faltas', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; else cxFaltas.checked(false); });
		cxFaltas.changed(() => { if (cxFaltas.checked()) { cxSol.checked(false); passo = 0; } });
	};

	function rot(txt, x, y, cor = COR.texto, tam = 20, ah = p.CENTER, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : -1;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		venn(ate);
		if (sol) lado(ate); else if (cxFaltas.checked()) ladoFaltas(); else explorar();
	};

	function num(v, x, y, novo) {
		const ok = Number.isInteger(Math.round(v * 1000) / 1000) && v >= 0;
		if (novo) { p.noStroke(); p.fill(255, 237, 213); p.circle(x, y, 50); }
		rot(fmt(Math.round(v * 10) / 10), x, y, novo ? COR.novo : ok ? COR.texto : COR.nao, 26, p.CENTER, p.BOLD);
	}

	function venn(ate) {
		p.noFill(); p.stroke(...COR.texto); p.strokeWeight(2); p.rect(20, 50, 470, 410, 6);
		rot(`voluntários: n = ${n}`, 30, 70, COR.cinza, 16, p.LEFT);
		for (const t of ['S', 'X', 'Q']) { p.fill(...COR[t], 22); p.stroke(...COR[t]); p.strokeWeight(3.5); p.circle(C[t].x, C[t].y, 2 * RAIO); }
		rot(NOME.S, C.S.x - 82, C.S.y - RAIO + 2, COR.S, 20, p.CENTER, p.BOLD);
		rot(NOME.X, C.X.x + 82, C.X.y - RAIO + 2, COR.X, 20, p.CENTER, p.BOLD);
		rot(NOME.Q, C.Q.x, C.Q.y + RAIO + 14, COR.Q, 20, p.CENTER, p.BOLD);
		const r = reg(n);
		const mostrar = ate < 0 || ate >= 0;   // as regiões de um só dia e de nenhum são sempre 0
		if (mostrar) for (const [x, y] of [[132, 175], [378, 175], [255, 372], [455, 425]]) rot('0', x, y, COR.cinza, 22, p.CENTER, p.BOLD);
		num(18, 255, 243, ate === 1);
		num(r.SQ, 192, 282, ate === 5); num(r.SX, 255, 172, ate === 5); num(r.QX, 318, 282, ate === 5);
	}

	function percent(y) {
		const L = [['segunda: 50 % de n', 0.5 * n, COR.S], ['quarta: 80 % de n', 0.8 * n, COR.Q], ['sexta: 90 % de n', 0.9 * n, COR.X]];
		for (const [t, v, c] of L) { rot(t, 520, y, c, 17, p.LEFT, p.BOLD); rot(`= ${fmt(v)}`, 700, y, c, 17, p.LEFT, p.BOLD); y += 26; }
		return y;
	}

	function explorar() {
		let y = 60;
		rot('Quantos voluntários há ao todo?', 520, y, COR.texto, 19, p.LEFT, p.BOLD); y += 34;
		rot('Experimenta valores de n com os botões.', 520, y, COR.cinza, 16, p.LEFT); y += 34;
		y = percent(y) + 10;
		rot('Com 18 nos três dias e ninguém só num dia,', 520, y, COR.texto, 16, p.LEFT); y += 22;
		rot('as regiões de dois dias ficam determinadas.', 520, y, COR.texto, 16, p.LEFT); y += 36;
		const r = reg(n), soma = 18 + r.SQ + r.SX + r.QX, ok = Math.abs(soma - n) < 1e-9;
		rot(`soma das regiões: ${fmt(Math.round(soma * 10) / 10)}`, 520, y, COR.texto, 19, p.LEFT, p.BOLD); y += 28;
		rot(ok ? `= n ✓  (há ${n} voluntários)` : `≠ n = ${n}`, 520, y, ok ? COR.fim : COR.nao, 19, p.LEFT, p.BOLD); y += 30;
		if (Object.values(r).some(v => v < 0)) rot('(há regiões negativas: impossível)', 520, y, COR.nao, 14, p.LEFT);
	}

	function lado(ate) {
		const X = 520;
		let y = 56;
		rot('Quantos voluntários há ao todo?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 28;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15, p.LEFT); y += 28;
		const L = [
			['Cada voluntário está em 2 ou 3 dias:', COR.texto], ['ninguém só num dia nem em nenhum (os 0).', COR.cinza]];
		if (ate >= 1) L.push(['', 0], ['Nos três dias: 18 (ao centro).', COR.texto]);
		if (ate >= 2) L.push(['', 0], ['Somam-se as presenças dos três dias:', COR.texto], ['0,5n + 0,8n + 0,9n = 2,2n', COR.texto]);
		if (ate >= 3) L.push(['', 0], ['Os 18 contam 3 vezes e os outros n − 18,', COR.texto], ['2 vezes: 3 × 18 + 2(n − 18) = 2n + 18', COR.texto]);
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16, p.LEFT); y += t ? 22 : 10; }
		if (ate >= 4) { y += 10; rot('2,2n = 2n + 18 ⇔ 0,2n = 18 ⇔ n = 90', X, y, COR.fim, 19, p.LEFT, p.BOLD); y += 30; }
		if (ate >= 5) {
			rot('Regiões de dois dias (n = 90): 9, 18 e 45.', X, y, COR.texto, 16, p.LEFT); y += 22;
			rot('Confere: segunda 9 + 18 + 18 = 45 (50 %),', X, y, COR.cinza, 15, p.LEFT); y += 20;
			rot('quarta 9 + 45 + 18 = 72 (80 %), sexta 18 + 45 + 18 = 81 (90 %).', X, y, COR.cinza, 15, p.LEFT); y += 30;
			rot('Há 90 voluntários.', X, y, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}

	function ladoFaltas() {
		const X = 520;
		let y = 60;
		rot('Resolução pelas faltas', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 34;
		const L = [
			['Cada voluntário falta, no máximo, a um dia:', COR.texto],
			['os 18 não faltam a nenhum, os outros a um só.', COR.texto], ['', 0],
			['Faltam à segunda 50 % de n, à quarta 20 %', COR.texto], ['e à sexta 10 %.', COR.texto], ['', 0],
			['Quem falta a um dia é contado uma só vez:', COR.texto], ['0,5n + 0,2n + 0,1n = n − 18', COR.texto]];
		for (const [t, c] of L) { if (c) rot(t, X, y, c, 16, p.LEFT); y += t ? 23 : 10; }
		y += 14;
		rot('0,8n = n − 18 ⇔ 0,2n = 18 ⇔ n = 90', X, y, COR.fim, 19, p.LEFT, p.BOLD); y += 34;
		rot('(As faltas: 45 à segunda, 18 à quarta, 9 à sexta —', X, y, COR.cinza, 14, p.LEFT); y += 20;
		rot('são as regiões de dois dias do diagrama.)', X, y, COR.cinza, 14, p.LEFT);
	}
};
