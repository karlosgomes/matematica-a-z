/* =====================================================================
   Contagem — Problema 12 — Um código para as cores
   (Ficha 1 de Contagem do utilizador, n.º 9, que vem do ENEM 2012, Q173; pedido do utilizador, 2026-12-19)
   Sistema de símbolos de Miguel Neiva para daltónicos: um símbolo por cor primária (azul, amarelo, vermelho); dois juntos
   dão as secundárias; os quadrados do preto (cheio) e do branco (vazio) também se juntam às outras cores (escuras/claras).
   Casos: 3 primárias + 3 secundárias = 6; cada uma normal, clara ou escura ⇒ 6 × 3 = 18; mais o preto e o branco ⇒ 20.
   Os símbolos daqui são inventados por nós (não são os do sistema original, que é uma marca registada).
   Clicar nos cartões junta/tira símbolos; mostra a cor obtida e conta as cores diferentes encontradas.
   Com «Mostrar a solução», «◀ passo / passo ▶» monta a grelha das 20 cores (clicar numa põe os símbolos nos cartões).
   ===================================================================== */
SKETCHES['cont-p12'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = { texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], fim: [29, 78, 216], sim: [22, 140, 40], nao: [190, 24, 93], sel: [234, 88, 12] };
	// cartões: 0 azul, 1 amarelo, 2 vermelho, 3 preto (quadrado cheio), 4 branco (quadrado vazio)
	const CART = [
		{ nome: 'azul', rgb: [29, 78, 216] }, { nome: 'amarelo', rgb: [234, 179, 8] }, { nome: 'vermelho', rgb: [220, 38, 38] },
		{ nome: 'preto', rgb: [20, 20, 24] }, { nome: 'branco', rgb: [255, 255, 255] }
	];
	const BASE = [   // as 6 cores (primárias e secundárias), pelos símbolos
		{ s: [0], nome: 'azul', rgb: [29, 78, 216] }, { s: [1], nome: 'amarelo', rgb: [234, 179, 8] }, { s: [2], nome: 'vermelho', rgb: [220, 38, 38] },
		{ s: [0, 1], nome: 'verde', rgb: [22, 150, 60] }, { s: [0, 2], nome: 'roxo', rgb: [124, 58, 237] }, { s: [1, 2], nome: 'laranja', rgb: [249, 115, 22] }
	];
	const mistura = (c, alvo, t) => c.map((v, i) => Math.round(v + (alvo[i] - v) * t));
	const NPASSOS = 5;     // 0: ideia; 1: primárias; 2: secundárias; 3: claras e escuras; 4: preto e branco, total
	let passo = 0, cxSol, on = [true, true, false, false, false], achadas = new Set(), celulas = [];

	const CX0 = 40, CY = 60, CW = 72, CH = 92, CG = 14;
	const cx = i => CX0 + i * (CW + CG);

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, 'Limpar', () => { on = [false, false, false, false, false]; }, 'atalho');
		UT.botao(p, controlos, 'Esquecer as encontradas', () => { achadas = new Set(); }, 'atalho');
		UT.quebra(p, controlos);
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 5; i++) if (x >= cx(i) && x <= cx(i) + CW && y >= CY && y <= CY + CH) return { i };
			for (const c of celulas) if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return { on: c.on };
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.on) on = [...a.on]; else on[a.i] = !on[a.i];
			const r = resultado(); if (r.ok) achadas.add(r.nome);
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function rot(txt, x, y, c = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}
	// símbolos (inventados): azul = onda, amarelo = círculo, vermelho = triângulo; preto = quadrado cheio, branco = quadrado vazio
	function simbolo(i, x, y, t) {
		p.stroke(...COR.texto); p.strokeWeight(Math.max(1.5, t / 9));
		if (i === 0) { p.noFill(); p.beginShape(); for (let u = -1; u <= 1.001; u += 0.1) p.vertex(x + u * t * 0.5, y + Math.sin(u * Math.PI * 1.5) * t * 0.22); p.endShape(); }
		if (i === 1) { p.noFill(); p.circle(x, y, t * 0.8); }
		if (i === 2) { p.noFill(); p.triangle(x, y - t * 0.42, x - t * 0.45, y + t * 0.36, x + t * 0.45, y + t * 0.36); }
		if (i === 3) { p.fill(...COR.texto); p.rect(x - t * 0.28, y - t * 0.28, t * 0.56, t * 0.56); }
		if (i === 4) { p.noFill(); p.rect(x - t * 0.28, y - t * 0.28, t * 0.56, t * 0.56); }
	}
	function resultado(o = on) {
		const prim = [0, 1, 2].filter(i => o[i]), pr = o[3], br = o[4];
		if (!prim.length && !pr && !br) return { ok: false, msg: 'Clica nos cartões para juntar símbolos.' };
		if (pr && br) return { ok: false, msg: 'O preto e o branco não se juntam.' };
		if (!prim.length) return pr ? { ok: true, nome: 'preto', rgb: [20, 20, 24] } : { ok: true, nome: 'branco', rgb: [255, 255, 255] };
		if (prim.length === 3) return { ok: false, msg: 'Três primárias juntas: o enunciado não diz que cor é.' };
		const b = BASE.find(c => c.s.join() === prim.join());
		if (pr) return { ok: true, nome: b.nome + ' escuro', rgb: mistura(b.rgb, [0, 0, 0], 0.45) };
		if (br) return { ok: true, nome: b.nome + ' claro', rgb: mistura(b.rgb, [255, 255, 255], 0.55) };
		return { ok: true, nome: b.nome, rgb: b.rgb };
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		celulas = [];
		cartoes();
		cor();
		lado(sol, ate);
	};

	function cartoes() {
		rot('Os símbolos (inventados aqui; clica para juntar ou tirar):', CX0, CY - 24, COR.cinza, 15);
		for (let i = 0; i < 5; i++) {
			const x = cx(i), c = CART[i];
			p.fill(on[i] ? 255 : 248); p.stroke(...(on[i] ? COR.sel : COR.claro)); p.strokeWeight(on[i] ? 3.5 : 1.5); p.rect(x, CY, CW, CH, 8);
			simbolo(i, x + CW / 2, CY + 36, 40);
			p.fill(...c.rgb); p.stroke(...COR.claro); p.strokeWeight(1); p.rect(x + 10, CY + CH - 26, CW - 20, 14, 3);
			rot(c.nome, x + CW / 2, CY + CH + 14, COR.texto, 14, p.CENTER);
		}
	}

	function cor() {
		const y0 = 220, r = resultado();
		p.fill(255); p.stroke(...COR.claro); p.strokeWeight(1.5); p.rect(CX0, y0, 180, 90, 8);
		const sel = [0, 1, 2, 3, 4].filter(i => on[i]);
		sel.forEach((i, k) => simbolo(i, CX0 + 90 + (k - (sel.length - 1) / 2) * 44, y0 + 45, 34));
		rot('→', CX0 + 200, y0 + 45, COR.cinza, 28);
		if (r.ok) {
			p.fill(...r.rgb); p.stroke(...COR.texto); p.strokeWeight(1.5); p.rect(CX0 + 236, y0, 130, 90, 8);
			rot(r.nome, CX0 + 236, y0 + 112, COR.texto, 20, p.LEFT, p.BOLD);
		} else {
			p.noFill(); p.stroke(...COR.claro); p.strokeWeight(1.5); p.drawingContext.setLineDash([6, 5]); p.rect(CX0 + 236, y0, 130, 90, 8); p.drawingContext.setLineDash([]);
			rot(r.msg, CX0, y0 + 112, COR.nao, 16);
		}
		rot(`cores diferentes que já encontraste: ${achadas.size}`, CX0, y0 + 150, COR.texto, 17);
	}

	function celula(x, y, c, nome, onv, w = 58, h = 34) {
		p.fill(...c); p.stroke(...COR.texto); p.strokeWeight(1); p.rect(x, y, w, h, 4);
		rot(nome, x + w / 2, y + h + 10, COR.cinza, 11, p.CENTER);
		celulas.push({ x, y, w, h, on: onv });
	}

	function lado(sol, ate) {
		const X = 480;
		let y = 50;
		rot('Quantas cores se podem representar?', X, y, COR.texto, 19, p.LEFT, p.BOLD); y += 34;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, X, y, COR.cinza, 15); y += 28;
		if (ate === 0) {
			['Separa por casos:', '• cores feitas só com as primárias (uma ou duas);', '• essas cores, claras ou escuras;', '• o preto e o branco sozinhos.']
				.forEach(l => { rot(l, X, y, COR.texto, 17); y += 25; });
			return;
		}
		// grelha: linhas = as 6 cores; colunas = escura, normal, clara
		const GX = X + 120, GY = y + 26, DX = 72, DY = 52;
		if (ate >= 3) ['escura', 'normal', 'clara'].forEach((t, j) => rot(t, GX + j * DX + 29, y + 8, COR.cinza, 14, p.CENTER, p.BOLD));
		else rot('normal', GX + DX + 29, y + 8, COR.cinza, 14, p.CENTER, p.BOLD);
		BASE.forEach((b, k) => {
			if (k >= 3 && ate < 2) return;
			const yy = GY + k * DY, onv = [0, 1, 2].map(i => b.s.includes(i));
			rot(k < 3 ? 'primária' : 'secundária', X, yy + 17, k < 3 ? COR.texto : COR.cinza, 14);
			celula(GX + DX, yy, b.rgb, b.nome, [...onv, false, false]);
			if (ate >= 3) {
				celula(GX, yy, mistura(b.rgb, [0, 0, 0], 0.45), b.nome + ' escuro', [...onv, true, false]);
				celula(GX + 2 * DX, yy, mistura(b.rgb, [255, 255, 255], 0.55), b.nome + ' claro', [...onv, false, true]);
			}
		});
		let yt = GY + 6 * DY + 24;
		if (ate === 1) rot('3 primárias', X, GY + 3 * DY + 10, COR.sel, 19, p.LEFT, p.BOLD);
		if (ate === 2) rot('3 + 3 = 6 cores', X, yt, COR.sel, 19, p.LEFT, p.BOLD);
		if (ate === 3) rot('cada uma normal, clara ou escura: 6 × 3 = 18', X, yt, COR.sel, 18, p.LEFT, p.BOLD);
		if (ate === 4) {
			celula(X, yt - 14, [20, 20, 24], 'preto', [false, false, false, true, false], 46, 28);
			celula(X + 56, yt - 14, [255, 255, 255], 'branco', [false, false, false, false, true], 46, 28);
			rot('18 + 2 = 20 cores', X + 124, yt, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}
};
