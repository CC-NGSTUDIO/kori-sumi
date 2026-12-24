(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ZAP = "5511925175306"; // conceito: os contatos vão para a NG STUDIO
  const zap = (t) => `https://wa.me/${ZAP}?text=${encodeURIComponent(t)}`;
  $$("[data-zap]").forEach((a) => { a.href = zap(a.dataset.zap); a.target = "_blank"; a.rel = "noopener"; });

  // ── rolagem: um só cálculo por quadro ──
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)"), largo = matchMedia("(min-width: 861px)");
  const casa = $(".casa"), linha = $(".casa-linha"), trilho = $(".casa-trilho"), gestos = $(".gestos"), hero = $(".hero");
  const passos = $$(".gestos li"), fotos = $$(".gestos-fotos img"), barra = $(".barra");
  const secoes = $$(".barra-nav a").map((a) => [a, $(a.hash)]);
  let sobra = 0, passo = -1, pedido = false;
  const medir = () => {
    const lado = largo.matches && !reduzido.matches;
    casa.classList.toggle("casa--lado", lado);
    sobra = lado ? Math.max(0, linha.scrollWidth - innerWidth) : 0;
    casa.style.height = lado ? `${innerHeight + sobra}px` : "";
    trilho.tabIndex = lado ? -1 : 0;
    if (!lado) linha.style.transform = "";
    mover();
  };
  const mover = () => {
    pedido = false;
    const y = scrollY, vh = innerHeight;
    barra.classList.toggle("barra--solida", y > 40);
    if (y < vh * 1.2 && !reduzido.matches) hero.style.setProperty("--p", (y / vh).toFixed(4));
    if (sobra) linha.style.transform = `translate3d(${-Math.min(sobra, Math.max(0, y - casa.offsetTop))}px,0,0)`;
    const g = gestos.getBoundingClientRect(), n = Math.min(2, Math.max(0, Math.floor((-g.top / (g.height - vh)) * 3)));
    if (n !== passo) { passo = n; passos.forEach((e, i) => e.classList.toggle("ativo", i === n)); fotos.forEach((e, i) => e.classList.toggle("vista", i <= n)); }
    let atual = null;
    for (const [a, s] of secoes) if (s.getBoundingClientRect().top < vh * 0.45) atual = a;
    for (const [a] of secoes) a === atual ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  };
  addEventListener("scroll", () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } }, { passive: true });
  addEventListener("resize", medir); addEventListener("load", medir); reduzido.addEventListener("change", medir);
  new IntersectionObserver(([e]) => hero.classList.toggle("parado", !e.isIntersecting)).observe(hero);

  $(".pausa").addEventListener("click", (e) => { const p = hero.classList.toggle("pausado"); e.currentTarget.setAttribute("aria-label", p ? "Continuar o movimento do fundo" : "Pausar o movimento do fundo"); });

  // ── cardápio que vira página ──
  const folhas = $$(".folha"), indice = $(".indice"), num = $(".virar-num"), [ant, prox] = $$("[data-virar]");
  let pag = 0;
  const abrir = (n) => {
    pag = Math.min(folhas.length - 1, Math.max(0, n));
    folhas.forEach((f, i) => { f.classList.toggle("virada", i < pag); f.classList.toggle("aberta", i === pag); f.inert = i !== pag; f.style.zIndex = folhas.length - i; });
    $$("button", indice).forEach((b, i) => b.setAttribute("aria-pressed", String(i + 1 === pag)));
    ant.disabled = pag === 0; prox.disabled = pag === folhas.length - 1;
    num.textContent = `${pag + 1} de ${folhas.length}`;
  };
  folhas.slice(1).forEach((f, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = f.dataset.nome; b.onclick = () => abrir(i + 1); indice.append(b); });
  $$("[data-virar]").forEach((b) => (b.onclick = () => abrir(pag + +b.dataset.virar)));
  $(".livro").addEventListener("click", (e) => { if (!e.target.closest("a")) abrir(pag === folhas.length - 1 ? 0 : pag + 1); });
  abrir(0);

  // ── reserva ──
  const HORAS = ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dia = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  // devolve o motivo de o dia não servir, ou os horários que ainda dá para pedir
  const agenda = (s, agora) => {
    if (!s) return { erro: "Escolha o dia da reserva." };
    const hoje = iso(agora);
    if (s < hoje) return { erro: "Esse dia já passou. Escolha outro." };
    if (dia(s).getDay() === 1) return { erro: "Segunda a casa não abre. Escolha de terça a domingo." };
    const hm = `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
    const horas = HORAS.filter((h) => s > hoje || h > hm);
    return horas.length ? { horas } : { erro: "Os horários de hoje já acabaram. Escolha outro dia." };
  };
  const form = $("#form-reserva"), data = $("#r-data"), nome = $("#r-nome"), pessoas = $("#r-pessoas"), lista = $(".horas-lista"), fim = $(".ficha-fim");
  const erro = (id, campo, t) => { $(id).textContent = t || ""; if (campo) campo.setAttribute("aria-invalid", String(!!t)); return !!t; };
  data.min = iso(new Date());
  const montarHoras = () => {
    const a = data.value ? agenda(data.value, new Date()) : { horas: HORAS }, antes = form.elements.hora?.value;
    lista.innerHTML = HORAS.map((h) => `<label><input type="radio" name="hora" value="${h}"${a.horas?.includes(h) ? (h === antes ? " checked" : "") : " disabled"}><span>${h.replace(":", "h").replace("h00", "h")}</span></label>`).join("");
    erro("#e-data", data, data.value && a.erro);
  };
  data.addEventListener("change", montarHoras); montarHoras();
  lista.addEventListener("change", () => erro("#e-hora"));
  nome.addEventListener("input", () => nome.value.trim() && erro("#e-nome", nome));
  $$("[data-soma]").forEach((b) => (b.onclick = () => {
    const n = Math.min(8, Math.max(1, +pessoas.value + +b.dataset.soma)); pessoas.value = n;
    $("[data-soma='-1']").disabled = n === 1; $("[data-soma='1']").disabled = n === 8;
  }));
  form.addEventListener("submit", (e) => {
    e.preventDefault(); fim.textContent = "";
    const a = agenda(data.value, new Date()), hora = form.elements.hora.value, horaOk = a.horas?.includes(hora);
    const falhas = [
      erro("#e-data", data, a.erro) && data,
      erro("#e-hora", null, !a.erro && !horaOk && "Escolha um horário.") && $("input:not(:disabled)", lista),
      erro("#e-nome", nome, !nome.value.trim() && "Escreva seu nome para a reserva.") && nome,
    ].filter(Boolean);
    if (falhas.length) return falhas[0].focus();
    const quando = dia(data.value).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }), obs = form.elements.obs.value.trim();
    const n = +pessoas.value, url = zap(`Oi! Quero reservar na Kōri & Sumi.\n\nNome: ${nome.value.trim()}\nLugar: ${form.elements.lugar.value}\nDia: ${quando}\nHorário: ${hora}\nPessoas: ${n}${obs ? `\nObservação: ${obs}` : ""}`);
    fim.innerHTML = `Pedido escrito. Se o WhatsApp não abriu, <a href="${url}" target="_blank" rel="noopener">abra por aqui</a>.`;
    window.open(url, "_blank", "noopener");
  });
  window.__agenda = agenda; // usado por fonte/ferramentas/testar.py
  medir();
})();
