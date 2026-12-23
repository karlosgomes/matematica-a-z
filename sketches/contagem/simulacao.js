/* =====================================================================
   Simulação visual para os problemas de Contagem com probabilidade
   (pedido do utilizador, 2026-12-23: «a simulação de Python em modo visual, como nos applets do GeoGebra»).
   SIMULACAO(p, cfg) devolve um objeto que:
     · faz experiências (cfg.experiencia() → true/false; pode guardar o último resultado para o desenho);
     · desenha num retângulo {x, y, w, h} o gráfico da frequência relativa dos sucessos em função do n.º de experiências,
       com a reta da probabilidade exata (cfg.P, cfg.Ptex) quando se pede (mostrarExata);
     · cria os botões ▶ Simular / ❚❚, velocidade (1, 10, 100, 1000, 10 000 por segundo) e Recomeçar.
   Uso no sketch: const sim = SIMULACAO(p, {...}); sim.botoes(controlos); em draw: sim.passo(); sim.desenha(exata).
   ===================================================================== */
window.SIMULACAO = function (p, cfg) {
	const VELS = [1, 10, 100, 1000, 10000];
	const S = { n: 0, ok: 0, hist: [[0, 0]], salto: 1, joga: false, iv: 2, acum: 0, t0: 0, ultimo: null, bJoga: null, bVel: null };
	const COR = { texto: [30, 41, 59], cinza: [100, 116, 139], claro: [226, 232, 240], linha: [234, 88, 12], exata: [29, 78, 216] };

	function uma() {
		const r = cfg.experiencia();
		S.n++; if (r) S.ok++; S.ultimo = r;
		if (S.n % S.salto === 0) {
			S.hist.push([S.n, S.ok / S.n]);
			if (S.hist.length > 1500) { S.hist = S.hist.filter((_, i) => i % 2 === 0); S.salto *= 2; }   // guarda no máximo ~1500 pontos
		}
	}
	S.experiencias = k => { for (let i = 0; i < k; i++) uma(); };
	S.recomecar = () => { S.n = 0; S.ok = 0; S.hist = [[0, 0]]; S.salto = 1; S.ultimo = null; S.acum = 0; S.joga = false; atualizaBotoes(); };
	// chamado em cada draw: faz as experiências que cabem no tempo passado
	S.passo = () => {
		if (!S.joga) return 0;
		const agora = p.millis(), dt = Math.min(0.25, (agora - S.t0) / 1000); S.t0 = agora;
		S.acum += dt * VELS[S.iv];
		const k = Math.floor(S.acum); S.acum -= k;
		S.experiencias(k);
		return k;
	};
	function atualizaBotoes() {
		if (S.bJoga) S.bJoga.html(S.joga ? '❚❚ Parar' : '▶ Simular');
		if (S.bVel) S.bVel.html(`${VELS[S.iv].toLocaleString('pt-PT')} por segundo`);
	}
	S.botoes = (controlos) => {
		S.bJoga = UT.botao(p, controlos, '▶ Simular', () => { S.joga = !S.joga; S.t0 = p.millis(); atualizaBotoes(); }, 'atalho');
		S.bVel = UT.botao(p, controlos, '', () => { S.iv = (S.iv + 1) % VELS.length; atualizaBotoes(); }, 'atalho');
		UT.botao(p, controlos, 'Recomeçar', () => S.recomecar(), 'atalho');
		atualizaBotoes();
	};

	const fmtN = v => Math.round(v).toLocaleString('pt-PT');
	function passoBonito(max, alvo) { const b = Math.pow(10, Math.floor(Math.log10(max / alvo))); for (const m of [1, 2, 5, 10]) if (max / (m * b) <= alvo) return m * b; return 10 * b; }
	function rot(txt, x, y, c, tam, ah = p.LEFT, estilo = p.NORMAL) { p.noStroke(); p.fill(...c); p.textSize(tam); p.textStyle(estilo); p.textAlign(ah, p.CENTER); p.text(txt, x, y); }

	S.desenha = (mostrarExata) => {
		const { x, y, w, h } = cfg.caixa;
		const mL = 46, mB = 22, mT = 22, X0 = x + mL, Y0 = y + h - mB, Wg = w - mL - 8, Hg = h - mB - mT;
		// escalas: n de 0 até um valor «redondo» acima do atual; frequência de 0 até ao máximo visto (a partir de n = 10), pelo menos 3 × P
		const nMax = Math.max(cfg.nInicial || 50, S.n) * 1.05;
		let fMax = Math.max(cfg.fMin || (cfg.P * 3), cfg.P * 1.5);
		for (const [n, f] of S.hist) if (n >= 10 && f > fMax) fMax = f;
		fMax = Math.min(1, fMax * 1.1);
		const sx = n => X0 + n / nMax * Wg, sy = f => Y0 - Math.min(f, fMax) / fMax * Hg;
		// título com os contadores
		const fr = S.n ? UT.fmt(S.ok / S.n, 4) : '—';
		rot(w >= 420 ? `experiências: ${fmtN(S.n)} · sucessos: ${fmtN(S.ok)} · frequência relativa: ${fr}` : `n = ${fmtN(S.n)} · sucessos: ${fmtN(S.ok)} · freq. relativa: ${fr}`, x, y + 8, COR.texto, 14);
		// eixos e marcas
		p.stroke(...COR.claro); p.strokeWeight(1);
		const pf = passoBonito(fMax, 4), pn = passoBonito(nMax, 5);
		for (let f = pf; f <= fMax + 1e-12; f += pf) { p.line(X0, sy(f), X0 + Wg, sy(f)); rot(UT.fmt(f, f < 0.01 ? 3 : f < 0.1 ? 2 : 1), X0 - 5, sy(f), COR.cinza, 11, p.RIGHT); }
		for (let n = pn; n <= nMax; n += pn) rot(fmtN(n), sx(n), Y0 + 11, COR.cinza, 11, p.CENTER);
		p.stroke(...COR.texto); p.strokeWeight(1.5); p.line(X0, Y0, X0 + Wg, Y0); p.line(X0, Y0, X0, Y0 - Hg);
		rot('0', X0 - 5, Y0, COR.cinza, 11, p.RIGHT);
		// probabilidade exata
		if (mostrarExata) {
			p.stroke(...COR.exata); p.strokeWeight(2); p.drawingContext.setLineDash([7, 5]); p.line(X0, sy(cfg.P), X0 + Wg, sy(cfg.P)); p.drawingContext.setLineDash([]);
			rot(`P = ${cfg.Ptex}`, X0 + 6, sy(cfg.P) - 10, COR.exata, 13, p.LEFT, p.BOLD);
		}
		// frequência relativa
		if (S.hist.length > 1) {
			p.noFill(); p.stroke(...COR.linha); p.strokeWeight(2);
			p.beginShape(); for (const [n, f] of S.hist) p.vertex(sx(n), sy(f)); p.vertex(sx(S.n), sy(S.ok / S.n)); p.endShape();
			p.noStroke(); p.fill(...COR.linha); p.circle(sx(S.n), sy(S.ok / S.n), 7);
		} else rot('Carrega em ▶ Simular.', X0 + 10, Y0 - Hg / 2, COR.cinza, 14);
	};
	return S;
};
