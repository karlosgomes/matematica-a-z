/* =====================================================================
   Contagem — Problema 4 — Camisolas ao acaso 1
   (Problem of the Week D, «Random Number Threads 2», CEMC, Universidade de Waterloo, 2026; pedido do utilizador, 2026-12-19)
   Verde de 1 a 22, rosa de 1 a 15, azul de 1 a 10 ⇒ 22 × 15 × 10 = 3300 casos possíveis.
   Pelo menos dois números iguais a 5:
     verde e rosa 5, azul não: 1 × 1 × 9 = 9; verde e azul 5, rosa não: 1 × 14 × 1 = 14;
     rosa e azul 5, verde não: 21 × 1 × 1 = 21; os três: 1 ⇒ 45 favoráveis.
   P = 45/3300 = 3/220 ≈ 0,014 (confirmado por força bruta).
   Os números da camisola mudam com as setas ▲ ▼ (clicar na metade de cima/de baixo de cada caixa);
   com «Mostrar a solução», «◀ passo / passo ▶» mostra os quatro casos (clicar num caso põe um exemplo na camisola).
   ===================================================================== */
SKETCHES['cont-p4'] = function (p, controlos) {
	// simulação visual (2026-12-23, pedido do utilizador; simulacao.js): cada experiência é uma camisola ao acaso, que fica desenhada
	let sim;
	const W = 920, H = 600;
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], tecido: [250, 250, 248], linha: [110, 110, 110],
		verde: [22, 140, 40], rosa: [214, 84, 128], azul: [20, 140, 190], sel: [234, 88, 12], fim: [29, 78, 216],
		sim: [22, 140, 40], nao: [190, 24, 93]
	};
	const NOMES = ['verde', 'rosa', 'azul'], MAX = [22, 15, 10];
	// os quatro casos: quais são 5 (true) e um exemplo para pôr na camisola
	const CASOS = [
		{ cinco: [true, true, false], conta: '1 × 1 × 9 = 9', n: 9, ex: [5, 5, 8] },
		{ cinco: [true, false, true], conta: '1 × 14 × 1 = 14', n: 14, ex: [5, 11, 5] },
		{ cinco: [false, true, true], conta: '21 × 1 × 1 = 21', n: 21, ex: [17, 5, 5] },
		{ cinco: [true, true, true], conta: '1 × 1 × 1 = 1', n: 1, ex: [5, 5, 5] }
	];
	const NPASSOS = 6;     // 0: ideia; 1–4: casos; 5: probabilidade
	let passo = 0, cxSol, num = [5, 12, 5];

	// camisola: contorno da figura TikZ do trabalho (escala K, centro da gola em (OX, OY), y para baixo)
	const K = 40, OX = 235, OY = 34;
	const X = x => OX + x * K, Y = y => OY - y * K;
	const CONTORNO = [[-0.9, -0.07],
		[-1.6, -0.45, -2.2, -0.6, -2.84, -0.75], [-3.9, -1, -4.6, -1.25, -5.23, -1.57], [-5.1, -2.4, -4.8, -3.1, -4.4, -3.55],
		[-3.8, -3.25, -3.3, -3.1, -2.84, -3.14], [-2.72, -4.9, -2.9, -6.6, -2.82, -8.2], [-1.2, -8.52, 1.2, -8.52, 2.82, -8.2],
		[2.9, -6.6, 2.72, -4.9, 2.84, -3.14], [3.3, -3.1, 3.8, -3.25, 4.4, -3.55], [4.8, -3.1, 5.1, -2.4, 5.23, -1.57],
		[4.6, -1.25, 3.9, -1, 2.84, -0.75], [2.2, -0.6, 1.6, -0.45, 0.9, -0.07], [0.75, -1.5, -0.75, -1.5, -0.9, -0.07]];
	// caixas dos números (como no TikZ: centros em −1,55, 0, 1,55; de y = −2,75 a −4,55), aqui um pouco maiores
	const BW = 1.42, BY1 = -2.55, BY2 = -4.65;
	const bx = i => (i - 1) * 1.55;
	// casos à direita
	const RX = 505, RY0 = 196, RH = 58;

	p.setup = function () {
		const cv = p.createCanvas(W, H).elt;
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxSol = UT.caixa(p, controlos, 'Mostrar a solução', false);
		UT.quebra(p, controlos);
		sim = SIMULACAO(p, { caixa: { x: 22, y: 474, w: 455, h: 122 }, P: 3 / 220, Ptex: '3/220 ≈ 0,014', fMin: 0.04, nInicial: 100,
			experiencia: () => { num = [1 + Math.floor(Math.random() * 22), 1 + Math.floor(Math.random() * 15), 1 + Math.floor(Math.random() * 10)]; return num.filter(v => v === 5).length >= 2; } });
		sim.botoes(controlos);
		cxSol.changed(() => { if (!cxSol.checked()) passo = 0; });
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
		const alvo = (x, y) => {
			for (let i = 0; i < 3; i++) {
				const x1 = X(bx(i) - BW / 2), x2 = X(bx(i) + BW / 2), y1 = Y(BY1) - 34, y2 = Y(BY2) + 34;
				if (x >= x1 && x <= x2 && y >= y1 && y <= y2) return { i, sobe: y < (Y(BY1) + Y(BY2)) / 2 };
			}
			if (cxSol.checked()) for (let k = 0; k < Math.min(passo, 4); k++) {
				const y0 = RY0 + k * RH;
				if (x >= RX - 8 && x <= 900 && y >= y0 - 24 && y <= y0 + 24) return { k };
			}
			return null;
		};
		cv.addEventListener('pointerdown', e => {
			const a = alvo(...pos(e)); if (!a) return;
			if (a.k !== undefined) num = [...CASOS[a.k].ex];
			else num[a.i] = (num[a.i] - 1 + (a.sobe ? 1 : MAX[a.i] - 1)) % MAX[a.i] + 1;
			e.stopPropagation(); e.preventDefault(); p.redraw();
		});
		cv.addEventListener('pointermove', e => { cv.style.cursor = alvo(...pos(e)) ? 'pointer' : 'default'; });
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	};

	function rot(txt, x, y, cor = COR.texto, tam = 18, ah = p.LEFT, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...cor); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	p.draw = function () {
		p.background(255);
		const sol = cxSol.checked(), ate = sol ? passo : 0;
		controlos.querySelectorAll('button').forEach(b => { if (/passo/.test(b.textContent)) b.disabled = !sol; });
		sim.passo();
		camisola();
		resumo();
		lado(sol, ate);
		sim.desenha(sol);
	};

	function camisola() {
		// sombra e corpo
		for (const [d, a] of [[6, 14], [3, 20]]) { p.push(); p.translate(d * 0.6, d); forma([0, 0, 0, a], null); p.pop(); }
		forma(COR.tecido, COR.linha);
		// gola
		p.noFill(); p.stroke(225); p.strokeWeight(9);
		p.bezier(X(-1.02), Y(-0.2), X(-0.85), Y(-1.67), X(0.85), Y(-1.67), X(1.02), Y(-0.2));
		p.stroke(...COR.linha); p.strokeWeight(1);
		p.bezier(X(-1.2), Y(-0.24), X(-0.95), Y(-1.9), X(0.95), Y(-1.9), X(1.2), Y(-0.24));
		// costuras
		p.stroke(170); p.strokeWeight(1); p.drawingContext.setLineDash([3, 3]);
		p.bezier(X(-2.84), Y(-7.9), X(-1.2), Y(-8.2), X(1.2), Y(-8.2), X(2.84), Y(-7.9));
		p.bezier(X(-4.98), Y(-1.48), X(-4.85), Y(-2.3), X(-4.55), Y(-2.95), X(-4.18), Y(-3.4));
		p.bezier(X(4.98), Y(-1.48), X(4.85), Y(-2.3), X(4.55), Y(-2.95), X(4.18), Y(-3.4));
		p.drawingContext.setLineDash([]);
		// números
		for (let i = 0; i < 3; i++) {
			const c = COR[NOMES[i]], x1 = X(bx(i) - BW / 2), w = BW * K, y1 = Y(BY1), h = (BY1 - BY2) * K, m = x1 + w / 2;
			p.fill(255, 255, 255, num[i] === 5 ? 255 : 0); p.stroke(...c); p.strokeWeight(num[i] === 5 ? 3 : 1.5); p.rect(x1, y1, w, h, 3);
			rot(num[i], m, y1 + h / 2 + 2, c, 40, p.CENTER, p.BOLD);
			p.noStroke(); p.fill(...COR.cinza);
			p.triangle(m, y1 - 24, m - 11, y1 - 8, m + 11, y1 - 8);
			p.triangle(m, y1 + h + 24, m - 11, y1 + h + 8, m + 11, y1 + h + 8);
		}
	}
	function forma(cheio, traco) {
		if (cheio) p.fill(...cheio); else p.noFill();
		if (traco) { p.stroke(...traco); p.strokeWeight(1.5); } else p.noStroke();
		p.beginShape();
		p.vertex(X(CONTORNO[0][0]), Y(CONTORNO[0][1]));
		for (const s of CONTORNO.slice(1)) p.bezierVertex(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), X(s[4]), Y(s[5]));
		p.endShape(p.CLOSE);
	}

	function resumo() {
		const n5 = num.filter(v => v === 5).length, ok = n5 >= 2;
		rot(`números iguais a 5: ${n5}`, 60, 420, COR.texto, 22);
		rot(ok ? 'pelo menos dois ✓' : 'menos de dois', 280, 420, ok ? COR.sim : COR.nao, 22, p.LEFT, p.BOLD);
		rot('Muda os números com as setas ▲ ▼ ou simula camisolas ao acaso.', 60, 450, COR.cinza, 15);
	}

	function caixinha(x, y, i, cinco, real) {
		const c = COR[NOMES[i]];
		p.fill(255); p.stroke(...c); p.strokeWeight(cinco ? 2.5 : 1.3); p.rect(x, y - 17, 46, 34, 3);
		rot(cinco ? '5' : '≠ 5', x + 23, y + 1, c, cinco ? 22 : 17, p.CENTER, p.BOLD);
		rot(real, x + 23, y + 30, COR.cinza, 12, p.CENTER);
	}

	function lado(sol, ate) {
		let y = 60;
		rot('casos possíveis:', RX, y, COR.texto, 18); y += 26;
		rot('22 × 15 × 10 = 3300', RX + 10, y, COR.texto, 18); y += 38;
		if (!sol) return;
		rot(`passo ${ate + 1} de ${NPASSOS}`, RX, y, COR.cinza, 15);
		if (ate === 0) {
			y += 34;
			rot('Pelo menos dois 5:', RX, y, COR.texto, 18); y += 26;
			rot('• exatamente dois 5 (três casos: qual fica de fora?)', RX + 10, y, COR.texto, 17); y += 26;
			rot('• ou os três iguais a 5.', RX + 10, y, COR.texto, 17);
			return;
		}
		for (let k = 0; k < Math.min(ate, 4); k++) {
			const cs = CASOS[k], y0 = RY0 + k * RH, atual = k === ate - 1 && ate <= 4;
			if (atual) { p.noStroke(); p.fill(255, 244, 230); p.rect(RX - 8, y0 - 25, 400, 52, 6); }
			for (let i = 0; i < 3; i++) caixinha(RX + i * 54, y0, i, cs.cinco[i], cs.cinco[i] ? '1' : `${MAX[i] - 1}`);
			rot(cs.conta, RX + 176, y0, atual ? COR.sel : COR.texto, 20, p.LEFT, p.BOLD);
		}
		if (ate === 5) {
			let yf = RY0 + 4 * RH + 4;
			rot('favoráveis: 9 + 14 + 21 + 1 = 45', RX, yf, COR.texto, 19); yf += 38;
			rot('P = 45/3300 = 3/220 ≈ 0,014', RX, yf, COR.fim, 24, p.LEFT, p.BOLD);
		}
	}
};
