/* =====================================================================
   Contagem — Problema 20 — Camisolas ao acaso 2
   (Problem of the Week E, «Random Number Threads 3», CEMC, Universidade de Waterloo, 2026; trabalho final
   «Camisolas ao acaso» da formação Python N2, ~/PYTHON-N2/trabalho_final/camisolas; pedido do utilizador, 2026-12-18)
   Verde 1–20, rosa 1–12, azul 1–8; P(soma múltipla de 13).
   Tabela verde × azul com v + a em cada casa. Fixados v e a, o rosa percorre 12 valores seguidos: há exatamente um
   que completa v + a até ao múltiplo de 13 seguinte, exceto se v + a = 13 ou 26 (nenhum: precisaria de 0 ou 13).
   20.1: um rosa, ou nenhum nas 11 casas v + a = 13 ou 26. 20.2: 160 − 11 = 149 pares × 1 rosa = 149 favoráveis,
   P = 149/1920 ≈ 0,0776; pelas fatias r = k: 12+13+14+15+15+14+13+12+11+10+10+10 = 149.
   20.3: rosa de 1 a 13 ⇒ cada par tem exatamente um rosa ⇒ P = 160/2080 = 1/13.
   Clica-se numa casa para escolher o par (v, a); a fatia r = k pinta as casas em que esse rosa serve.
   ===================================================================== */
SKETCHES['cont-p20'] = function (p, controlos) {
	const W = 920, H = 600;
	const V = 20, A = 8, M = 13;
	const C = 36, X0 = 120, Y0 = 26;                   // casas da tabela
	const SY = 392, SC = 46, SX0 = 120;               // tira dos números rosa
	const COR = {
		verde: [22, 140, 40], rosa: [214, 84, 128], azul: [20, 140, 190],
		plano: { 13: [240, 140, 30], 26: [176, 104, 216], 39: [224, 64, 60] },
		vazia: [141, 162, 187], texto: [30, 41, 59], cinza: [100, 116, 139], grelha: [203, 213, 225], sel: [29, 78, 216]
	};
	let al = 0, sel = { v: 14, a: 5 }, slK, cxFatia, cxSoma, cxSol, cxSim, itens = [], sim, rSim = null;
	const botoes = {};

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		cxSoma = UT.caixa(p, controlos, 'Mostrar v + a', true);
		cxFatia = UT.caixa(p, controlos, 'Fatia: rosa fixo', false);
		slK = UT.slider(p, controlos, 'rosa', 1, 12, 1, 1);
		UT.quebra(p, controlos);
		for (const a of [1, 2, 3]) botoes[a] = UT.botao(p, controlos, `20.${a}`, () => escolher(al === a ? 0 : a), 'atalho');
		UT.quebra(p, controlos);
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		UT.quebra(p, controlos);
		// simulação visual (2026-12-23, pedido do utilizador; simulacao.js): caixa «Simulação» no lugar dos textos de baixo;
		// cada experiência é uma camisola ao acaso (o par fica escolhido na tabela e o rosa marcado na tira)
		cxSim = UT.caixa(p, controlos, 'Simulação', false);
		sim = SIMULACAO(p, { caixa: { x: 20, y: 470, w: 880, h: 126 }, get P() { return al === 3 ? 1 / 13 : 149 / 1920; }, get Ptex() { return al === 3 ? '1/13 ≈ 0,077' : '149/1920 ≈ 0,078'; }, fMin: 0.2, nInicial: 100,
			experiencia: () => { sel = { v: 1 + Math.floor(Math.random() * V), a: 1 + Math.floor(Math.random() * A) }; rSim = 1 + Math.floor(Math.random() * R()); return (sel.v + rSim + sel.a) % M === 0; } });
		sim.botoes(controlos);
		itens = [...controlos.closest('section').querySelectorAll('ul.condicoes li')];
		escolher(0);
		// clicar numa casa escolhe o par (v, a); o Reveal escala o slide, por isso converte-se pelo retângulo do canvas
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		cv.addEventListener('pointerdown', e => {
			const [x, y] = pos(e), c = casa(x, y);
			if (!c) return;
			sel = c; rSim = null; e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { const [x, y] = pos(e); cv.style.cursor = casa(x, y) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function escolher(a) {
		al = a;
		Object.entries(botoes).forEach(([k, b]) => +k === al ? b.removeClass('atalho') : b.addClass('atalho'));
		itens.forEach((li, i) => { li.classList.toggle('atual', al === i + 1); li.classList.toggle('outra', al !== 0 && al !== i + 1); });
		slK.elt.max = R();
		if (slK.value() > R()) slK.value(R());
	}
	const R = () => al === 3 ? 13 : 12;                  // 20.3: rosa de 1 a 13
	const cx = v => X0 + (v - 1) * C, cy = a => Y0 + (A - a) * C;   // azul cresce para cima
	function casa(x, y) {
		const v = Math.floor((x - X0) / C) + 1, a = A - Math.floor((y - Y0) / C);
		return v >= 1 && v <= V && a >= 1 && a <= A ? { v, a } : null;
	}
	const rosaQueServe = s => { for (let r = 1; r <= R(); r++) if ((s + r) % M === 0) return r; return 0; };
	const sol = () => cxSol.checked();

	function rot(txt, x, y, cor = COR.texto, tam = 17, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		if (sim.passo() > 0 && !cxSim.checked()) cxSim.checked(true);
		tabela();
		tira();
		if (cxSim.checked()) sim.desenha(sol() && al >= 2); else textos();
	};

	function tabela() {
		const k = slK.value(), fatia = cxFatia.checked();
		for (let v = 1; v <= V; v++) for (let a = 1; a <= A; a++) {
			const s = v + a, x = cx(v), y = cy(a);
			let f = [255, 255, 255];
			if (sol() && al !== 3 && !rosaQueServe(s)) f = COR.vazia;
			if (fatia && (s + k) % M === 0) f = COR.plano[s + k];
			p.fill(...f); p.stroke(...COR.grelha); p.strokeWeight(1); p.rect(x, y, C, C);
			if (cxSoma.checked()) rot(s, x + C / 2, y + C / 2, f[0] === 255 ? COR.cinza : [255, 255, 255], 14, p.CENTER);
		}
		// casa escolhida
		p.noFill(); p.stroke(...COR.sel); p.strokeWeight(3.5); p.rect(cx(sel.v) + 1.5, cy(sel.a) + 1.5, C - 3, C - 3);
		// eixos
		for (let v = 1; v <= V; v++) if (v === 1 || v % 5 === 0) rot(v, cx(v) + C / 2, Y0 + A * C + 13, COR.verde, 15, p.CENTER);
		for (let a = 1; a <= A; a++) rot(a, X0 - 12, cy(a) + C / 2, COR.azul, 15, p.RIGHT);
		rot('verde, v', X0 + V * C / 2, Y0 + A * C + 32, COR.verde, 17, p.CENTER, p.BOLD);
		p.push(); p.translate(X0 - 44, Y0 + A * C / 2); p.rotate(-Math.PI / 2); rot('azul, a', 0, 0, COR.azul, 17, p.CENTER, p.BOLD); p.pop();
		if (fatia) {
			const lin = [];
			for (let s = M; s <= V + A + R(); s += M) { const t = s - k; if (t >= 2 && t <= V + A) lin.push(t); }
			let n = 0;
			for (let v = 1; v <= V; v++) for (let a = 1; a <= A; a++) if ((v + a + k) % M === 0) n++;
			rot(`rosa = ${k}:  v + a = ${lin.join(' ou ')}  →  ${n} casa${n === 1 ? '' : 's'}`, X0 + V * C + 0, Y0 - 13, COR.rosa, 16, p.RIGHT, p.BOLD);
		}
	}

	function tira() {             // os números rosa para o par escolhido
		const s = sel.v + sel.a, r0 = rosaQueServe(s), k = slK.value(), fatia = cxFatia.checked();
		rot(`verde ${sel.v} + azul ${sel.a} = ${s}`, X0, SY - 22, COR.texto, 17, p.LEFT, p.BOLD);
		rot('rosa', X0 - 12, SY + SC / 2, COR.rosa, 17, p.RIGHT, p.BOLD);
		for (let r = 1; r <= R(); r++) {
			const x = SX0 + (r - 1) * SC, bom = (s + r) % M === 0;
			p.fill(...(bom ? COR.plano[s + r] : [255, 255, 255])); p.stroke(...COR.grelha); p.strokeWeight(1);
			p.rect(x, SY, SC, SC);
			if (fatia && r === k) { p.noFill(); p.stroke(...COR.rosa); p.strokeWeight(3); p.rect(x + 1.5, SY + 1.5, SC - 3, SC - 3); }
			if (r === rSim) { p.noFill(); p.stroke(234, 88, 12); p.strokeWeight(4); p.rect(x - 2, SY - 2, SC + 4, SC + 4, 4); }   // o rosa sorteado
			rot(r, x + SC / 2, SY + SC / 2 - 7, bom ? [255, 255, 255] : COR.rosa, 17, p.CENTER, p.BOLD);
			rot(`${s + r}`, x + SC / 2, SY + SC / 2 + 11, bom ? [255, 255, 255] : COR.cinza, 12, p.CENTER);
		}
		rot('soma', SX0 + R() * SC + 8, SY + SC / 2 + 11, COR.cinza, 13);
		const msg = r0 ? `o rosa ${r0} completa até ${s + r0}` : `nenhum rosa serve: seria preciso 0 ou ${R() + 1}`;
		rot(msg, SX0, SY + SC + 20, r0 ? COR.texto : COR.vazia, 16, p.LEFT, p.BOLD);
	}

	function textos() {
		const y = 494;
		if (!sol()) { rot('Clica numa casa para escolher o verde e o azul.', 20, y, COR.cinza, 16); return; }
		if (al === 0) { rot('Escolhe uma alínea.', 20, y, COR.cinza, 17); return; }
		const L = [];
		if (al === 1) {
			L.push('Fixados v e a, o rosa percorre 12 números seguidos; a soma vai de v + a + 1 a v + a + 12.');
			L.push('Em 13 números seguidos há exatamente um múltiplo de 13; aqui falta só v + a.');
			L.push('Logo há exatamente um rosa, exceto se v + a for 13 ou 26: aí, nenhum (as 11 casas a cinzento-azulado).');
		} else if (al === 2) {
			L.push('Pares (v, a): 20 × 8 = 160. Sem rosa: 11 (v + a = 13 ou 26). Com exatamente um rosa: 160 − 11 = 149.');
			L.push('Casos favoráveis: 149 × 1 = 149. Casos possíveis: 20 × 12 × 8 = 1920.');
			L.push('P = 149/1920 ≈ 0,0776.   Pelas fatias: 12 + 13 + 14 + 15 + 15 + 14 + 13 + 12 + 11 + 10 + 10 + 10 = 149.');
		} else {
			L.push('Com o rosa de 1 a 13, a soma percorre 13 números seguidos: há sempre exatamente um múltiplo de 13.');
			L.push('Cada um dos 160 pares (v, a) tem um rosa favorável: 160 favoráveis em 20 × 13 × 8 = 2080.');
			L.push('P = 160/2080 = 1/13, sejam quais forem os valores máximos do verde e do azul.');
		}
		L.forEach((t, i) => rot(t, 20, y + i * 30, COR.texto, 17));
	}
};
