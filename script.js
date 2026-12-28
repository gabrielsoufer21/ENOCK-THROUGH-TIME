// ===== Aviso na tela (para itens de exemplo ainda sem arquivo) =====
const aviso = document.querySelector("#aviso");

function mostrarAviso(mensagem) {
  aviso.textContent = mensagem;
}

// ===== Poesias e músicas de A a Z: agrupar e ordenar sozinho =====
// A mesma organização serve para as duas seções: cada poesia e cada
// música vai para o grupo da primeira letra do título — começa com A
// fica no grupo A, com B no grupo B... até o Z. Você pode colar itens
// novos em qualquer ordem no HTML: este código organiza tudo sozinho
// quando a página abre e monta o índice de letras para escolher.
function letraInicial(titulo) {
  // Tira os acentos para "Árvore" cair no grupo A e "Éden" no grupo E
  const semAcento = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const primeira = semAcento.charAt(0).toUpperCase();
  // Título que não começa com letra (número, símbolo) vai para o grupo #
  return /[A-Z]/.test(primeira) ? primeira : "#";
}

function organizarDeAaZ(opcoes) {
  // 1) Ordena todos os itens pelo título, em ordem alfabética
  const itens = Array.from(opcoes.container.querySelectorAll(opcoes.seletor));
  itens.sort((a, b) =>
    opcoes.pegarTitulo(a).localeCompare(opcoes.pegarTitulo(b), "pt-BR")
  );

  // 2) Separa os itens em grupos por letra (A, B, C... Z, e # por último)
  const grupos = new Map();
  itens.forEach((item) => {
    const letra = letraInicial(opcoes.pegarTitulo(item));
    if (!grupos.has(letra)) grupos.set(letra, []);
    grupos.get(letra).push(item);
  });
  const letrasOrdenadas = Array.from(grupos.keys()).sort((a, b) => {
    if (a === "#") return 1;
    if (b === "#") return -1;
    return a.localeCompare(b, "pt-BR");
  });

  // 3) Monta na tela um grupo para cada letra, com cabeçalho e grade
  opcoes.container.innerHTML = "";
  letrasOrdenadas.forEach((letra) => {
    const grupo = document.createElement("section");
    grupo.className = "grupo-letra";
    grupo.id = opcoes.prefixoId + letra.toLowerCase();

    const cabecalho = document.createElement("h3");
    cabecalho.className = "letra-cabecalho";
    const quantidade = grupos.get(letra).length;
    cabecalho.innerHTML =
      '<span class="letra">' + letra + "</span>" +
      '<span class="linha"></span>' +
      '<span class="quantidade">' +
      quantidade + " " + (quantidade === 1 ? opcoes.singular : opcoes.plural) +
      "</span>";
    grupo.appendChild(cabecalho);

    const grade = document.createElement("div");
    grade.className = "grade";
    grupos.get(letra).forEach((item) => grade.appendChild(item));
    grupo.appendChild(grade);
    opcoes.container.appendChild(grupo);

    // 4) Botão da letra no índice: rola a lista até aquele grupo
    const botaoLetra = document.createElement("button");
    botaoLetra.type = "button";
    botaoLetra.textContent = letra;
    botaoLetra.setAttribute("aria-label", opcoes.rotuloIndice + letra);
    botaoLetra.addEventListener("click", () => {
      opcoes.lista.scrollTo({
        top: grupo.offsetTop - opcoes.lista.offsetTop,
        behavior: "smooth",
      });
    });
    opcoes.indice.appendChild(botaoLetra);
  });
}

// Poesias: o título de cada cartão é o texto dentro do <strong>
organizarDeAaZ({
  lista: document.querySelector("#lista-poesias"),
  container: document.querySelector("#grupos-poesias"),
  indice: document.querySelector("#indice-letras"),
  seletor: ".cartao-pdf",
  pegarTitulo: (cartao) => cartao.querySelector("strong").textContent.trim(),
  singular: "poesia",
  plural: "poesias",
  prefixoId: "letra-",
  rotuloIndice: "Ir para as poesias da letra ",
});

// Músicas: a mesma coisa, com o nome de cada música como título
organizarDeAaZ({
  lista: document.querySelector("#lista-musicas"),
  container: document.querySelector("#grupos-musicas"),
  indice: document.querySelector("#indice-letras-musicas"),
  seletor: ".item-musica",
  pegarTitulo: (item) => item.querySelector(".nome-musica").textContent.trim(),
  singular: "música",
  plural: "músicas",
  prefixoId: "musica-letra-",
  rotuloIndice: "Ir para as músicas da letra ",
});

// ===== PDF sobreposto à página =====
// Ao tocar num cartão de poesia, o PDF não abre outra página: ele
// aparece por cima de todo o site, dentro da caixa de pontas
// arredondadas (#pdf-sobreposto, no fim do index.html). O círculo
// com × na parte de cima fecha o PDF e a pessoa já está de volta
// à página principal, no mesmo lugar onde estava.
const pdfSobreposto = document.querySelector("#pdf-sobreposto");
const pdfQuadro = document.querySelector("#pdf-quadro");
const pdfExemplo = document.querySelector("#pdf-exemplo");
const pdfTitulo = document.querySelector("#pdf-titulo");
const pdfExemploTitulo = document.querySelector("#pdf-exemplo-titulo");
const pdfAbrirArquivo = document.querySelector("#pdf-abrir-arquivo");
const botaoFecharPdf = document.querySelector("#pdf-fechar");

// Guarda o cartão que abriu o PDF, para voltar o foco a ele ao fechar
let cartaoQueAbriuPdf = null;

function abrirPdf(cartao) {
  const nome = cartao.querySelector("strong").textContent.trim();
  const arquivo = cartao.getAttribute("href");
  cartaoQueAbriuPdf = cartao;
  pdfTitulo.textContent = nome;

  if (!arquivo || arquivo === "#") {
    // Cartão ainda de exemplo: a caixa abre com o aviso no lugar
    // do PDF, para já dar para ver como ela fica sobre a página
    pdfQuadro.hidden = true;
    pdfQuadro.removeAttribute("src");
    pdfAbrirArquivo.hidden = true;
    pdfExemploTitulo.textContent = nome;
    pdfExemplo.hidden = false;
  } else {
    // PDF de verdade: o arquivo do href entra no quadro da caixa
    pdfExemplo.hidden = true;
    pdfQuadro.src = arquivo;
    pdfQuadro.title = nome;
    pdfQuadro.hidden = false;
    pdfAbrirArquivo.href = arquivo;
    pdfAbrirArquivo.hidden = false;
  }

  pdfSobreposto.hidden = false;
  // Trava a rolagem da página de trás enquanto o PDF está aberto
  document.body.classList.add("pdf-aberto");
  botaoFecharPdf.focus();
}

function fecharPdf() {
  pdfSobreposto.hidden = true;
  document.body.classList.remove("pdf-aberto");
  // Tira o arquivo do quadro para ele parar de carregar
  pdfQuadro.removeAttribute("src");
  if (cartaoQueAbriuPdf) cartaoQueAbriuPdf.focus();
}

// Tocar num cartão abre o PDF sobreposto, sem sair da página
document.querySelectorAll(".cartao-pdf").forEach((cartao) => {
  cartao.addEventListener("click", (evento) => {
    evento.preventDefault();
    abrirPdf(cartao);
  });
});

// O círculo com × fecha o PDF
botaoFecharPdf.addEventListener("click", fecharPdf);

// Tocar fora da caixa, no fundo escurecido, também fecha
pdfSobreposto.addEventListener("click", (evento) => {
  if (evento.target === pdfSobreposto) fecharPdf();
});

// A tecla Esc também fecha, para quem está no computador
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && !pdfSobreposto.hidden) fecharPdf();
});

// ===== Ondinha sonora de cada player =====
document.querySelectorAll(".onda").forEach((onda) => {
  for (let i = 0; i < 22; i++) {
    const barra = document.createElement("span");
    const altura = 8 + Math.round(Math.abs(Math.sin(i * 1.7)) * 24);
    barra.style.height = altura + "px";
    barra.style.animationDelay = i * 45 + "ms";
    onda.appendChild(barra);
  }
});

// ===== Play / pause das músicas =====
function formatarTempo(segundos) {
  if (!isFinite(segundos)) return "0:00";
  const minutos = Math.floor(segundos / 60);
  const resto = Math.floor(segundos % 60);
  return minutos + ":" + String(resto).padStart(2, "0");
}

document.querySelectorAll(".player").forEach((player) => {
  const botao = player.querySelector(".botao-play");
  const audio = player.querySelector("audio");
  const duracao = player.querySelector(".duracao");
  const nome = player
    .closest(".item-musica")
    .querySelector(".nome-musica").textContent;

  // Mostra a duração total quando o arquivo carrega
  audio.addEventListener("loadedmetadata", () => {
    duracao.textContent = formatarTempo(audio.duration);
  });

  // Enquanto toca, mostra quanto já passou
  audio.addEventListener("timeupdate", () => {
    duracao.textContent = formatarTempo(audio.currentTime);
  });

  audio.addEventListener("ended", () => {
    botao.textContent = "▶";
    player.classList.remove("tocando");
    duracao.textContent = formatarTempo(audio.duration);
  });

  botao.addEventListener("click", () => {
    // Ainda sem arquivo de áudio: avisa em vez de fingir que toca
    if (!audio.getAttribute("src")) {
      mostrarAviso(
        '"' + nome + '" ainda é um exemplo. Coloque o arquivo de áudio no src do <audio> para tocar de verdade.'
      );
      return;
    }

    if (audio.paused) {
      // Pausa as outras músicas antes de tocar esta
      document.querySelectorAll("audio").forEach((outro) => {
        if (outro !== audio) outro.pause();
      });
      document.querySelectorAll(".player").forEach((outro) => {
        if (outro !== player) {
          outro.classList.remove("tocando");
          outro.querySelector(".botao-play").textContent = "▶";
        }
      });
      // Se o arquivo não carregar, volta o botão para ▶ e avisa,
      // em vez de fingir que está tocando
      audio.play().catch(() => {
        botao.textContent = "▶";
        player.classList.remove("tocando");
        mostrarAviso(
          'Não consegui tocar "' + nome + '". Confira se o arquivo de áudio está no src do <audio>.'
        );
      });
      botao.textContent = "⏸";
      player.classList.add("tocando");
      mostrarAviso("Tocando: " + nome);
    } else {
      audio.pause();
      botao.textContent = "▶";
      player.classList.remove("tocando");
    }
  });
});

// ===== Destaque ao passar o mouse ou tocar =====
// Quando o mouse passa por cima (ou o dedo toca) num cartão de PDF
// ou numa música, o JavaScript coloca a classe "destacado" naquele
// item. Quem faz o item se sobressair — levantar um pouco, crescer
// e ganhar uma sombra maior — é o CSS, nas regras .destacado do
// style.css. Quando o mouse sai (ou o dedo solta), a classe é
// retirada e o item volta ao normal.
document
  .querySelectorAll(".cartao-pdf, .item-musica")
  .forEach((item) => {
    const destacar = () => item.classList.add("destacado");
    const tirarDestaque = () => item.classList.remove("destacado");

    // Mouse passando por cima destaca; saindo de cima, tira
    item.addEventListener("pointerenter", destacar);
    item.addEventListener("pointerleave", (evento) => {
      if (evento.pointerType === "mouse") tirarDestaque();
    });

    // Dedo (ou clique) apertando: destaca na hora. Ao soltar o
    // dedo, espera um instante antes de tirar, para dar tempo
    // de ver o item se sobressaindo.
    item.addEventListener("pointerdown", destacar);
    item.addEventListener("pointerup", (evento) => {
      if (evento.pointerType !== "mouse") {
        setTimeout(tirarDestaque, 350);
      }
    });

    // Se a pessoa começar a rolar a lista com o dedo no item,
    // o destaque sai para não ficar grudado durante a rolagem
    item.addEventListener("pointercancel", tirarDestaque);

    // Teclado: ao chegar no item com a tecla Tab, também destaca
    item.addEventListener("focusin", destacar);
    item.addEventListener("focusout", tirarDestaque);
  });