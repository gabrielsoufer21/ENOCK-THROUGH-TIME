// ===== Aviso na tela (para itens de exemplo ainda sem arquivo) =====
const aviso = document.querySelector("#aviso");

function mostrarAviso(mensagem) {
  aviso.textContent = mensagem;
}

// ===== Poesias de A a Z: agrupar e ordenar automaticamente =====
// Cada PDF vai para o grupo da primeira letra do título:
// começa com A fica no grupo A, com B no grupo B... até o Z.
// Você pode colar cartões novos em qualquer ordem no HTML:
// este código organiza tudo sozinho quando a página abre.
const listaPoesias = document.querySelector("#lista-poesias");
const gruposPoesias = document.querySelector("#grupos-poesias");
const indiceLetras = document.querySelector("#indice-letras");

function tituloDaPoesia(cartao) {
  return cartao.querySelector("strong").textContent.trim();
}

function letraInicial(titulo) {
  // Tira os acentos para "Árvore" cair no grupo A e "Éden" no grupo E
  const semAcento = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const primeira = semAcento.charAt(0).toUpperCase();
  // Título que não começa com letra (número, símbolo) vai para o grupo #
  return /[A-Z]/.test(primeira) ? primeira : "#";
}

// 1) Ordena todos os cartões pelo título, em ordem alfabética
const cartoes = Array.from(gruposPoesias.querySelectorAll(".cartao-pdf"));
cartoes.sort((a, b) =>
  tituloDaPoesia(a).localeCompare(tituloDaPoesia(b), "pt-BR")
);

// 2) Separa os cartões em grupos por letra (A, B, C... Z, e # por último)
const grupos = new Map();
cartoes.forEach((cartao) => {
  const letra = letraInicial(tituloDaPoesia(cartao));
  if (!grupos.has(letra)) grupos.set(letra, []);
  grupos.get(letra).push(cartao);
});
const letrasOrdenadas = Array.from(grupos.keys()).sort((a, b) => {
  if (a === "#") return 1;
  if (b === "#") return -1;
  return a.localeCompare(b, "pt-BR");
});

// 3) Monta na tela um grupo para cada letra, com cabeçalho e grade
gruposPoesias.innerHTML = "";
letrasOrdenadas.forEach((letra) => {
  const grupo = document.createElement("section");
  grupo.className = "grupo-letra";
  grupo.id = "letra-" + letra.toLowerCase();

  const cabecalho = document.createElement("h3");
  cabecalho.className = "letra-cabecalho";
  const quantidade = grupos.get(letra).length;
  cabecalho.innerHTML =
    '<span class="letra">' + letra + "</span>" +
    '<span class="linha"></span>' +
    '<span class="quantidade">' +
    quantidade + (quantidade === 1 ? " poesia" : " poesias") +
    "</span>";
  grupo.appendChild(cabecalho);

  const grade = document.createElement("div");
  grade.className = "grade";
  grupos.get(letra).forEach((cartao) => grade.appendChild(cartao));
  grupo.appendChild(grade);
  gruposPoesias.appendChild(grupo);

  // 4) Botão da letra no índice: rola a lista até aquele grupo
  const botaoLetra = document.createElement("button");
  botaoLetra.type = "button";
  botaoLetra.textContent = letra;
  botaoLetra.setAttribute("aria-label", "Ir para as poesias da letra " + letra);
  botaoLetra.addEventListener("click", () => {
    listaPoesias.scrollTo({
      top: grupo.offsetTop - listaPoesias.offsetTop,
      behavior: "smooth",
    });
  });
  indiceLetras.appendChild(botaoLetra);
});

// ===== PDFs: enquanto o href for "#", avisa que falta o arquivo =====
// Quando você colocar o PDF real no href, o cartão abre o arquivo.
document.querySelectorAll(".cartao-pdf").forEach((cartao) => {
  cartao.addEventListener("click", (evento) => {
    if (cartao.getAttribute("href") === "#") {
      evento.preventDefault();
      const nome = cartao.querySelector("strong").textContent;
      mostrarAviso(
        '"' + nome + '" ainda é um exemplo. Coloque o arquivo PDF no href do cartão para ele abrir de verdade.'
      );
    }
  });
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