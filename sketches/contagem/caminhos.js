/* =====================================================================
   Contagem — utilitário dos problemas de caminhos mais curtos (Problemas 16, 17 e 18; 2026-12-26)
   CAMINHOS(p, cfg) recebe uma rede (nós com coordenadas no canvas e arestas, retas ou arcos de circunferência)
   e trata do que é comum aos três problemas:
     - o aluno desenha um caminho a partir de A clicando em pontos ligados ao último
       (clicar no último volta atrás; clicar num ponto do caminho corta-o aí);
     - diz se o caminho ainda pode ser o mais curto, se passou por um ponto proibido, se falta o obrigatório,
       e conta os caminhos certos diferentes que já encontrou;
     - na solução, escreve em cada ponto o número de caminhos mais curtos de A até lá
       (soma dos números dos pontos de onde se pode vir), camada a camada (distância a A).
   cfg = { W, H, nos: {id: [x, y]}, arestas: [[a, b]] ou [[a, b, {cx, cy, r, a1, a2}]] (arco de a1 a a2, sentido
           do canvas) ou [[a, b, null, peso]] (aresta com comprimento peso; por omissão 1; Problema 19),
           A, B, proibidos: [ids], obrigatorio: id, rotulos: {id: [texto, dx, dy]}, unidade, raio }
   Devolve { D, dA, num, fora, camada, ids, desenha(ate, opc), estado(x, y), ligar(cv), recomecar(), achados }.
   ===================================================================== */
function CAMINHOS(p, cfg) {
	const COR = {
		texto: [30, 41, 59], cinza: [100, 116, 139], rede: [71, 85, 105], claro: [203, 213, 225],
		cam: [29, 78, 216], novo: [234, 88, 12], sim: [22, 140, 40], nao: [220, 38, 38]
	};
	const ids = Object.keys(cfg.nos);
	const viz = {}; ids.forEach(v => viz[v] = []);
	const arestas = cfg.arestas.map(([a, b, arco, peso]) => ({ a, b, arco, peso: peso || 1 }));
	arestas.forEach(e => { viz[e.a].push(e.b); viz[e.b].push(e.a); });
	const chave = (u, v) => u < v ? u + '|' + v : v + '|' + u;
	const porPar = {}; arestas.forEach(e => porPar[chave(e.a, e.b)] = e);

	const peso = (u, v) => porPar[chave(u, v)].peso;
	// distâncias (soma dos pesos; sem pesos, número de arestas) a A e a B, na rede toda
	const bfs = s => {
		const d = { [s]: 0 }, feito = new Set();
		for (;;) {
			let u = null; for (const v in d) if (!feito.has(v) && (u === null || d[v] < d[u])) u = v;
			if (u === null) return d;
			feito.add(u);
			for (const v of viz[u]) { const nd = d[u] + peso(u, v); if (!(v in d) || nd < d[v]) d[v] = nd; }
		}
	};
	const dA = bfs(cfg.A), dB = bfs(cfg.B), D = dA[cfg.B];
	const naRota = v => dA[v] + dB[v] === D;
	const frente = (u, v) => naRota(u) && naRota(v) && dA[v] === dA[u] + peso(u, v);   // passo que mantém o caminho mais curto

	// pontos que não contam na solução: fora dos caminhos mais curtos, proibidos, ou que não passam pelo obrigatório
	const proib = new Set(cfg.proibidos || []);
	const fora = new Set(ids.filter(v => !naRota(v)));
	if (cfg.obrigatorio) {
		const P = cfg.obrigatorio;
		const ateP = new Set([P]), deP = new Set([P]);
		const porCamada = ids.filter(naRota).sort((u, v) => dA[u] - dA[v]);
		[...porCamada].reverse().forEach(u => { if (viz[u].some(v => ateP.has(v) && frente(u, v))) ateP.add(u); });
		porCamada.forEach(v => { if (viz[v].some(u => deP.has(u) && frente(u, v))) deP.add(v); });
		ids.forEach(v => { if (!ateP.has(v) && !deP.has(v)) fora.add(v); });
	}
	// número de caminhos mais curtos de A até cada ponto (0 nos proibidos)
	const num = {};
	ids.filter(v => !fora.has(v)).sort((u, v) => dA[u] - dA[v]).forEach(v => {
		num[v] = proib.has(v) ? 0 : v === cfg.A ? 1 : viz[v].filter(u => !fora.has(u) && frente(u, v)).reduce((s, u) => s + num[u], 0);
	});

	let cam = [cfg.A];
	const achados = new Set();
	const R = cfg.raio || 15;

	function analisa() {
		const ultimo = cam[cam.length - 1];
		const curto = cam.every((v, i) => i === 0 || frente(cam[i - 1], v));
		const mau = cam.find(v => proib.has(v));
		const temP = !cfg.obrigatorio || cam.includes(cfg.obrigatorio);
		const fim = ultimo === cfg.B;
		const certo = fim && curto && !mau && temP;
		return { ultimo, curto, mau, temP, fim, certo };
	}
	function clicar(v) {
		const i = cam.indexOf(v), ultimo = cam[cam.length - 1];
		if (v === ultimo) { if (cam.length > 1) cam.pop(); }
		else if (i >= 0) cam = cam.slice(0, i + 1);
		else if (viz[ultimo].includes(v) && ultimo !== cfg.B) cam.push(v);
		else return;
		const a = analisa(); if (a.certo) achados.add(cam.join(' '));
	}
	function noEm(x, y) {
		let melhor = null, dm = R + 6;
		for (const v of ids) { const [nx, ny] = cfg.nos[v], d = Math.hypot(nx - x, ny - y); if (d < dm) { dm = d; melhor = v; } }
		return melhor;
	}

	function traco(e) {
		const [x1, y1] = cfg.nos[e.a], [x2, y2] = cfg.nos[e.b];
		if (e.arco) { const { cx, cy, r, a1, a2 } = e.arco; p.noFill(); p.arc(cx, cy, 2 * r, 2 * r, a1, a2); }
		else p.line(x1, y1, x2, y2);
	}
	function rot(txt, x, y, c = COR.texto, tam = 18, ah = p.CENTER, estilo = p.NORMAL) {
		p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y);
	}

	// ate: −1 sem números; k ⇒ números dos pontos a distância ≤ k de A (a camada k a laranja)
	// opc.visivel(v): em vez de ate, diz que números se escrevem; opc.cor(v): cor da caixa (em vez de laranja/preto)
	function desenha(ate = -1, opc = {}) {
		const ve = v => opc.visivel ? opc.visivel(v) : dA[v] <= ate;
		const sol = ate >= 0;
		p.strokeCap(p.ROUND);
		for (const e of arestas) {
			const apagada = sol && (fora.has(e.a) || fora.has(e.b));
			p.stroke(...(apagada ? COR.claro : COR.rede)); p.strokeWeight(2.2); traco(e);
		}
		if (opc.realce) for (const e of arestas) { const c = opc.realce(e.a, e.b); if (c) { p.stroke(...c); p.strokeWeight(6); traco(e); } }   // realce(u, v) devolve uma cor ou nada
		// caminho do aluno
		const { curto, mau } = analisa();
		for (let i = 1; i < cam.length; i++) {
			const ok = frente(cam[i - 1], cam[i]) && cam.slice(0, i + 1).every((v, j) => j === 0 || frente(cam[j - 1], v));
			p.stroke(...(ok ? COR.cam : COR.nao)); p.strokeWeight(7); traco(porPar[chave(cam[i - 1], cam[i])]);
		}
		// pontos
		for (const v of ids) {
			const [x, y] = cfg.nos[v];
			if (sol && v in num && ve(v)) continue;
			const noCam = cam.includes(v);
			p.stroke(255); p.strokeWeight(1.5);
			p.fill(...(proib.has(v) ? COR.nao : noCam ? COR.cam : sol && fora.has(v) ? COR.claro : COR.rede));
			p.circle(x, y, noCam ? 12 : 9);
		}
		const ult = cam[cam.length - 1], [ux, uy] = cfg.nos[ult];
		p.noFill(); p.stroke(...(curto && !mau ? COR.cam : COR.nao)); p.strokeWeight(2.5); p.circle(ux, uy, 24);
		// números da solução
		if (sol) for (const v of ids) {
			if (!(v in num) || !ve(v)) continue;
			const [x, y] = cfg.nos[v], n = num[v], txt = String(n);
			const c = opc.cor ? opc.cor(v) : proib.has(v) ? COR.nao : v === cfg.B ? COR.sim : dA[v] === ate && !opc.semLaranja ? COR.novo : COR.texto;
			p.textSize(17); p.textStyle(p.BOLD);
			const w = Math.max(26, p.textWidth(txt) + 12);
			p.stroke(...c); p.strokeWeight(v === cfg.B || v === cfg.obrigatorio ? 2.5 : 1.5); p.fill(255);
			p.rect(x - w / 2, y - 13, w, 26, 7);
			rot(txt, x, y + 1, c, 17, p.CENTER, p.BOLD);
		}
		// rótulos (A, B, P, C, D…)
		for (const [v, [t, dx, dy]] of Object.entries(cfg.rotulos || {})) {
			const [x, y] = cfg.nos[v];
			rot(t, x + dx, y + dy, proib.has(v) ? COR.nao : COR.texto, 24, p.CENTER, p.BOLD);
		}
	}

	function estado(x, y) {
		const a = analisa(), un = cfg.unidade || ['passo', 'passos'];
		let n = 0; for (let i = 1; i < cam.length; i++) n += peso(cam[i - 1], cam[i]);
		let msg, c = COR.cinza;
		if (a.mau) { msg = `O caminho passa por ${cfg.rotulos[a.mau][0]}: não pode ser.`; c = COR.nao; }
		else if (!a.curto) { msg = 'Assim já não é o caminho mais curto.'; c = COR.nao; }
		else if (a.fim && !a.temP) { msg = `Chegaste a ${cfg.rotulos[cfg.B][0]}, mas sem passar por ${cfg.rotulos[cfg.obrigatorio][0]}.`; c = COR.nao; }
		else if (a.certo) { msg = 'Caminho mais curto ✓'; c = COR.sim; }
		else if (n === 0) msg = `Clica num ponto ligado a ${cfg.rotulos[cfg.A][0]} para começar o caminho.`;
		else msg = 'Clica no ponto seguinte (no último, para voltar atrás).';
		rot(msg, x, y, c, 18, p.LEFT, c === COR.cinza ? p.NORMAL : p.BOLD);
		rot(`comprimento: ${n} ${n === 1 ? un[0] : un[1]}`, x, y + 28, COR.texto, 16, p.LEFT);
		rot(`caminhos certos diferentes que já encontraste: ${achados.size}`, x, y + 52, COR.texto, 16, p.LEFT);
	}

	function ligar(cv) {
		const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cfg.W / r.width, (e.clientY - r.top) * cfg.H / r.height]; };
		cv.addEventListener('pointerdown', e => {
			const v = noEm(...pos(e)); if (!v) return;
			clicar(v); e.stopPropagation(); e.preventDefault();
		});
		cv.addEventListener('pointermove', e => {
			const v = noEm(...pos(e)), ult = cam[cam.length - 1];
			cv.style.cursor = v && (cam.includes(v) || (viz[ult].includes(v) && ult !== cfg.B)) ? 'pointer' : 'default';
		});
		['touchstart', 'touchmove'].forEach(t => cv.addEventListener(t, e => e.stopPropagation(), { passive: true }));
	}

	// parágrafo com quebra de linha automática; devolve o y a seguir
	function paragrafo(txt, x, y, w, c = COR.texto, tam = 17, estilo = p.NORMAL, entre = 1.32) {
		p.textSize(tam); p.textStyle(estilo);
		const linhas = [];
		let atual = '';
		for (const pal of txt.split(' ')) {
			const t = atual ? atual + ' ' + pal : pal;
			if (p.textWidth(t) > w && atual) { linhas.push(atual); atual = pal; } else atual = t;
		}
		if (atual) linhas.push(atual);
		linhas.forEach((l, i) => rot(l, x, y + i * tam * entre, c, tam, p.LEFT, estilo));
		return y + linhas.length * tam * entre + tam * 0.45;
	}

	return {
		COR, D, dA, num, fora, ids, rot, paragrafo, desenha, estado, ligar, achados,
		recomecar() { cam = [cfg.A]; },
		esquecer() { achados.clear(); },
		camada: k => ids.filter(v => v in num && dA[v] === k)
	};
}
