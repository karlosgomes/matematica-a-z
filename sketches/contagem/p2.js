/* =====================================================================
   Contagem — Problema 2 — A escola de treino de cães
   (problema clássico da MATHCOUNTS, «Gooddog Obedience School», com os números de um quadro de um vídeo
   enviado pelo utilizador; pedido de 2026-12-19; os truques sentar/deitar/rebolar escolhidos pelo utilizador)
   Sentar 31, deitar 42, rebolar 37; sentar e deitar 13, sentar e rebolar 9, deitar e rebolar 12; os três 4; nenhum 0.
   De dentro para fora: centro 4; só dois: 13 − 4 = 9, 9 − 4 = 5, 12 − 4 = 8; só um: 31 − 9 − 4 − 5 = 13,
   42 − 9 − 4 − 8 = 21, 37 − 5 − 4 − 8 = 20; fora 0 ⇒ 13 + 21 + 20 + 9 + 5 + 8 + 4 + 0 = 80 cães.
   Diagrama de Venn de três círculos preenchido com ◀ passo / passo ▶ (só com «Mostrar a solução»), uma região por passo;
   caixa «Duas tabelas»: as mesmas regiões em duas tabelas de dupla entrada (rebola / não rebola).
   ===================================================================== */
SKETCHES['cont-p2'] = function (p, controlos) {
	const W = 920, H = 600;
	const COR = {
		S: [214, 64, 84], D: [29, 78, 216], R: [8, 145, 178],
		texto: [30, 41, 59], cinza: [100, 116, 139], grelha: [148, 163, 184], novo: [239, 108, 0], fim: [22, 140, 40]
	};
	const NOME = { S: 'sentar', D: 'deitar', R: 'rebolar' };
	// centros dos círculos (sentar em cima à esquerda, rebolar em cima à direita, deitar em baixo)
	const RAIO = 118, C = { S: { x: 190, y: 205 }, R: { x: 320, y: 205 }, D: { x: 255, y: 315 } };
	// regiões: chave = truques que os cães dessa região sabem; posição do número; valor; passo em que aparece; conta
	const REG = [
		{ k: 'SDR', x: 255, y: 243, v: 4, passo: 1, t: 'Os três truques: 4 (é dado).' },
		{ k: 'SD', x: 192, y: 282, v: 9, passo: 2, t: 'Só sentar e deitar: 13 − 4 = 9.' },
		{ k: 'SR', x: 255, y: 172, v: 5, passo: 3, t: 'Só sentar e rebolar: 9 − 4 = 5.' },
		{ k: 'DR', x: 318, y: 282, v: 8, passo: 4, t: 'Só deitar e rebolar: 12 − 4 = 8.' },
		{ k: 'S', x: 132, y: 175, v: 13, passo: 5, t: 'Só sentar: 31 − 9 − 4 − 5 = 13.' },
		{ k: 'D', x: 255, y: 372, v: 21, passo: 6, t: 'Só deitar: 42 − 9 − 4 − 8 = 21.' },
		{ k: 'R', x: 378, y: 175, v: 20, passo: 7, t: 'Só rebolar: 37 − 5 − 4 − 8 = 20.' },
		{ k: '', x: 455, y: 425, v: 0, passo: 8, t: 'Nenhum truque: 0 (é dado).' }
	];
	const NPASSOS = 10;   // 0: vazio; 1–8: regiões; 9: total
	const DADOS = [
		['sentar', 31, 'S'], ['deitar', 42, 'D'], ['rebolar', 37, 'R'],
		['sentar e deitar', 13, 'SD'], ['sentar e rebolar', 9, 'SR'], ['deitar e rebolar', 12, 'DR'],
		['os três', 4, 'SDR'], ['nenhum', 0, '']
	];
	let passo = 0, cxSol, cxTab;

	p.setup = function () {
		p.createCanvas(W, H);
		p.textFont('Source Sans Pro');
		UT.botao(p, controlos, '◀ passo', () => { passo = Math.max(0, passo - 1); }, 'atalho');
		UT.botao(p, controlos, 'passo ▶', () => { passo = Math.min(NPASSOS - 1, passo + 1); }, 'atalho');
		cxTab = UT.caixa(p, controlos, 'Duas tabelas', false);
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
		if (cxTab.checked()) tabelas(ate); else dados(ate);
		texto(sol, ate);
	};

	function venn(ate) {
		// conjunto universal
		p.noFill(); p.stroke(...COR.texto); p.strokeWeight(2); p.rect(20, 50, 470, 410, 6);
		rot('cães da escola', 30, 70, COR.cinza, 16, p.LEFT);
		for (const t of ['S', 'R', 'D']) {
			p.fill(...COR[t], 22); p.stroke(...COR[t]); p.strokeWeight(3.5); p.circle(C[t].x, C[t].y, 2 * RAIO);
		}
		rot(NOME.S, C.S.x - 82, C.S.y - RAIO + 2, COR.S, 20, p.CENTER, p.BOLD);
		rot(NOME.R, C.R.x + 82, C.R.y - RAIO + 2, COR.R, 20, p.CENTER, p.BOLD);
		rot(NOME.D, C.D.x, C.D.y + RAIO + 14, COR.D, 20, p.CENTER, p.BOLD);
		for (const r of REG) {
			if (r.passo > ate) continue;
			const novo = r.passo === ate;
			if (novo) { p.noStroke(); p.fill(255, 237, 213); p.circle(r.x, r.y, 46); }
			rot(r.v, r.x, r.y, novo ? COR.novo : COR.texto, 28, p.CENTER, p.BOLD);
		}
	}

	function dados(ate) {      // os dados do enunciado; os já usados ficam com um visto
		rot('dados', 520, 70, COR.cinza, 16, p.LEFT);
		DADOS.forEach(([n, v, k], i) => {
			const y = 105 + i * 38, usado = ate >= 1 && (k === '' ? ate >= 8 : regiaoUsada(k, ate));
			rot(`${n}:`, 520, y, COR.texto, 20, p.LEFT);
			rot(v, 720, y, COR.texto, 22, p.RIGHT, p.BOLD);
			if (usado) rot('✓', 740, y, COR.fim, 22, p.LEFT, p.BOLD);
		});
	}
	// um dado fica «usado» quando já se preencheram todas as regiões que o compõem
	function regiaoUsada(k, ate) {
		const comp = REG.filter(r => r.k !== '' && [...k].every(ch => r.k.includes(ch)));
		return comp.every(r => r.passo <= ate);
	}

	function tabelas(ate) {    // duas tabelas de dupla entrada: com e sem rebolar
		const val = k => { const r = REG.find(r => r.k === k); return r && r.passo <= ate ? r.v : ''; };
		const cw = 92, ch = 44;
		[['rebolam', 'R', 70], ['não rebolam', '', 300]].forEach(([tit, sufixo, y0]) => {
			const x0 = 600;
			rot(tit, 510, y0 - 18, sufixo ? COR.R : COR.cinza, 19, p.LEFT, p.BOLD);
			rot('deitar', x0 + cw / 2, y0 + 12, COR.D, 16); rot('não', x0 + cw * 1.5, y0 + 12, COR.cinza, 16); rot('total', x0 + cw * 2.5, y0 + 12, COR.cinza, 16);
			const linhas = [['sentar', 'S'], ['não', '']];
			linhas.forEach(([n, s], i) => {
				const y = y0 + 30 + i * ch;
				rot(n, x0 - 10, y + ch / 2, s ? COR.S : COR.cinza, 16, p.RIGHT);
				const a = val(s + 'D' + sufixo), b = val(s + sufixo);
				[a, b].forEach((v, j) => {
					p.fill(255); p.stroke(...COR.grelha); p.strokeWeight(1.2); p.rect(x0 + j * cw, y, cw, ch);
					rot(v, x0 + j * cw + cw / 2, y + ch / 2, COR.texto, 22, p.CENTER, p.BOLD);
				});
				p.fill(255); p.stroke(...COR.grelha); p.rect(x0 + 2 * cw, y, cw, ch);
				if (a !== '' && b !== '') rot(a + b, x0 + 2.5 * cw, y + ch / 2, COR.cinza, 20);
			});
			const y = y0 + 30 + 2 * ch;
			rot('total', x0 - 10, y + ch / 2, COR.cinza, 16, p.RIGHT);
			const cel = [['SD' + sufixo, 'D' + sufixo], ['S' + sufixo, sufixo]].map(par => par.map(val));
			for (let j = 0; j < 3; j++) {
				p.fill(255); p.stroke(...COR.grelha); p.rect(x0 + j * cw, y, cw, ch);
				const vs = j < 2 ? cel[j] : [...cel[0], ...cel[1]];
				if (vs.every(v => v !== '')) rot(vs.reduce((s, v) => s + v, 0), x0 + j * cw + cw / 2, y + ch / 2, j === 2 ? COR.texto : COR.cinza, 20, p.CENTER, j === 2 ? p.BOLD : p.NORMAL);
			}
		});
		if (ate >= 9) rot('37 + 43 = 80', 600 + 138, 560, COR.fim, 22, p.CENTER, p.BOLD);
	}

	function texto(sol, ate) {
		const y = 500;
		if (!sol) { rot('Preenche o diagrama de Venn: por onde é melhor começar?', 30, y, COR.cinza, 19, p.LEFT); return; }
		rot(`passo ${ate + 1} de ${NPASSOS}`, 30, y, COR.cinza, 15, p.LEFT);
		let t = '';
		if (ate === 0) t = 'Começa-se pelo centro: os 13 de «sentar e deitar» já incluem os 4 que sabem os três.';
		else if (ate <= 8) t = REG.find(r => r.passo === ate).t;
		if (t) rot(t, 30, y + 32, COR.texto, 20, p.LEFT);
		if (ate === 9) {
			rot('13 + 21 + 20 + 9 + 5 + 8 + 4 + 0 = 80', 30, y + 32, COR.texto, 20, p.LEFT);
			rot('Há 80 cães na escola.', 30, y + 66, COR.fim, 22, p.LEFT, p.BOLD);
		}
	}
};
