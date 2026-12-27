const CHAVE_ESTOQUE = "testeVeiculosEstoque";
const CHAVE_MIGRACAO = "testeVeiculosMigracaoConcluida";
const CHAVE_FAVORITOS = "testeVeiculosFavoritos";

const SUPABASE_URL = "https://zinhjxabrvotualdjmet.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kXCHpEewCqi5wMfvSL-qHw_B-tx-8hx";
const ADMIN_ID = "074420af-704c-4d51-a5cd-00e2dfb3b8b4";
const TELEFONE_WHATSAPP = "5551981832658";

const FOTO_PADRAO = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80";

let supabaseClient = null;
let usuarioAtual = null;
let veiculos = [];
let estoqueDisponivel = false;
let carregandoEstoque = false;
let mostrarSomenteFavoritos = false;
let formularioConfigurado = false;

const visualizacoesRegistradasNestaPagina = new Set();

const $ = id => document.getElementById(id);

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function normalizarTexto(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLocaleLowerCase("pt-BR");
}

function formatarPreco(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function imagemSegura(url) {
    if (typeof url !== "string" || !url.trim()) return "";

    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url)) {
        return url;
    }

    try {
        const endereco = new URL(url);
        return ["https:", "http:"].includes(endereco.protocol)
            ? endereco.href
            : "";
    } catch {
        return "";
    }
}

function gerarUUID() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();

    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, letra => {
        const numero = Math.random() * 16 | 0;
        return (letra === "x" ? numero : (numero & 3 | 8)).toString(16);
    });
}

function mostrarMensagem(texto, erro = false) {
    const elemento = $("mensagem-admin");
    if (!elemento) return;

    elemento.textContent = texto;
    elemento.className = erro
        ? "mensagem-admin erro"
        : "mensagem-admin sucesso";
}

function obterFavoritos() {
    try {
        const lista = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || "[]");
        return Array.isArray(lista) ? lista.map(String) : [];
    } catch {
        return [];
    }
}

function veiculoFavoritado(id) {
    return obterFavoritos().includes(String(id));
}

function atualizarBotaoFavoritos() {
    const botao = $("botao-favoritos");
    if (!botao) return;

    botao.textContent = mostrarSomenteFavoritos
        ? "♥ Ver todos os veículos"
        : `♥ Meus favoritos (${obterFavoritos().length})`;

    botao.classList.toggle("favoritos-filtro-ativo", mostrarSomenteFavoritos);
}

function alternarFavorito(id) {
    const favoritos = obterFavoritos();
    const chave = String(id);

    const atualizados = favoritos.includes(chave)
        ? favoritos.filter(item => item !== chave)
        : [...favoritos, chave];

    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(atualizados));

    atualizarBotaoFavoritos();

    const botao = $("botao-favorito-detalhe");

    if (botao) {
        const ativo = atualizados.includes(chave);
        botao.classList.toggle("favorito-ativo", ativo);
        botao.textContent = ativo
            ? "♥ Remover dos favoritos"
            : "♡ Adicionar aos favoritos";
    } else {
        buscarVeiculos();
    }
}

function obterFotos(carro) {
    const fotos = Array.isArray(carro?.fotos) ? carro.fotos : [];

    return [...new Set([carro?.imagem, ...fotos]
        .map(imagemSegura)
        .filter(Boolean))]
        .slice(0, 10);
}

function linkDetalhes(id) {
    const url = new URL("detalhes.html", window.location.href);
    url.searchParams.set("id", String(id));
    return url.href;
}

function abrirDetalhes(id) {
    localStorage.setItem("veiculoSelecionado", String(id));
    window.location.href = linkDetalhes(id);
}

async function compartilharVeiculo(carro) {
    const url = linkDetalhes(carro.id);
    const dados = {
        title: `${carro.marca} ${carro.modelo} | TESTE VEÍCULOS`,
        text: `Confira este veículo por ${formatarPreco(carro.preco)}.`,
        url
    };

    if (navigator.share) {
        try {
            await navigator.share(dados);
            return;
        } catch (erro) {
            if (erro.name === "AbortError") return;
        }
    }

    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(url);
            alert("Link do anúncio copiado!");
            return;
        } catch {
            // Usa a alternativa abaixo.
        }
    }

    prompt("Copie o link do anúncio:", url);
}

function carregarEstoqueLocal() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_ESTOQUE) || "[]");
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function salvarEstoqueLocal(lista) {
    localStorage.setItem(CHAVE_ESTOQUE, JSON.stringify(lista));
}

function comprimirImagem(arquivo) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader();

        leitor.onload = () => {
            const imagem = new Image();

            imagem.onload = () => {
                const escala = Math.min(
                    1,
                    1600 / imagem.width,
                    1200 / imagem.height
                );

                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(imagem.width * escala));
                canvas.height = Math.max(1, Math.round(imagem.height * escala));

                const contexto = canvas.getContext("2d");

                if (!contexto) {
                    reject(new Error("Não foi possível processar a foto."));
                    return;
                }

                contexto.fillStyle = "#ffffff";
                contexto.fillRect(0, 0, canvas.width, canvas.height);
                contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);

                resolve(canvas.toDataURL("image/jpeg", 0.80));
            };

            imagem.onerror = () => reject(new Error("Não foi possível abrir a imagem."));
            imagem.src = leitor.result;
        };

        leitor.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
        leitor.readAsDataURL(arquivo);
    });
}

async function iniciarSupabase() {
    if (!window.supabase) {
        await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
            script.onload = resolve;
            script.onerror = () => reject(new Error("Falha ao carregar o Supabase."));
            document.head.appendChild(script);
        });
    }

    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );
}

async function enviarImagemStorage(imagem) {
    if (!imagem.startsWith("data:image/")) return imagem;
    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        throw new Error("Entre no painel administrativo novamente.");
    }

    const resposta = await fetch(imagem);
    const arquivo = await resposta.blob();
    const caminho = `${usuarioAtual.id}/${gerarUUID()}.jpg`;

    const { error } = await supabaseClient.storage
        .from("veiculos")
        .upload(caminho, arquivo, {
            contentType: "image/jpeg",
            upsert: false
        });

    if (error) throw error;

    const { data } = supabaseClient.storage
        .from("veiculos")
        .getPublicUrl(caminho);

    return data.publicUrl;
}

// Cria o filtro usando somente as marcas presentes no estoque.
function atualizarContagemMarcas() {
    const seletor = $("marca");
    if (!seletor) return;

    const selecionada = normalizarTexto(seletor.value);
    const marcas = new Map();

    veiculos.forEach(carro => {
        const nome = String(carro.marca || "").trim();
        const chave = normalizarTexto(nome);

        if (!chave) return;

        if (!marcas.has(chave)) {
            marcas.set(chave, { nome, quantidade: 0 });
        }

        marcas.get(chave).quantidade++;
    });

    seletor.replaceChildren(
        new Option(`Todas as marcas (${veiculos.length})`, "")
    );

    [...marcas.entries()]
        .sort((a, b) => a[1].nome.localeCompare(b[1].nome, "pt-BR"))
        .forEach(([chave, marca]) => {
            seletor.add(new Option(
                `${marca.nome} (${marca.quantidade})`,
                chave
            ));
        });

    seletor.value = marcas.has(selecionada) ? selecionada : "";
}

async function carregarEstoqueOnline() {
    if (carregandoEstoque) return;

    carregandoEstoque = true;
    estoqueDisponivel = false;
    const lista = $("lista-veiculos");
    const mensagem = $("nenhum-veiculo");

    if (mensagem) mensagem.hidden = true;
    if (lista) {
        lista.setAttribute("aria-busy", "true");
        lista.innerHTML = `
            <div class="estoque-loading" role="status">
                <div class="spinner-estoque" aria-hidden="true"></div>
                <p>Buscando veículos em estoque...</p>
            </div>`;
    }

    try {
        const { data, error } = await supabaseClient
            .from("veiculos")
            .select("*")
            .order("id", { ascending: true });

        if (error) throw error;
        veiculos = data || [];
        estoqueDisponivel = true;
        carregandoEstoque = false;

        atualizarContagemMarcas();
        atualizarBotaoFavoritos();
        buscarVeiculos();
        carregarDetalhes();
        mostrarEstoqueAdmin();
    } catch (erro) {
        console.error("Erro ao carregar estoque:", erro);
        estoqueDisponivel = false;
        if (mensagem) mensagem.hidden = true;
        if (lista) {
            lista.innerHTML = `
                <div class="estoque-erro" role="alert">
                    <p>Não foi possível carregar o estoque.</p>
                    <button type="button" class="botao" id="tentar-novamente">
                        Tentar novamente
                    </button>
                </div>`;
            $("tentar-novamente")?.addEventListener("click", carregarEstoqueOnline);
        }
        mostrarMensagem("Erro ao carregar o estoque: " + erro.message, true);
    } finally {
        carregandoEstoque = false;
        if (lista) lista.setAttribute("aria-busy", "false");
    }
}

function buscarVeiculos() {
    if (!estoqueDisponivel || carregandoEstoque) return;
    const marca = normalizarTexto($("marca")?.value);
    const minimo = $("precoMinimo");
    const maximo = $("precoMaximo");
    const ano = $("anoMinimo");
    const criterio = $("ordenar-veiculos")?.value || "recentes";
    const favoritos = obterFavoritos();

    const resultado = veiculos.filter(carro => {
        if (marca && normalizarTexto(carro.marca) !== marca) return false;
        if (minimo && Number(carro.preco) < Number(minimo.value)) return false;
        if (maximo && Number(carro.preco) > Number(maximo.value)) return false;
        if (ano && Number(carro.ano) < Number(ano.value)) return false;
        if (mostrarSomenteFavoritos && !favoritos.includes(String(carro.id))) {
            return false;
        }

        return true;
    });

    resultado.sort((a, b) => {
        switch (criterio) {
            case "menor-preco":
                return Number(a.preco) - Number(b.preco);
            case "maior-preco":
                return Number(b.preco) - Number(a.preco);
            case "ano-novo":
                return Number(b.ano) - Number(a.ano);
            case "ano-antigo":
                return Number(a.ano) - Number(b.ano);
            case "modelo":
                return `${a.marca} ${a.modelo}`.localeCompare(
                    `${b.marca} ${b.modelo}`, "pt-BR"
                );
            default: {
                const dataA = Date.parse(a.created_at) || 0;
                const dataB = Date.parse(b.created_at) || 0;

                return dataB - dataA ||
                    String(b.id).localeCompare(String(a.id), "pt-BR", {
                        numeric: true
                    });
            }
        }
    });

    mostrarVeiculos(resultado);
}

function mostrarVeiculos(lista) {
    const container = $("lista-veiculos");
    const mensagem = $("nenhum-veiculo");

    if (!container) return;

    container.replaceChildren();

    if (mensagem) mensagem.hidden = lista.length > 0;

    lista.forEach(carro => {
        const card = document.createElement("article");
        card.className = "card-veiculo";

        const imagem = document.createElement("img");
        imagem.src = imagemSegura(carro.imagem) || FOTO_PADRAO;
        imagem.alt = `${carro.marca} ${carro.modelo}`;
        imagem.loading = "lazy";
        imagem.decoding = "async";
        imagem.onerror = () => {
            imagem.onerror = null;
            imagem.src = FOTO_PADRAO;
        };

        const favorito = veiculoFavoritado(carro.id);
        const botaoFavorito = document.createElement("button");
        botaoFavorito.type = "button";
        botaoFavorito.className =
            `botao-favorito-card${favorito ? " favorito-ativo" : ""}`;
        botaoFavorito.textContent = favorito ? "♥" : "♡";
        botaoFavorito.setAttribute("aria-pressed", String(favorito));
        botaoFavorito.setAttribute(
            "aria-label",
            favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"
        );
        botaoFavorito.addEventListener("click", () => alternarFavorito(carro.id));

        const conteudo = document.createElement("div");
        conteudo.className = "card-conteudo";
        conteudo.innerHTML = `
            ${carro.oportunidade
                ? '<span class="selo-oportunidade">★ OPORTUNIDADE</span>'
                : ""}
            <h3>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h3>
            <p>Ano: ${Number(carro.ano)}</p>
            <p class="preco">${formatarPreco(carro.preco)}</p>
        `;

        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "botao";
        botao.textContent = "Ver detalhes";
        botao.addEventListener("click", () => abrirDetalhes(carro.id));

        conteudo.appendChild(botao);
        card.append(imagem, botaoFavorito, conteudo);
        container.appendChild(card);
    });

    atualizarBotaoFavoritos();
}

function atualizarPrecos() {
    const minimo = $("precoMinimo");
    const maximo = $("precoMaximo");

    if (!minimo || !maximo) return;

    if (Number(minimo.value) > Number(maximo.value)) {
        if (document.activeElement === minimo) {
            maximo.value = minimo.value;
        } else {
            minimo.value = maximo.value;
        }
    }

    if ($("valorMinimo")) $("valorMinimo").textContent = formatarPreco(minimo.value);
    if ($("valorMaximo")) $("valorMaximo").textContent = formatarPreco(maximo.value);
}

function atualizarAnoMinimo() {
    if ($("anoMinimo") && $("valorAnoMinimo")) {
        $("valorAnoMinimo").textContent = $("anoMinimo").value;
    }
}

async function registrarVisualizacao(carro) {
    const chave = String(carro.id);
    if (visualizacoesRegistradasNestaPagina.has(chave)) return;

    visualizacoesRegistradasNestaPagina.add(chave);

    try {
        const { data, error } = await supabaseClient.rpc(
            "incrementar_visualizacao",
            { p_veiculo_id: carro.id }
        );

        if (error) throw error;

        if (data !== null && data !== undefined && Number.isFinite(Number(data))) {
            carro.visualizacoes = Number(data);

            if ($("contador-visualizacoes")) {
                $("contador-visualizacoes").textContent =
                    `Visualizações: ${Number(data).toLocaleString("pt-BR")}`;
            }
        }
    } catch (erro) {
        console.warn("Não foi possível registrar a visualização:", erro);
        visualizacoesRegistradasNestaPagina.delete(chave);
    }
}

function criarLinhaEspecificacao(rotulo, valor) {
    if (valor === null || valor === undefined || valor === "") return "";

    return `
        <div class="especificacao-item">
            <span>${escaparHTML(rotulo)}</span>
            <strong>${escaparHTML(valor)}</strong>
        </div>
    `;
}

function montarEspecificacoes(carro) {
    const km = carro.quilometragem !== null &&
        carro.quilometragem !== undefined
        ? `${Number(carro.quilometragem).toLocaleString("pt-BR")} km`
        : "";

    const opcionais = Array.isArray(carro.opcionais) ? carro.opcionais : [];

    return `
        <section class="detalhe-especificacoes">
            <h2>Ficha técnica do veículo</h2>
            <div class="especificacoes-grid">
                ${criarLinhaEspecificacao("Ano de fabricação", carro.ano)}
                ${criarLinhaEspecificacao("Ano/modelo", carro.ano_modelo)}
                ${criarLinhaEspecificacao("Quilometragem", km)}
                ${criarLinhaEspecificacao("Placa", carro.placa)}
                ${criarLinhaEspecificacao("Portas", carro.portas)}
                ${criarLinhaEspecificacao("Combustível", carro.combustivel)}
                ${criarLinhaEspecificacao("Cor", carro.cor)}
                ${criarLinhaEspecificacao("Câmbio", carro.cambio)}
                ${criarLinhaEspecificacao(
                    "Aceita troca",
                    carro.aceita_troca === true ? "Sim" :
                    carro.aceita_troca === false ? "Não" : ""
                )}
            </div>
            ${opcionais.length ? `
                <div class="detalhe-opcionais">
                    <h3>Opcionais</h3>
                    <ul>${opcionais.map(item =>
                        `<li>${escaparHTML(item)}</li>`
                    ).join("")}</ul>
                </div>` : ""}
            ${carro.adicionais ? `
                <div class="detalhe-adicionais">
                    <h3>Descrição do veículo</h3>
                    <p>${escaparHTML(carro.adicionais).replace(/\n/g, "<br>")}</p>
                </div>` : ""}
        </section>
    `;
}

function carregarDetalhes() {
    const container = $("detalhes-carro");
    if (!container) return;

    const id = new URLSearchParams(window.location.search).get("id") ??
        localStorage.getItem("veiculoSelecionado");

    const carro = veiculos.find(item => String(item.id) === String(id));

    if (!carro) {
        container.textContent = "Veículo não encontrado. Volte ao estoque e escolha outro.";
        return;
    }

    localStorage.setItem("veiculoSelecionado", String(carro.id));

    const fotos = obterFotos(carro);
    if (!fotos.length) fotos.push(FOTO_PADRAO);

    const mensagem = `Olá! Tenho interesse no ${carro.marca} ${carro.modelo}, ano ${carro.ano}, anunciado por ${formatarPreco(carro.preco)}. Gostaria de fazer uma oferta!\n\nVeja o anúncio: ${linkDetalhes(carro.id)}`;

    const whatsapp = `https://wa.me/${TELEFONE_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

    container.innerHTML = `
        <div class="detalhe-card">
            <div class="detalhe-foto-container">
                <img id="foto-detalhe-veiculo"
                    class="foto-detalhe-ampliavel"
                    src="${escaparHTML(fotos[0])}"
                    alt="${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}"
                    title="Clique para ampliar"
                    tabindex="0" role="button">
                ${fotos.length > 1 ? `
                    <div class="controles-galeria">
                        <button type="button" id="foto-anterior" aria-label="Foto anterior">‹</button>
                        <span id="contador-fotos">1 / ${fotos.length}</span>
                        <button type="button" id="foto-proxima" aria-label="Próxima foto">›</button>
                    </div>
                    <div class="galeria-miniaturas">
                        ${fotos.map((foto, i) => `
                            <button type="button" class="miniatura-foto${i === 0 ? " ativa" : ""}"
                                data-indice-foto="${i}" aria-label="Mostrar foto ${i + 1}">
                                <img src="${escaparHTML(foto)}" alt="Foto ${i + 1}" loading="lazy">
                            </button>
                        `).join("")}
                    </div>` : ""}
                <span class="dica-ampliar-foto">Clique na foto para ampliar</span>
            </div>
            <div class="informacoes-carro">
                <h1>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h1>
                <p><strong>Marca:</strong> ${escaparHTML(carro.marca)}</p>
                <p><strong>Modelo:</strong> ${escaparHTML(carro.modelo)}</p>
                <p><strong>Ano:</strong> ${Number(carro.ano)}</p>
                <p class="preco">${formatarPreco(carro.preco)}</p>
                <p id="contador-visualizacoes" class="contador-visualizacoes">
                    Visualizações: ${Number(carro.visualizacoes || 0).toLocaleString("pt-BR")}
                </p>
                ${carro.oportunidade
                    ? '<span class="selo-oportunidade selo-detalhe">★ OPORTUNIDADE</span>'
                    : ""}
                <div class="acoes-anuncio">
                    <button type="button" id="botao-favorito-detalhe"
                        class="botao-favorito-detalhe${veiculoFavoritado(carro.id) ? " favorito-ativo" : ""}">
                        ${veiculoFavoritado(carro.id) ? "♥ Remover dos favoritos" : "♡ Adicionar aos favoritos"}
                    </button>
                    <button type="button" id="botao-compartilhar" class="botao-compartilhar">
                        ↗ Compartilhar anúncio
                    </button>
                </div>
                <a href="${escaparHTML(whatsapp)}" target="_blank"
                    rel="noopener noreferrer" class="botao-whatsapp">
                    Fazer oferta pelo WhatsApp
                </a>
            </div>
        </div>
        ${montarEspecificacoes(carro)}
        <div id="visualizador-foto" class="visualizador-foto" aria-hidden="true">
            <button type="button" class="visualizador-fechar" id="fechar-visualizador" aria-label="Fechar imagem">×</button>
            ${fotos.length > 1 ? `
                <button type="button" class="visualizador-nav visualizador-anterior" id="modal-foto-anterior" aria-label="Foto anterior">‹</button>
                <span class="visualizador-contador" id="modal-contador-fotos">1 / ${fotos.length}</span>
                <button type="button" class="visualizador-nav visualizador-proxima" id="modal-foto-proxima" aria-label="Próxima foto">›</button>
            ` : ""}
            <div class="visualizador-area">
                <img id="imagem-ampliada" src="${escaparHTML(fotos[0])}" alt="Foto ampliada do veículo">
            </div>
            <p class="visualizador-instrucao">
                Clique na região que deseja aproximar. Dê duplo clique para restaurar.
            </p>
        </div>
    `;

    registrarVisualizacao(carro);

    $("botao-favorito-detalhe").onclick = () => alternarFavorito(carro.id);
    $("botao-compartilhar").onclick = () => compartilharVeiculo(carro);

    const fotoDetalhe = $("foto-detalhe-veiculo");
    const visualizador = $("visualizador-foto");
    const ampliada = $("imagem-ampliada");
    let indice = 0;
    let zoom = 1;
    let temporizador = null;

    function atualizarZoom() {
        ampliada.style.transform = `scale(${zoom})`;
        ampliada.style.cursor = zoom > 1 ? "zoom-out" : "zoom-in";
        ampliada.classList.toggle("zoom-ativo", zoom > 1);
    }

    function trocarFoto(novoIndice) {
        indice = (novoIndice + fotos.length) % fotos.length;
        fotoDetalhe.src = fotos[indice];
        ampliada.src = fotos[indice];
        zoom = 1;
        ampliada.style.transformOrigin = "center center";
        atualizarZoom();

        container.querySelectorAll(".miniatura-foto").forEach((miniatura, i) => {
            miniatura.classList.toggle("ativa", i === indice);
        });

        ["contador-fotos", "modal-contador-fotos"].forEach(id => {
            if ($(id)) $(id).textContent = `${indice + 1} / ${fotos.length}`;
        });
    }

    function abrirVisualizador() {
        zoom = 1;
        ampliada.style.transformOrigin = "center center";
        atualizarZoom();
        visualizador.classList.add("ativo");
        visualizador.setAttribute("aria-hidden", "false");
        document.body.classList.add("visualizador-aberto");
        $("fechar-visualizador").focus();
    }

    function fecharVisualizador() {
        clearTimeout(temporizador);
        visualizador.classList.remove("ativo");
        visualizador.setAttribute("aria-hidden", "true");
        document.body.classList.remove("visualizador-aberto");
        zoom = 1;
        atualizarZoom();
        fotoDetalhe.focus();
    }

    container.querySelectorAll(".miniatura-foto").forEach(botao => {
        botao.onclick = () => trocarFoto(Number(botao.dataset.indiceFoto));
    });

    if ($("foto-anterior")) $("foto-anterior").onclick = () => trocarFoto(indice - 1);
    if ($("foto-proxima")) $("foto-proxima").onclick = () => trocarFoto(indice + 1);
    if ($("modal-foto-anterior")) $("modal-foto-anterior").onclick = () => trocarFoto(indice - 1);
    if ($("modal-foto-proxima")) $("modal-foto-proxima").onclick = () => trocarFoto(indice + 1);

    fotoDetalhe.onclick = abrirVisualizador;
    fotoDetalhe.onkeydown = evento => {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            abrirVisualizador();
        }
    };

    ampliada.onclick = evento => {
        clearTimeout(temporizador);
        const x = evento.clientX;
        const y = evento.clientY;

        temporizador = setTimeout(() => {
            const retangulo = ampliada.getBoundingClientRect();
            const posX = Math.max(0, Math.min(100, (x - retangulo.left) / retangulo.width * 100));
            const posY = Math.max(0, Math.min(100, (y - retangulo.top) / retangulo.height * 100));

            ampliada.style.transformOrigin = `${posX}% ${posY}%`;
            zoom = zoom > 1 ? 1 : 2.2;
            atualizarZoom();
        }, 220);
    };

    ampliada.ondblclick = evento => {
        evento.preventDefault();
        clearTimeout(temporizador);
        zoom = 1;
        ampliada.style.transformOrigin = "center center";
        atualizarZoom();
    };

    $("fechar-visualizador").onclick = fecharVisualizador;

    visualizador.onclick = evento => {
        if (evento.target === visualizador ||
            evento.target.classList.contains("visualizador-area")) {
            fecharVisualizador();
        }
    };

    document.onkeydown = evento => {
        if (!visualizador.classList.contains("ativo")) return;
        if (evento.key === "Escape") fecharVisualizador();
        if (evento.key === "ArrowLeft") trocarFoto(indice - 1);
        if (evento.key === "ArrowRight") trocarFoto(indice + 1);
    };
}

function mostrarPreviewFotos(fotos) {
    const container = $("preview-fotos");
    if (!container) return;

    container.innerHTML = fotos.length
        ? fotos.slice(0, 10).map((url, i) => `
            <div class="mini-preview">
                <img src="${escaparHTML(url)}" alt="Prévia ${i + 1}">
                <span>Foto ${i + 1}</span>
            </div>
        `).join("")
        : "<p>Nenhuma foto selecionada.</p>";
}

function limparFormulario() {
    const formulario = $("form-veiculo");
    if (!formulario) return;

    formulario.reset();
    $("indice-edicao").value = "";
    $("titulo-formulario").textContent = "Cadastrar veículo";
    $("botao-salvar").textContent = "Cadastrar veículo";
    $("cancelar-edicao").hidden = true;

    if ($("admin-oportunidade")) $("admin-oportunidade").checked = false;

    mostrarPreviewFotos([]);
}

function preencherFormulario(carro) {
    const campos = {
        "admin-marca": carro.marca,
        "admin-modelo": carro.modelo,
        "admin-ano": carro.ano,
        "admin-ano-modelo": carro.ano_modelo,
        "admin-preco": carro.preco,
        "admin-quilometragem": carro.quilometragem,
        "admin-placa": carro.placa,
        "admin-portas": carro.portas,
        "admin-combustivel": carro.combustivel,
        "admin-cor": carro.cor,
        "admin-cambio": carro.cambio,
        "admin-aceita-troca": String(carro.aceita_troca === true),
        "admin-adicionais": carro.adicionais
    };

    Object.entries(campos).forEach(([id, valor]) => {
        if ($(id)) $(id).value = valor ?? "";
    });

    if ($("admin-oportunidade")) {
        $("admin-oportunidade").checked = carro.oportunidade === true;
    }

    const opcionais = Array.isArray(carro.opcionais) ? carro.opcionais : [];

    document.querySelectorAll(".admin-opcional").forEach(checkbox => {
        checkbox.checked = opcionais.includes(checkbox.value);
    });
}

function editarVeiculo(indice) {
    const carro = veiculos[indice];
    if (!carro) return;

    limparFormulario();
    $("indice-edicao").value = String(indice);
    preencherFormulario(carro);

    $("admin-arquivos-imagem").value = "";
    $("admin-imagem").value = carro.imagem?.startsWith("data:")
        ? ""
        : carro.imagem || "";

    mostrarPreviewFotos(obterFotos(carro));
    $("titulo-formulario").textContent = "Editar veículo";
    $("botao-salvar").textContent = "Salvar alterações";
    $("cancelar-edicao").hidden = false;

    mostrarMensagem("Altere os campos e clique em Salvar alterações.");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function mostrarEstoqueAdmin() {
    const container = $("admin-lista-veiculos");
    const contador = $("total-veiculos");

    if (!container) return;

    if (contador) contador.textContent = `${veiculos.length} veículo(s)`;

    container.replaceChildren();

    if (!veiculos.length) {
        container.innerHTML = "<p>Nenhum veículo cadastrado.</p>";
        return;
    }

    veiculos.forEach((carro, indice) => {
        const item = document.createElement("div");
        item.className = "admin-veiculo";
        item.innerHTML = `
            <img src="${escaparHTML(imagemSegura(carro.imagem) || FOTO_PADRAO)}"
                alt="${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}"
                loading="lazy">
            <div class="admin-veiculo-info">
                <h3>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h3>
                <p>Ano: ${Number(carro.ano)}</p>
                <p class="preco">${formatarPreco(carro.preco)}</p>
                <p>Visualizações: ${Number(carro.visualizacoes || 0).toLocaleString("pt-BR")}</p>
                <p>${carro.oportunidade ? "★ Marcado como oportunidade" : "Sem selo de oportunidade"}</p>
            </div>
            <div class="admin-veiculo-acoes">
                <button type="button" class="botao botao-editar" data-editar="${indice}">Editar</button>
                <button type="button" class="botao botao-excluir" data-excluir="${indice}">Excluir</button>
            </div>
        `;

        item.querySelector("[data-editar]").onclick = () => editarVeiculo(indice);
        item.querySelector("[data-excluir]").onclick = () => excluirVeiculo(indice);
        container.appendChild(item);
    });
}

async function excluirVeiculo(indice) {
    const carro = veiculos[indice];

    if (!carro || !usuarioAtual || usuarioAtual.id !== ADMIN_ID) return;

    if (!confirm(`Tem certeza que deseja excluir ${carro.marca} ${carro.modelo}?`)) {
        return;
    }

    const botoes = document.querySelectorAll("[data-excluir]");
    botoes.forEach(botao => botao.disabled = true);

    try {
        const { data, error } = await supabaseClient
            .from("veiculos")
            .delete()
            .eq("id", carro.id)
            .select("id");

        if (error) throw error;

        if (!data?.length) {
            throw new Error("O Supabase não confirmou a exclusão. Verifique as permissões.");
        }

        // Não apaga fotos do Storage automaticamente: elas podem estar
        // sendo usadas por outro anúncio.
        limparFormulario();
        await carregarEstoqueOnline();
        mostrarMensagem("Anúncio excluído com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível excluir o anúncio: " + erro.message, true);
    } finally {
        botoes.forEach(botao => botao.disabled = false);
    }
}

async function salvarFormulario(evento) {
    evento.preventDefault();

    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        mostrarMensagem("Entre novamente no painel administrativo.", true);
        return;
    }

    const botaoSalvar = $("botao-salvar");
    const marca = $("admin-marca").value.trim();
    const modelo = $("admin-modelo").value.trim();
    const ano = Number($("admin-ano").value);
    const anoModeloCampo = $("admin-ano-modelo").value;
    const anoModelo = anoModeloCampo ? Number(anoModeloCampo) : null;
    const preco = Number($("admin-preco").value);

    const kmCampo = $("admin-quilometragem").value;
    const quilometragem = kmCampo === "" ? null : Number(kmCampo);

    const portasCampo = $("admin-portas").value;
    const portas = portasCampo === "" ? null : Number(portasCampo);

    const placa = $("admin-placa").value.trim();
    const combustivel = $("admin-combustivel").value;
    const cor = $("admin-cor").value.trim();
    const cambio = $("admin-cambio").value;
    const aceitaTroca = $("admin-aceita-troca").value === "true";
    const adicionais = $("admin-adicionais").value.trim();
    const oportunidade = Boolean($("admin-oportunidade")?.checked);

    const opcionais = [...document.querySelectorAll(".admin-opcional:checked")]
        .map(checkbox => checkbox.value);

    const imagemOriginal = $("admin-imagem").value.trim();
    const arquivos = Array.from($("admin-arquivos-imagem").files || []);
    const indice = $("indice-edicao").value;
    const carroAnterior = indice !== "" ? veiculos[Number(indice)] : null;

    if (!marca || !modelo || !Number.isInteger(ano) || ano < 1900 || ano > 2100 ||
        !Number.isFinite(preco) || preco <= 0) {
        mostrarMensagem("Confira a marca, o modelo, o ano e o preço.", true);
        return;
    }

    if (anoModelo !== null &&
        (!Number.isInteger(anoModelo) || anoModelo < 1900 || anoModelo > 2100)) {
        mostrarMensagem("Informe um ano/modelo válido.", true);
        return;
    }

    if (quilometragem !== null &&
        (!Number.isFinite(quilometragem) || quilometragem < 0)) {
        mostrarMensagem("Informe uma quilometragem válida.", true);
        return;
    }

    if (portas !== null && (!Number.isInteger(portas) || portas < 2 || portas > 6)) {
        mostrarMensagem("Informe um número de portas válido.", true);
        return;
    }

    // Valida todos os arquivos selecionados, sem usar a variável
    // 'arquivo' fora do laço.
    if (arquivos.length > 10 || arquivos.some(arquivo =>
        !arquivo.type.startsWith("image/") || arquivo.size > 10 * 1024 * 1024
    )) {
        mostrarMensagem("Selecione até 10 imagens, cada uma com no máximo 10 MB.", true);
        return;
    }

    if (indice !== "" && !carroAnterior) {
        mostrarMensagem("Veículo não encontrado. Atualize o painel.", true);
        return;
    }

    if (arquivos.length === 0 && imagemOriginal && !imagemSegura(imagemOriginal)) {
        mostrarMensagem("Informe uma URL de imagem HTTP ou HTTPS válida.", true);
        return;
    }

    botaoSalvar.disabled = true;
    botaoSalvar.textContent = "Salvando...";

    try {
        let fotos = obterFotos(carroAnterior);

        if (arquivos.length) {
            // Uma nova seleção substitui a galeria anterior.
            fotos = [];

            for (let i = 0; i < arquivos.length; i++) {
                mostrarMensagem(`Enviando foto ${i + 1} de ${arquivos.length}...`);
                const comprimida = await comprimirImagem(arquivos[i]);
                fotos.push(await enviarImagemStorage(comprimida));
            }
        } else if (imagemOriginal) {
            const url = imagemSegura(imagemOriginal);

            if (fotos.length) fotos[0] = url;
            else fotos.push(url);
        }

        fotos = [...new Set(fotos.filter(Boolean))].slice(0, 10);

        if (!fotos.length) {
            throw new Error("Selecione pelo menos uma foto ou informe uma URL.");
        }

        const dados = {
            marca,
            modelo,
            ano,
            ano_modelo: anoModelo,
            preco,
            quilometragem,
            placa: placa || null,
            portas,
            combustivel: combustivel || null,
            cor: cor || null,
            cambio: cambio || null,
            aceita_troca: aceitaTroca,
            opcionais,
            adicionais: adicionais || null,
            imagem: fotos[0],
            oportunidade,
            user_id: usuarioAtual.id
        };

        // Só envia a galeria se a coluna já existir na tabela.
        const temColunaFotos = veiculos.some(carro =>
            Object.prototype.hasOwnProperty.call(carro, "fotos")
        );

        if (temColunaFotos) {
            dados.fotos = fotos;
        } else if (fotos.length > 1) {
            throw new Error(
                "A tabela ainda não possui a coluna fotos. Para salvar várias fotos, crie essa coluna como text[]."
            );
        }

        let resultado;

        if (indice === "") {
            resultado = await supabaseClient.from("veiculos").insert(dados);
        } else {
            resultado = await supabaseClient
                .from("veiculos")
                .update(dados)
                .eq("id", carroAnterior.id);
        }

        if (resultado.error) throw resultado.error;

        await carregarEstoqueOnline();
        limparFormulario();

        mostrarMensagem(
            indice === ""
                ? "Veículo cadastrado com sucesso!"
                : "Veículo atualizado com sucesso!"
        );
    } catch (erro) {
        console.error("Erro ao salvar:", erro);
        mostrarMensagem(erro.message || "Não foi possível salvar o veículo.", true);
    } finally {
        botaoSalvar.disabled = false;
        botaoSalvar.textContent = $("indice-edicao").value === ""
            ? "Cadastrar veículo"
            : "Salvar alterações";
    }
}

function configurarFormularioAdmin() {
    if (formularioConfigurado || !$("form-veiculo")) return;
    formularioConfigurado = true;

    $("form-veiculo").addEventListener("submit", salvarFormulario);

    const campoArquivo = $("admin-arquivos-imagem");
    const campoImagem = $("admin-imagem");
    let urlsTemporarias = [];

    function liberarPreviews() {
        urlsTemporarias.forEach(url => URL.revokeObjectURL(url));
        urlsTemporarias = [];
    }

    if (campoArquivo) {
        campoArquivo.addEventListener("change", () => {
            liberarPreviews();

            const arquivos = Array.from(campoArquivo.files || []);

            if (arquivos.length > 10 || arquivos.some(arquivo =>
                !arquivo.type.startsWith("image/") || arquivo.size > 10 * 1024 * 1024
            )) {
                campoArquivo.value = "";
                mostrarPreviewFotos([]);
                mostrarMensagem("Selecione até 10 imagens de no máximo 10 MB cada.", true);
                return;
            }

            urlsTemporarias = arquivos.map(arquivo => URL.createObjectURL(arquivo));
            mostrarPreviewFotos(urlsTemporarias);
            mostrarMensagem(`${arquivos.length} foto(s) selecionada(s).`);
        });
    }

    if (campoImagem) {
        campoImagem.addEventListener("input", () => {
            liberarPreviews();
            if (campoArquivo) campoArquivo.value = "";

            const url = imagemSegura(campoImagem.value.trim());
            mostrarPreviewFotos(url ? [url] : []);
        });
    }

    if ($("cancelar-edicao")) {
        $("cancelar-edicao").onclick = () => {
            liberarPreviews();
            limparFormulario();
            mostrarMensagem("Edição cancelada.");
        };
    }
}

async function migrarEstoqueAntigo() {
    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) return;

    const botao = $("botao-migrar");
    if (botao) botao.disabled = true;

    try {
        const estoque = carregarEstoqueLocal();
        let migrados = 0;
        let ignorados = 0;

        estoque.forEach(carro => {
            if (!carro._chaveMigracao) carro._chaveMigracao = gerarUUID();
        });

        salvarEstoqueLocal(estoque);

        for (const carro of estoque) {
            const { data: existente, error: erroBusca } = await supabaseClient
                .from("veiculos")
                .select("id")
                .eq("chave_migracao", carro._chaveMigracao)
                .maybeSingle();

            if (erroBusca) throw erroBusca;

            if (existente) {
                ignorados++;
                continue;
            }

            let imagem = imagemSegura(carro.imagem);
            if (!imagem) throw new Error(`Foto inválida: ${carro.marca} ${carro.modelo}.`);

            if (imagem.startsWith("data:image/")) {
                imagem = await enviarImagemStorage(imagem);
            }

            const { error } = await supabaseClient.from("veiculos").insert({
                marca: carro.marca,
                modelo: carro.modelo,
                ano: Number(carro.ano),
                preco: Number(carro.preco),
                imagem,
                descricao: carro.descricao || "",
                user_id: usuarioAtual.id,
                chave_migracao: carro._chaveMigracao
            });

            if (error) throw error;
            migrados++;
        }

        localStorage.setItem(CHAVE_MIGRACAO, "true");
        await carregarEstoqueOnline();
        mostrarMensagem(`Migração concluída: ${migrados} enviado(s), ${ignorados} já existente(s).`);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("A migração foi interrompida: " + erro.message, true);
    } finally {
        if (botao) botao.disabled = false;
    }
}

function criarInterfaceLogin() {
    if (!$("form-veiculo") || $("area-login-admin")) return;

    const painel = document.querySelector(".admin-container") || document.querySelector("main");
    if (!painel) return;

    const estilo = document.createElement("style");
    estilo.textContent = `
        #area-login-admin {
            max-width: 520px;
            margin: 30px auto;
            padding: 25px;
            background: #171717;
            border: 1px solid #b89646;
            border-radius: 12px;
            color: white;
        }
        #area-login-admin input {
            display: block;
            width: 100%;
            box-sizing: border-box;
            padding: 13px;
            margin: 10px 0 18px;
            border-radius: 6px;
            border: 1px solid #777;
        }
        #area-login-admin button,
        #botao-migrar,
        #botao-sair-admin {
            padding: 12px 18px;
            background: #b89646;
            color: #111;
            border: 0;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
        }
        #barra-admin-online:not([hidden]) {
            display: flex;
            gap: 12px;
            align-items: center;
            flex-wrap: wrap;
            margin: 20px 0;
        }
        #mensagem-login-admin { margin-top: 12px; }
    `;
    document.head.appendChild(estilo);

    const login = document.createElement("section");
    login.id = "area-login-admin";
    login.innerHTML = `
        <h2>Acesso administrativo</h2>
        <p>Entre com o e-mail e a senha cadastrados no Supabase.</p>
        <form id="form-login-supabase">
            <label for="login-email">E-mail</label>
            <input id="login-email" type="email" autocomplete="username" required>
            <label for="login-senha">Senha</label>
            <input id="login-senha" type="password" autocomplete="current-password" required>
            <button id="botao-login" type="submit">Entrar no painel</button>
        </form>
        <p id="mensagem-login-admin"></p>
    `;

    painel.prepend(login);

    const barra = document.createElement("div");
    barra.id = "barra-admin-online";
    barra.hidden = true;
    barra.innerHTML = `
        <button type="button" id="botao-migrar">Migrar estoque deste navegador para o Supabase</button>
        <button type="button" id="botao-sair-admin">Sair do painel</button>
    `;
    login.after(barra);

    ["form-veiculo", "admin-lista-veiculos", "total-veiculos", "titulo-formulario"]
        .map($).filter(Boolean).forEach(elemento => elemento.hidden = true);

    $("form-login-supabase").addEventListener("submit", async evento => {
        evento.preventDefault();

        const botao = $("botao-login");
        const mensagem = $("mensagem-login-admin");

        botao.disabled = true;
        botao.textContent = "Entrando...";
        mensagem.textContent = "";

        try {
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: $("login-email").value.trim(),
                password: $("login-senha").value
            });

            if (error) throw error;

            if (data.user?.id !== ADMIN_ID) {
                await supabaseClient.auth.signOut();
                throw new Error("Este usuário não tem autorização para administrar a loja.");
            }

            usuarioAtual = data.user;
            await liberarPainelAdmin();
        } catch (erro) {
            mensagem.textContent = erro.message;
        } finally {
            botao.disabled = false;
            botao.textContent = "Entrar no painel";
        }
    });

    $("botao-sair-admin").onclick = async () => {
        await supabaseClient.auth.signOut();
        usuarioAtual = null;
        location.reload();
    };

    $("botao-migrar").onclick = migrarEstoqueAntigo;
}

async function liberarPainelAdmin() {
    if ($("area-login-admin")) $("area-login-admin").hidden = true;
    if ($("barra-admin-online")) $("barra-admin-online").hidden = false;

    ["form-veiculo", "admin-lista-veiculos", "total-veiculos", "titulo-formulario"]
        .map($).filter(Boolean).forEach(elemento => elemento.hidden = false);

    configurarFormularioAdmin();
    await carregarEstoqueOnline();
}

async function verificarSessaoAdmin() {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;

    const usuario = data.session?.user;

    if (usuario?.id === ADMIN_ID) {
        usuarioAtual = usuario;
        await liberarPainelAdmin();
    } else if (usuario) {
        await supabaseClient.auth.signOut();
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    $("marca")?.addEventListener("change", buscarVeiculos);
    $("botao-buscar-veiculos")?.addEventListener("click", buscarVeiculos);
    $("ordenar-veiculos")?.addEventListener("change", buscarVeiculos);

    ["precoMinimo", "precoMaximo"].forEach(id => {
        $(id)?.addEventListener("input", () => {
            atualizarPrecos();
            buscarVeiculos();
        });
    });

    $("anoMinimo")?.addEventListener("input", () => {
        atualizarAnoMinimo();
        buscarVeiculos();
    });

    $("botao-favoritos")?.addEventListener("click", () => {
        mostrarSomenteFavoritos = !mostrarSomenteFavoritos;
        atualizarBotaoFavoritos();
        buscarVeiculos();
    });

    atualizarPrecos();
    atualizarAnoMinimo();
    atualizarBotaoFavoritos();

    try {
        await iniciarSupabase();

        if ($("form-veiculo")) {
            criarInterfaceLogin();
            await verificarSessaoAdmin();
        } else {
            await carregarEstoqueOnline();
        }
    } catch (erro) {
        console.error("Erro na inicialização:", erro);

        if ($("lista-veiculos")) {
            $("lista-veiculos").textContent =
                "Não foi possível conectar ao estoque. Atualize a página.";
        }

        mostrarMensagem("Erro de conexão com o Supabase: " + erro.message, true);
    }
});
