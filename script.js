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
  lista: document.querySelector("#lista-poesia"),
  container: document.querySelector("#grupos-poesia"),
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

// ===== Galeria de fotos =====
// A lista de fotos é a fileira de miniaturas do HTML: cada botão
// .galeria-miniatura guarda o arquivo no data-foto e o nome no
// data-legenda. Este código mostra a foto escolhida em destaque,
// monta os pontinhos, marca a miniatura selecionada com a borda
// dourada e abre a foto ampliada sobreposta ao tocar na foto
// grande. Para adicionar foto nova, basta copiar uma miniatura
// no HTML (veja o comentário "COMO ADICIONAR OU TROCAR UMA FOTO").
const galeriaFoto = document.querySelector("#galeria-foto");
const galeriaAbrir = document.querySelector("#galeria-abrir");
const galeriaLegenda = document.querySelector("#galeria-legenda");
const galeriaPontos = document.querySelector("#galeria-pontos");
const galeriaMiniaturas = document.querySelector("#galeria-miniaturas");
const miniaturas = Array.from(
  document.querySelectorAll(".galeria-miniatura")
);
const reservaTitulo = document.querySelector("#galeria-reserva-titulo");
const reservaArquivo = document.querySelector("#galeria-reserva-arquivo");

const fotoSobreposta = document.querySelector("#foto-sobreposta");
const fotoAmpliada = document.querySelector("#foto-ampliada");
const fotoExemplo = document.querySelector("#foto-exemplo");
const fotoExemploTitulo = document.querySelector("#foto-exemplo-titulo");
const fotoExemploTexto = document.querySelector("#foto-exemplo-texto");
const fotoAmpliadaTitulo = document.querySelector("#foto-ampliada-titulo");
const botaoFecharFoto = document.querySelector("#foto-fechar");

let fotoAtual = 0;
// Verdadeiro quando o arquivo da foto em destaque carregou; falso
// enquanto ela é só um exemplo aguardando o arquivo na pasta fotos/
let fotoCarregou = false;

// A foto grande só aparece por cima do espaço reservado quando o
// arquivo carrega de verdade
galeriaFoto.addEventListener("load", () => {
  fotoCarregou = true;
  galeriaFoto.classList.add("pronta");
  atualizarFotoAmpliada();
});
galeriaFoto.addEventListener("error", () => {
  fotoCarregou = false;
  galeriaFoto.classList.remove("pronta");
  atualizarFotoAmpliada();
});

// Miniatura sem arquivo ainda: esconde a imagem quebrada e deixa
// só o fundo com o nome da foto
miniaturas.forEach((miniatura) => {
  const imagem = miniatura.querySelector("img");
  if (!imagem) return;
  const marcarSemFoto = () => miniatura.classList.add("sem-foto");
  imagem.addEventListener("error", marcarSemFoto);
  if (imagem.complete && imagem.naturalWidth === 0) marcarSemFoto();
});

// Um pontinho para cada foto, embaixo da foto grande
const pontos = miniaturas.map((miniatura, indice) => {
  const ponto = document.createElement("button");
  ponto.type = "button";
  ponto.setAttribute(
    "aria-label",
    "Ver a foto " + (indice + 1) + ": " + miniatura.dataset.legenda
  );
  ponto.addEventListener("click", () => mostrarFoto(indice));
  galeriaPontos.appendChild(ponto);
  return ponto;
});

// Mostra a foto do índice pedido (volta ao começo depois da
// última, e à última antes da primeira)
function mostrarFoto(indice) {
  if (miniaturas.length === 0) return;
  fotoAtual =
    ((indice % miniaturas.length) + miniaturas.length) %
    miniaturas.length;
  const miniatura = miniaturas[fotoAtual];
  const arquivo = miniatura.dataset.foto;
  const legenda = miniatura.dataset.legenda;

  // Troca a foto grande; se o arquivo ainda não existir, o espaço
  // reservado aparece dizendo qual arquivo falta
  fotoCarregou = false;
  galeriaFoto.classList.remove("pronta");
  galeriaFoto.src = arquivo;
  galeriaFoto.alt = legenda;
  if (galeriaFoto.complete && galeriaFoto.naturalWidth > 0) {
    fotoCarregou = true;
    galeriaFoto.classList.add("pronta");
  }
  reservaTitulo.textContent = legenda;
  reservaArquivo.textContent = "Aguardando o arquivo " + arquivo;
  galeriaAbrir.setAttribute("aria-label", "Ampliar a foto: " + legenda);
  galeriaLegenda.textContent =
    "Foto " + (fotoAtual + 1) + " de " + miniaturas.length +
    " — " + legenda;

  // Marca a miniatura selecionada (borda dourada) e o pontinho ativo
  miniaturas.forEach((outra, i) => {
    outra.classList.toggle("selecionada", i === fotoAtual);
    if (i === fotoAtual) {
      outra.setAttribute("aria-current", "true");
    } else {
      outra.removeAttribute("aria-current");
    }
  });
  pontos.forEach((ponto, i) => {
    ponto.classList.toggle("ativo", i === fotoAtual);
  });

  // Rola a fileira na horizontal até a miniatura selecionada
  // ficar visível, sem mexer na rolagem da página
  galeriaMiniaturas.scrollTo({
    left:
      miniatura.offsetLeft -
      galeriaMiniaturas.clientWidth / 2 +
      miniatura.clientWidth / 2,
    behavior: "smooth",
  });

  atualizarFotoAmpliada();
}

// Mantém a caixa da foto ampliada combinando com a foto atual,
// esteja ela aberta ou fechada
function atualizarFotoAmpliada() {
  if (miniaturas.length === 0) return;
  const miniatura = miniaturas[fotoAtual];
  const arquivo = miniatura.dataset.foto;
  const legenda = miniatura.dataset.legenda;
  fotoAmpliadaTitulo.textContent =
    "Foto " + (fotoAtual + 1) + " de " + miniaturas.length +
    " — " + legenda;

  if (fotoCarregou) {
    fotoExemplo.hidden = true;
    fotoAmpliada.src = arquivo;
    fotoAmpliada.alt = legenda;
    fotoAmpliada.hidden = false;
  } else {
    // Foto ainda de exemplo: a caixa abre com o aviso no lugar
    // da foto, igualzinho à caixa do PDF de exemplo
    fotoAmpliada.hidden = true;
    fotoAmpliada.removeAttribute("src");
    fotoExemploTitulo.textContent = legenda;
    fotoExemploTexto.textContent =
      "Esta foto ainda é um exemplo. Coloque o arquivo " + arquivo +
      " na pasta fotos do repositório e ela aparece aqui, maior, " +
      "sobreposta à página.";
    fotoExemplo.hidden = false;
  }
}

// Setas nas laterais da foto grande
document
  .querySelector("#galeria-anterior")
  .addEventListener("click", () => mostrarFoto(fotoAtual - 1));
document
  .querySelector("#galeria-proxima")
  .addEventListener("click", () => mostrarFoto(fotoAtual + 1));

// Tocar numa miniatura mostra aquela foto em destaque
miniaturas.forEach((miniatura, indice) => {
  miniatura.addEventListener("click", () => mostrarFoto(indice));
});

// Deslizar o dedo sobre a foto grande também navega; o toque
// parado continua abrindo a foto ampliada
let toqueInicioX = null;
let deslizou = false;
galeriaAbrir.addEventListener("pointerdown", (evento) => {
  toqueInicioX = evento.clientX;
  deslizou = false;
});
galeriaAbrir.addEventListener("pointerup", (evento) => {
  if (toqueInicioX === null) return;
  const distancia = evento.clientX - toqueInicioX;
  toqueInicioX = null;
  if (Math.abs(distancia) > 48) {
    deslizou = true;
    mostrarFoto(fotoAtual + (distancia < 0 ? 1 : -1));
  }
});

// Tocar na foto grande abre ela maior, sobreposta ao site
galeriaAbrir.addEventListener("click", () => {
  if (deslizou) {
    deslizou = false;
    return;
  }
  atualizarFotoAmpliada();
  fotoSobreposta.hidden = false;
  // Trava a rolagem da página de trás enquanto a foto está aberta
  document.body.classList.add("foto-aberta");
  botaoFecharFoto.focus();
});

function fecharFoto() {
  fotoSobreposta.hidden = true;
  document.body.classList.remove("foto-aberta");
  galeriaAbrir.focus();
}

// O círculo com × fecha a foto ampliada
botaoFecharFoto.addEventListener("click", fecharFoto);

// Tocar fora da caixa, no fundo escurecido, também fecha
fotoSobreposta.addEventListener("click", (evento) => {
  if (evento.target === fotoSobreposta) fecharFoto();
});

// Setas dentro da caixa: continua navegando sem fechar
document
  .querySelector("#foto-anterior")
  .addEventListener("click", () => mostrarFoto(fotoAtual - 1));
document
  .querySelector("#foto-proxima")
  .addEventListener("click", () => mostrarFoto(fotoAtual + 1));

// No computador, com a foto ampliada aberta: Esc fecha e as
// setas do teclado passam as fotos
document.addEventListener("keydown", (evento) => {
  if (fotoSobreposta.hidden) return;
  if (evento.key === "Escape") fecharFoto();
  if (evento.key === "ArrowLeft") mostrarFoto(fotoAtual - 1);
  if (evento.key === "ArrowRight") mostrarFoto(fotoAtual + 1);
});

// Começa mostrando a primeira foto da fileira
mostrarFoto(0);