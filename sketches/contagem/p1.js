/* =====================================================================
   Contagem — Problema 1 — O dia do desporto
   (Problem of the Week D, «Sports Day», CEMC, Universidade de Waterloo, 2025; pedido do utilizador, 2026-12-19)
   500 alunos; de manhã futebol ou basquetebol, à tarde hóquei ou frisbee.
   32 % basquetebol ⇒ 160 (futebol 340). Em basquetebol: hóquei x, frisbee x + 50 ⇒ 2x + 50 = 160 ⇒ x = 55, frisbee 105.
   1/5 dos de hóquei escolheram basquetebol ⇒ hóquei = 5 × 55 = 275, frisbee = 225.
   Futebol e hóquei = 275 − 55 = 220; futebol e frisbee = 225 − 105 = 120 ⇒ 120/500 = 24 %. Só a pergunta original, sem alíneas (pedido do utilizador).
   Tabela de dupla entrada que se preenche passo a passo (◀ ▶, só com «Mostrar a solução»); números ou percentagens.
   ===================================================================== */
SKETCHES['cont-p1'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], grelha: [148, 163, 184],
		novo: [239, 108, 0], dado: [29, 78, 216], fim: [22, 140, 40], fundoNovo: [255, 237, 213], fundoFim: [220, 252, 231]
	};
	// a tabela: linhas futebol, basquetebol, total; colunas hóquei, frisbee, total
	const LIN = ['futebol', 'basquetebol', 'total'], COL = ['hóquei', 'frisbee', 'total'];
	// em que passo aparece cada casa e o que mostra (número ou texto algébrico antes de se saber)
	const PASSOS = [
		{ t: ['500 alunos: é o total da tabela.'], casas: { '2,2': 500 } },
		{ t: ['32 % escolheram basquetebol: 0,32 × 500 = 160.', 'Futebol: 500 − 160 = 340.'], casas: { '1,2': 160, '0,2': 340 } },
		{ t: ['Nos de basquetebol: x escolheram hóquei e x + 50 escolheram frisbee.', 'x + (x + 50) = 160  ⇔  2x = 110  ⇔  x = 55.'], casas: { '1,0': 'x', '1,1': 'x + 50' } },
		{ t: ['Basquetebol e hóquei: 55.   Basquetebol e frisbee: 55 + 50 = 105.'], casas: { '1,0': 55, '1,1': 105 } },
		{ t: ['1/5 dos de hóquei escolheram basquetebol: 55 é 1/5 do total de hóquei.', 'Hóquei: 5 × 55 = 275.   Frisbee: 500 − 275 = 225.'], casas: { '2,0': 275, '2,1': 225 } },
		{ t: ['Futebol e hóquei: 275 − 55 = 220.   Futebol e frisbee: 225 − 105 = 120.', 'Confere: 220 + 120 = 340.'], casas: { '0,0': 220, '0,1': 120 } }
	];
	const X0 = 190, Y0 = 70, CW = 200, CH = 74, LW = 170;
	let passo = 0, cxSol, cxPct, btMenos, btMais;

	p.setup = function () {
		p.createCanvas(W, H);
		p.textFont('Source Sans Pro');
		btMenos = UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		btMais = UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(PASSOS.length - 1, passo + 1); }, 'atalho');
		cxPct = UT.caixa(p, controlos, 'Em percentagem', false);
		UT.quebra(p, controlos);
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
	};

	function rot(txt, x, y, cor = COR.texto, tam = 20, ah = p.CENTER, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	const fmt = v => typeof v === 'number' && cxPct.checked() ? UT.fmt(v / 5, v % 5 ? 1 : 0).replace(/,0$/, '') + ' %' : String(v);

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		[btMenos, btMais].forEach(b => b.elt.disabled = !sol);
		// valores conhecidos até ao passo atual (os mais recentes por cima)
		const val = {}, quando = {};
		for (let k = 0; k <= ate; k++) for (const [c, v] of Object.entries(PASSOS[k].casas)) { val[c] = v; quando[c] = k; }
		// cabeçalhos
		rot('manhã ↓   tarde →', X0 - LW / 2, Y0 - 30, COR.cinza, 15);
		COL.forEach((c, j) => rot(c, X0 + j * CW + CW / 2, Y0 - 30, COR.texto, 21, p.CENTER, p.BOLD));
		LIN.forEach((l, i) => rot(l, X0 - 14, Y0 + i * CH + CH / 2, COR.texto, 21, p.RIGHT, p.BOLD));
		for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
			const k = `${i},${j}`, x = X0 + j * CW, y = Y0 + i * CH;
			const novo = sol && k in quando && quando[k] === ate && ate > 0;
			const fim = sol && ate === PASSOS.length - 1 && k === '0,1', fim2 = false;
			p.fill(...(fim || fim2 ? COR.fundoFim : novo ? COR.fundoNovo : [255, 255, 255]));
			p.stroke(...COR.grelha); p.strokeWeight(i === 2 || j === 2 ? 1 : 1.5);
			p.rect(x, y, CW, CH);
			if (k in val) rot(fmt(val[k]), x + CW / 2, y + CH / 2, fim || fim2 ? COR.fim : novo ? COR.novo : COR.texto, 28, p.CENTER, p.BOLD);
		}
		// linhas mais grossas a separar os totais
		p.stroke(...COR.texto); p.strokeWeight(2.5);
		p.line(X0, Y0 + 2 * CH, X0 + 3 * CW, Y0 + 2 * CH); p.line(X0 + 2 * CW, Y0, X0 + 2 * CW, Y0 + 3 * CH);
		textos(sol, ate);
	};

	function textos(sol, ate) {
		let y = Y0 + 3 * CH + 50;
		if (!sol) { rot('Preenche a tabela de dupla entrada com o que se sabe.', 40, y, COR.cinza, 19, p.LEFT); return; }
		rot(`passo ${ate + 1} de ${PASSOS.length}`, 40, y, COR.cinza, 15, p.LEFT);
		y += 32;
		for (const t of PASSOS[ate].t) { rot(t, 40, y, COR.texto, 20, p.LEFT); y += 32; }
		if (ate < PASSOS.length - 1) return;
		y += 8;
		rot('Futebol e frisbee: 120/500 = 0,24, ou seja, 24 % dos alunos.', 40, y, COR.fim, 22, p.LEFT, p.BOLD);
	}
};
