const CHAVE_ESTOQUE = "testeVeiculosEstoque";
const CHAVE_MIGRACAO = "testeVeiculosMigracaoConcluida";
const CHAVE_FAVORITOS = "testeVeiculosFavoritos";

const SUPABASE_URL = "https://zinhjxabrvotualdjmet.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kXCHpEewCqi5wMfvSL-qHw_B-tx-8hx";
const ADMIN_ID = "074420af-704c-4d51-a5cd-00e2dfb3b8b4";
const TELEFONE_WHATSAPP = "5551981832658";

const veiculosIniciais = [
    { marca: "Volkswagen", modelo: "Polo TSI", ano: 2025, preco: 109900, imagem: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80" },
    { marca: "Fiat", modelo: "Argo Drive", ano: 2025, preco: 82900, imagem: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80" },
    { marca: "Chevrolet", modelo: "Onix Premier", ano: 2025, preco: 99900, imagem: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80" },
    { marca: "BYD", modelo: "Dolphin Mini", ano: 2025, preco: 119800, imagem: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=900&q=80" },
    { marca: "Hyundai", modelo: "HB20 Comfort", ano: 2025, preco: 89900, imagem: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80" },
    { marca: "Toyota", modelo: "Corolla XEi", ano: 2024, preco: 149900, imagem: "https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=900&q=80" },
    { marca: "Jeep", modelo: "Renegade Longitude", ano: 2025, preco: 139900, imagem: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80" },
    { marca: "Honda", modelo: "HR-V EXL", ano: 2025, preco: 169900, imagem: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80" },
    { marca: "Renault", modelo: "Kwid Zen", ano: 2025, preco: 72900, imagem: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=900&q=80" },
    { marca: "GWM", modelo: "Haval H6", ano: 2025, preco: 199900, imagem: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80" },
    { marca: "Caoa Chery", modelo: "Tiggo 7", ano: 2025, preco: 149900, imagem: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=900&q=80" },
    { marca: "Nissan", modelo: "Kicks Advance", ano: 2025, preco: 139900, imagem: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80" },
    { marca: "Omoda Jaecoo", modelo: "Jaecoo 7", ano: 2025, preco: 189900, imagem: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80" },
    { marca: "Geely", modelo: "EX2", ano: 2025, preco: 119900, imagem: "https://images.unsplash.com/photo-1504215680853-026ed2a45def?auto=format&fit=crop&w=900&q=80" },
    { marca: "Citroën", modelo: "C3 Feel", ano: 2025, preco: 79900, imagem: "https://images.unsplash.com/photo-1503736334956-4f8f5834a0f8?auto=format&fit=crop&w=900&q=80" },
    { marca: "GAC", modelo: "GS3", ano: 2025, preco: 139900, imagem: "https://images.unsplash.com/photo-1503736334956-4f8f5834a0f8?auto=format&fit=crop&w=900&q=80" },
    { marca: "BMW", modelo: "320i Sport", ano: 2024, preco: 259900, imagem: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80" },
    { marca: "Peugeot", modelo: "208 Allure", ano: 2025, preco: 99900, imagem: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80" },
    { marca: "Caoa Changan", modelo: "UNI-T", ano: 2025, preco: 159900, imagem: "https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=900&q=80" },
    { marca: "Leapmotor", modelo: "C10", ano: 2025, preco: 189900, imagem: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80" }
];

let supabaseClient = null;
let usuarioAtual = null;
let veiculos = [];
let carregandoEstoque = false;
let mostrarSomenteFavoritos = false;
const visualizacoesRegistradasNestaPagina = new Set();

function obterFavoritos() {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || "[]");
        return Array.isArray(dados) ? dados.map(String) : [];
    } catch (erro) {
        console.warn("Não foi possível ler os favoritos:", erro);
        return [];
    }
}

function veiculoFavoritado(id) {
    return obterFavoritos().includes(String(id));
}

function alternarFavorito(id) {
    const favoritos = obterFavoritos();
    const chave = String(id);
    const atualizado = favoritos.includes(chave)
        ? favoritos.filter(item => item !== chave)
        : [...favoritos, chave];

    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(atualizado));

    const botaoFiltro = document.getElementById("botao-favoritos");
    if (botaoFiltro) {
        botaoFiltro.textContent = mostrarSomenteFavoritos
            ? `♥ Ver todos os veículos (${atualizado.length} favoritos)`
            : `♥ Meus favoritos (${atualizado.length})`;
    }

    if (document.getElementById("detalhes-carro")) {
        const botaoDetalhe = document.getElementById("botao-favorito-detalhe");
        if (botaoDetalhe) {
            const ativo = atualizado.includes(chave);
            botaoDetalhe.classList.toggle("favorito-ativo", ativo);
            botaoDetalhe.textContent = ativo
                ? "♥ Remover dos favoritos"
                : "♡ Adicionar aos favoritos";
        }
    } else {
        buscarVeiculos();
    }
}

function atualizarBotaoFavoritos() {
    const botao = document.getElementById("botao-favoritos");
    if (!botao) return;

    const total = obterFavoritos().length;
    botao.textContent = mostrarSomenteFavoritos
        ? "♥ Ver todos os veículos"
        : `♥ Meus favoritos (${total})`;

    botao.classList.toggle("favoritos-filtro-ativo", mostrarSomenteFavoritos);
}

function compartilharVeiculo(carro) {
    if (!carro) return;

    const url = new URL("detalhes.html", window.location.href);
    url.searchParams.set("id", String(carro.id));

    const dados = {
        title: `${carro.marca} ${carro.modelo} | TESTE VEÍCULOS`,
        text: `Confira este ${carro.marca} ${carro.modelo}, ano ${carro.ano}, por ${formatarPreco(carro.preco)}.`,
        url: url.href
    };

    if (navigator.share) {
        navigator.share(dados).catch(erro => {
            if (erro.name !== "AbortError") {
                console.warn("Compartilhamento não concluído:", erro);
            }
        });
        return;
    }

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url.href)
            .then(() => alert("Link do anúncio copiado!"))
            .catch(() => copiarLinkAlternativo(url.href));
    } else {
        copiarLinkAlternativo(url.href);
    }
}

function copiarLinkAlternativo(url) {
    const campo = document.createElement("textarea");
    campo.value = url;
    campo.style.position = "fixed";
    campo.style.opacity = "0";

    document.body.appendChild(campo);
    campo.select();

    try {
        document.execCommand("copy");
        alert("Link do anúncio copiado!");
    } catch (erro) {
        prompt("Copie o link do anúncio:", url);
    }

    campo.remove();
}

function carregarEstoqueLocal() {
    try {
        const salvo = localStorage.getItem(CHAVE_ESTOQUE);

        if (salvo === null) {
            localStorage.setItem(CHAVE_ESTOQUE, JSON.stringify(veiculosIniciais));
            return [...veiculosIniciais];
        }

        const dados = JSON.parse(salvo);
        return Array.isArray(dados) ? dados : [...veiculosIniciais];
    } catch (erro) {
        console.error("Erro ao carregar estoque local:", erro);
        return [...veiculosIniciais];
    }
}

function salvarEstoqueLocal(lista) {
    localStorage.setItem(CHAVE_ESTOQUE, JSON.stringify(lista));
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 2
    });
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caractere]);
}

function imagemSegura(url) {
    if (typeof url !== "string") return "";

    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url)) {
        return url;
    }

    try {
        const endereco = new URL(url);

        return endereco.protocol === "https:" || endereco.protocol === "http:"
            ? endereco.href
            : "";
    } catch {
        return "";
    }
}

function gerarUUID() {
    if (crypto.randomUUID) return crypto.randomUUID();

    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, caractere => {
        const aleatorio = Math.random() * 16 | 0;
        const valor = caractere === "x" ? aleatorio : (aleatorio & 3 | 8);
        return valor.toString(16);
    });
}

function comprimirImagem(arquivo) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader();

        leitor.onload = function () {
            const imagem = new Image();

            imagem.onload = function () {
                const escala = Math.min(1, 1600 / imagem.width, 1200 / imagem.height);
                const largura = Math.round(imagem.width * escala);
                const altura = Math.round(imagem.height * escala);

                const canvas = document.createElement("canvas");
                canvas.width = largura;
                canvas.height = altura;

                const contexto = canvas.getContext("2d");

                if (!contexto) {
                    reject(new Error("Não foi possível processar a foto."));
                    return;
                }

                contexto.drawImage(imagem, 0, 0, largura, altura);
                resolve(canvas.toDataURL("image/jpeg", 0.80));
            };

            imagem.onerror = () => reject(new Error("Não foi possível abrir essa imagem."));
            imagem.src = leitor.result;
        };

        leitor.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
        leitor.readAsDataURL(arquivo);
    });
}

function carregarBibliotecaSupabase() {
    return new Promise((resolve, reject) => {
        if (window.supabase) {
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        script.onload = resolve;
        script.onerror = () => reject(new Error("Não foi possível carregar a biblioteca do Supabase."));
        document.head.appendChild(script);
    });
}

async function iniciarSupabase() {
    await carregarBibliotecaSupabase();

    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );
}

function normalizarTexto(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLocaleLowerCase("pt-BR");
}

function atualizarContagemMarcas() {
    const seletor = document.getElementById("marca");
    if (!seletor) return;

    Array.from(seletor.options).forEach(opcao => {
        if (!opcao.value) return;

        const total = veiculos.filter(carro =>
            normalizarTexto(carro.marca) === normalizarTexto(opcao.value)
        ).length;

        opcao.textContent = `${opcao.value} (${total})`;
    });
}

async function registrarVisualizacao(carro) {
    if (!carro || !carro.id || visualizacoesRegistradasNestaPagina.has(String(carro.id))) {
        return;
    }

    visualizacoesRegistradasNestaPagina.add(String(carro.id));

    const contador = document.getElementById("contador-visualizacoes");

    if (contador) {
        contador.textContent = `Visualizações: ${Number(carro.visualizacoes || 0).toLocaleString("pt-BR")}`;
    }

    try {
        const { data, error } = await supabaseClient.rpc("incrementar_visualizacao", {
            p_veiculo_id: carro.id
        });

        if (error) throw error;

        const total = Number(data);

        if (!Number.isFinite(total)) {
            throw new Error("O Supabase não retornou o total de visualizações.");
        }

        carro.visualizacoes = total;

        if (contador) {
            contador.textContent = `Visualizações: ${total.toLocaleString("pt-BR")}`;
        }
    } catch (erro) {
        console.warn("Não foi possível registrar esta visualização:", erro);
        visualizacoesRegistradasNestaPagina.delete(String(carro.id));
    }
}

async function carregarEstoqueOnline() {
    if (carregandoEstoque) return;

    carregandoEstoque = true;

    try {
        const { data, error } = await supabaseClient
            .from("veiculos")
            .select("*")
            .order("id", { ascending: true });

        if (error) throw error;

        veiculos = data || [];

        atualizarContagemMarcas();
        atualizarBotaoFavoritos();
        buscarVeiculos();
        carregarDetalhes();
        mostrarEstoqueAdmin();
    } catch (erro) {
        console.error("Erro ao carregar estoque online:", erro);

        const container = document.getElementById("lista-veiculos");

        if (container) {
            container.innerHTML = "<p>Não foi possível carregar os veículos. Atualize a página.</p>";
        }

        mostrarMensagem("Erro ao carregar o estoque: " + erro.message, true);
    } finally {
        carregandoEstoque = false;
    }
}

async function enviarImagemStorage(imagem) {
    if (!imagem.startsWith("data:image/")) return imagem;

    const resposta = await fetch(imagem);
    const arquivo = await resposta.blob();

    const nomeArquivo = `${gerarUUID()}.jpg`;
    const caminho = `${usuarioAtual.id}/${nomeArquivo}`;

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

async function migrarEstoqueAntigo() {
    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        mostrarMensagem("Somente o administrador pode realizar a migração.", true);
        return;
    }

    const botao = document.getElementById("botao-migrar");

    if (botao) {
        botao.disabled = true;
        botao.textContent = "Migrando...";
    }

    try {
        let estoqueLocal = carregarEstoqueLocal();
        let alterado = false;

        estoqueLocal = estoqueLocal.map(carro => {
            if (!carro._chaveMigracao) {
                carro._chaveMigracao = gerarUUID();
                alterado = true;
            }

            return carro;
        });

        if (alterado) salvarEstoqueLocal(estoqueLocal);

        let migrados = 0;
        let ignorados = 0;

        for (let i = 0; i < estoqueLocal.length; i++) {
            const carro = estoqueLocal[i];

            mostrarMensagem(`Verificando veículo ${i + 1} de ${estoqueLocal.length}...`);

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

            if (!imagem) {
                throw new Error(`A foto do veículo ${carro.marca} ${carro.modelo} é inválida.`);
            }

            if (imagem.startsWith("data:image/")) {
                imagem = await enviarImagemStorage(imagem);
            }

            const novoRegistro = {
                marca: carro.marca,
                modelo: carro.modelo,
                ano: Number(carro.ano),
                preco: Number(carro.preco),
                imagem,
                descricao: carro.descricao || "",
                user_id: usuarioAtual.id,
                chave_migracao: carro._chaveMigracao
            };

            const { error: erroInsercao } = await supabaseClient
                .from("veiculos")
                .insert(novoRegistro);

            if (erroInsercao) throw erroInsercao;

            migrados++;
        }

        localStorage.setItem(CHAVE_MIGRACAO, "true");
        await carregarEstoqueOnline();

        mostrarMensagem(
            `Migração concluída! ${migrados} veículo(s) enviado(s) e ${ignorados} já existentes ignorados.`
        );
    } catch (erro) {
        console.error("Erro na migração:", erro);
        mostrarMensagem("A migração foi interrompida: " + erro.message, true);
    } finally {
        if (botao) {
            botao.disabled = false;
            botao.textContent = "Migrar estoque deste navegador para o Supabase";
        }
    }
}

function mostrarVeiculos(lista) {
    const container = document.getElementById("lista-veiculos");
    const mensagem = document.getElementById("nenhum-veiculo");

    if (!container) return;

    container.innerHTML = "";

    if (mensagem) mensagem.hidden = lista.length > 0;

    lista.forEach(carro => {
        const card = document.createElement("article");
        card.className = "card-veiculo";

        const favorito = veiculoFavoritado(carro.id);

        const imagem = document.createElement("img");
        imagem.src = imagemSegura(carro.imagem);
        imagem.alt = `${carro.marca} ${carro.modelo}`;
        imagem.loading = "lazy";
        imagem.decoding = "async";
        imagem.fetchPriority = "low";

        imagem.onerror = function () {
            this.onerror = null;
            this.src = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80";
        };

        const selo = carro.oportunidade
            ? '<span class="selo-oportunidade">★ OPORTUNIDADE</span>'
            : "";

        const botaoFavorito = document.createElement("button");
        botaoFavorito.type = "button";
        botaoFavorito.className = `botao-favorito-card${favorito ? " favorito-ativo" : ""}`;
        botaoFavorito.setAttribute("aria-label", favorito ? "Remover dos favoritos" : "Adicionar aos favoritos");
        botaoFavorito.setAttribute("aria-pressed", favorito ? "true" : "false");
        botaoFavorito.textContent = favorito ? "♥" : "♡";
        botaoFavorito.addEventListener("click", () => alternarFavorito(carro.id));

        const conteudo = document.createElement("div");
        conteudo.className = "card-conteudo";

        conteudo.innerHTML = `
            ${selo}
            <h3>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h3>
            <p>Ano: ${Number(carro.ano)}</p>
            <p class="preco">${formatarPreco(carro.preco)}</p>
        `;

        const botao = document.createElement("button");
        botao.className = "botao";
        botao.textContent = "Ver detalhes";
        botao.addEventListener("click", () => abrirDetalhes(carro.id));

        conteudo.appendChild(botao);
        card.append(imagem, botaoFavorito, conteudo);
        container.appendChild(card);
    });

    atualizarBotaoFavoritos();
}

function abrirDetalhes(id) {
    const url = new URL("detalhes.html", window.location.href);
    url.searchParams.set("id", String(id));
    window.location.href = url.href;
}

function criarLinhaEspecificacao(rotulo, valor) {
    if (valor === null || valor === undefined || String(valor).trim() === "") {
        return "";
    }

    return `
        <div class="especificacao-item">
            <span>${escaparHTML(rotulo)}</span>
            <strong>${escaparHTML(valor)}</strong>
        </div>
    `;
}

function montarEspecificacoes(carro) {
    const quilometragem = Number(carro.quilometragem);

    const kmFormatado = Number.isFinite(quilometragem)
        ? `${quilometragem.toLocaleString("pt-BR")} km`
        : "";

    const opcionais = Array.isArray(carro.opcionais) ? carro.opcionais : [];

    const listaOpcionais = opcionais.length
        ? `
            <div class="detalhe-opcionais">
                <h3>Opcionais</h3>
                <ul>
                    ${opcionais.map(item => `<li>${escaparHTML(item)}</li>`).join("")}
                </ul>
            </div>
        `
        : "";

    const adicionais = carro.adicionais
        ? `
            <div class="detalhe-adicionais">
                <h3>Descrição do veículo</h3>
                <p>${escaparHTML(carro.adicionais).replace(/\n/g, "<br>")}</p>
            </div>
        `
        : "";

    return `
        <section class="detalhe-especificacoes">
            <h2>Ficha técnica do veículo</h2>

            <div class="especificacoes-grid">
                ${criarLinhaEspecificacao("Ano de fabricação", carro.ano)}
                ${criarLinhaEspecificacao("Ano/modelo", carro.ano_modelo)}
                ${criarLinhaEspecificacao("Quilometragem", kmFormatado)}
                ${criarLinhaEspecificacao("Placa", carro.placa)}
                ${criarLinhaEspecificacao("Portas", carro.portas)}
                ${criarLinhaEspecificacao("Combustível", carro.combustivel)}
                ${criarLinhaEspecificacao("Cor", carro.cor)}
                ${criarLinhaEspecificacao("Câmbio", carro.cambio)}
                ${criarLinhaEspecificacao(
                    "Aceita troca",
                    carro.aceita_troca === true
                        ? "Sim"
                        : carro.aceita_troca === false
                            ? "Não"
                            : ""
                )}
            </div>

            ${listaOpcionais}
            ${adicionais}
        </section>
    `;
}
function carregarDetalhes() {
    const container = document.getElementById("detalhes-carro");
    if (!container) return;

    const parametros = new URLSearchParams(window.location.search);
    const idUrl = parametros.get("id");
    const id = idUrl !== null
        ? idUrl
        : localStorage.getItem("veiculoSelecionado");

    const carro = veiculos.find(item => String(item.id) === String(id));

    if (!carro) {
        container.innerHTML = "<p>Veículo não encontrado. Volte ao estoque e escolha outro.</p>";
        return;
    }

    localStorage.setItem("veiculoSelecionado", String(carro.id));

    const urlAnuncio = new URL("detalhes.html", window.location.href);
    urlAnuncio.searchParams.set("id", String(carro.id));

    const mensagem = `Olá! Tenho interesse no veículo ${carro.marca} ${carro.modelo}, ano ${carro.ano}, anunciado por ${formatarPreco(carro.preco)}. Gostaria de fazer uma oferta!\n\nVeja o anúncio: ${urlAnuncio.href}`;

    const linkWhatsApp = `https://wa.me/${TELEFONE_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
    const fotosCarro = (Array.isArray(carro.fotos) && carro.fotos.length ? carro.fotos : [carro.imagem]).map(imagemSegura).filter(Boolean).slice(0, 10);
    const foto = fotosCarro[0] || imagemSegura(carro.imagem);

    container.innerHTML = `
        <div class="detalhe-card">
            <div class="detalhe-foto-container">
                <img
                    id="foto-detalhe-veiculo"
                    class="foto-detalhe-ampliavel"
                    src="${escaparHTML(foto)}"
                    alt="${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}"
                    title="Clique para visualizar a foto ampliada"
                    loading="eager"
                    decoding="async"
                >
                ${fotosCarro.length > 1 ? `<div class="controles-galeria"><button type="button" id="foto-anterior" aria-label="Foto anterior">‹</button><span id="contador-fotos">1 / ${fotosCarro.length}</span><button type="button" id="foto-proxima" aria-label="Próxima foto">›</button></div><div class="galeria-miniaturas">${fotosCarro.map((url, i) => `<button type="button" class="miniatura-foto${i === 0 ? " ativa" : ""}" data-indice-foto="${i}" aria-label="Mostrar foto ${i + 1}"><img src="${escaparHTML(url)}" alt="Foto ${i + 1} do veículo" loading="lazy"></button>`).join("")}</div>` : ""}
                <span class="dica-ampliar-foto">Clique na foto para ampliar</span>
            </div>

            <div class="informacoes-carro">
                <h1>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h1>
                <p><strong>Marca:</strong> ${escaparHTML(carro.marca)}</p>
                <p><strong>Modelo:</strong> ${escaparHTML(carro.modelo)}</p>
                <p><strong>Ano:</strong> ${Number(carro.ano)}</p>
                <p class="preco">${formatarPreco(carro.preco)}</p>
                <p id="contador-visualizacoes" class="contador-visualizacoes">Visualizações: ${Number(carro.visualizacoes || 0).toLocaleString("pt-BR")}</p>
                ${carro.oportunidade ? '<span class="selo-oportunidade selo-detalhe">★ OPORTUNIDADE</span>' : ""}

                <div class="acoes-anuncio">
                    <button
                        type="button"
                        id="botao-favorito-detalhe"
                        class="botao-favorito-detalhe${veiculoFavoritado(carro.id) ? " favorito-ativo" : ""}"
                    >
                        ${veiculoFavoritado(carro.id) ? "♥ Remover dos favoritos" : "♡ Adicionar aos favoritos"}
                    </button>

                    <button type="button" id="botao-compartilhar" class="botao-compartilhar">
                        ↗ Compartilhar anúncio
                    </button>
                </div>

                <a href="${linkWhatsApp}" target="_blank" rel="noopener noreferrer" class="botao-whatsapp">
                    Fazer oferta pelo WhatsApp
                </a>
            </div>
        </div>

        ${montarEspecificacoes(carro)}

        <div id="visualizador-foto" class="visualizador-foto" aria-hidden="true">
            <button type="button" class="visualizador-fechar" id="fechar-visualizador" aria-label="Fechar imagem">×</button>
            ${fotosCarro.length > 1 ? `<button type="button" class="visualizador-nav visualizador-anterior" id="modal-foto-anterior" aria-label="Foto anterior">‹</button><span class="visualizador-contador" id="modal-contador-fotos">1 / ${fotosCarro.length}</span><button type="button" class="visualizador-nav visualizador-proxima" id="modal-foto-proxima" aria-label="Próxima foto">›</button>` : ""}

            <div class="visualizador-area">
                <img id="imagem-ampliada" src="${escaparHTML(foto)}" alt="Foto ampliada do veículo">
            </div>

            <p class="visualizador-instrucao">
                Clique na região que deseja aproximar. Dê duplo clique para restaurar o tamanho original.
            </p>
        </div>
    `;

    registrarVisualizacao(carro);

    const botaoFavoritoDetalhe = document.getElementById("botao-favorito-detalhe");
    const botaoCompartilhar = document.getElementById("botao-compartilhar");

    if (botaoFavoritoDetalhe) {
        botaoFavoritoDetalhe.addEventListener("click", () => alternarFavorito(carro.id));
    }

    if (botaoCompartilhar) {
        botaoCompartilhar.addEventListener("click", () => compartilharVeiculo(carro));
    }

    const fotoDetalhe = document.getElementById("foto-detalhe-veiculo");
    const visualizador = document.getElementById("visualizador-foto");
    const imagemAmpliada = document.getElementById("imagem-ampliada");
    const botaoFechar = document.getElementById("fechar-visualizador");

    let nivelZoom = 1;
    let temporizadorClique = null;
    let indiceFotoAtual = 0;

    function trocarFoto(indice) {
        indiceFotoAtual = (indice + fotosCarro.length) % fotosCarro.length;
        const urlFoto = fotosCarro[indiceFotoAtual];
        fotoDetalhe.src = urlFoto;
        imagemAmpliada.src = urlFoto;
        nivelZoom = 1;
        imagemAmpliada.style.transformOrigin = "center center";
        atualizarZoom();
        document.querySelectorAll(".miniatura-foto").forEach((miniatura, i) => miniatura.classList.toggle("ativa", i === indiceFotoAtual));
        ["contador-fotos", "modal-contador-fotos"].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = `${indiceFotoAtual + 1} / ${fotosCarro.length}`; });
    }

    function atualizarZoom() {
        imagemAmpliada.style.transform = `scale(${nivelZoom})`;
        imagemAmpliada.style.cursor = nivelZoom > 1 ? "zoom-out" : "zoom-in";
        imagemAmpliada.classList.toggle("zoom-ativo", nivelZoom > 1);
    }

    function abrirVisualizador() {
        nivelZoom = 1;
        imagemAmpliada.style.transformOrigin = "center center";
        atualizarZoom();

        visualizador.classList.add("ativo");
        visualizador.setAttribute("aria-hidden", "false");
        document.body.classList.add("visualizador-aberto");

        botaoFechar.focus();
    }

    function fecharVisualizador() {
        clearTimeout(temporizadorClique);
        temporizadorClique = null;

        visualizador.classList.remove("ativo");
        visualizador.setAttribute("aria-hidden", "true");
        document.body.classList.remove("visualizador-aberto");

        nivelZoom = 1;
        atualizarZoom();

        fotoDetalhe.focus();
    }

    function aproximarRegiao(evento) {
        const retangulo = imagemAmpliada.getBoundingClientRect();

        const x = Math.max(0, Math.min(100,
            ((evento.clientX - retangulo.left) / retangulo.width) * 100
        ));

        const y = Math.max(0, Math.min(100,
            ((evento.clientY - retangulo.top) / retangulo.height) * 100
        ));

        imagemAmpliada.style.transformOrigin = `${x}% ${y}%`;
        nivelZoom = 2.2;

        atualizarZoom();
    }

    document.querySelectorAll(".miniatura-foto").forEach(miniatura => miniatura.addEventListener("click", () => trocarFoto(Number(miniatura.dataset.indiceFoto))));
    const anterior = document.getElementById("foto-anterior");
    const proxima = document.getElementById("foto-proxima");
    const modalAnterior = document.getElementById("modal-foto-anterior");
    const modalProxima = document.getElementById("modal-foto-proxima");
    if (anterior) anterior.addEventListener("click", () => trocarFoto(indiceFotoAtual - 1));
    if (proxima) proxima.addEventListener("click", () => trocarFoto(indiceFotoAtual + 1));
    if (modalAnterior) modalAnterior.addEventListener("click", () => trocarFoto(indiceFotoAtual - 1));
    if (modalProxima) modalProxima.addEventListener("click", () => trocarFoto(indiceFotoAtual + 1));
    fotoDetalhe.addEventListener("click", abrirVisualizador);
    fotoDetalhe.setAttribute("tabindex", "0");
    fotoDetalhe.setAttribute("role", "button");

    fotoDetalhe.addEventListener("keydown", evento => {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            abrirVisualizador();
        }
    });

    imagemAmpliada.addEventListener("click", evento => {
        clearTimeout(temporizadorClique);

        temporizadorClique = setTimeout(() => {
            aproximarRegiao(evento);
            temporizadorClique = null;
        }, 220);
    });

    imagemAmpliada.addEventListener("dblclick", evento => {
        evento.preventDefault();

        clearTimeout(temporizadorClique);
        temporizadorClique = null;

        nivelZoom = 1;
        imagemAmpliada.style.transformOrigin = "center center";

        atualizarZoom();
    });

    botaoFechar.addEventListener("click", fecharVisualizador);

    visualizador.addEventListener("click", evento => {
        if (
            evento.target === visualizador ||
            evento.target.classList.contains("visualizador-area")
        ) {
            fecharVisualizador();
        }
    });

    document.addEventListener("keydown", evento => {
        if (visualizador.classList.contains("ativo")) {
            if (evento.key === "Escape") fecharVisualizador();
            if (evento.key === "ArrowLeft") trocarFoto(indiceFotoAtual - 1);
            if (evento.key === "ArrowRight") trocarFoto(indiceFotoAtual + 1);
        }
    });
}

function buscarVeiculos() {
    atualizarContagemMarcas();

    const marca = document.getElementById("marca");
    const minimo = document.getElementById("precoMinimo");
    const maximo = document.getElementById("precoMaximo");
    const ano = document.getElementById("anoMinimo");
    const ordenacao = document.getElementById("ordenar-veiculos");

    let resultado = [...veiculos];

    if (marca && minimo && maximo && ano) {
        resultado = resultado.filter(carro => (
            (!marca.value || carro.marca === marca.value) &&
            Number(carro.preco) >= Number(minimo.value) &&
            Number(carro.preco) <= Number(maximo.value) &&
            (!ano.value || Number(carro.ano) >= Number(ano.value))
        ));
    }

    if (mostrarSomenteFavoritos) {
        const favoritos = obterFavoritos();
        resultado = resultado.filter(carro => favoritos.includes(String(carro.id)));
    }

    const criterio = ordenacao ? ordenacao.value : "recentes";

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
                    `${b.marca} ${b.modelo}`,
                    "pt-BR"
                );

            case "recentes":
            default: {
                const dataA = a.created_at ? new Date(a.created_at).getTime() : 0;
                const dataB = b.created_at ? new Date(b.created_at).getTime() : 0;

                if (dataA !== dataB) return dataB - dataA;

                return String(b.id).localeCompare(
                    String(a.id),
                    "pt-BR",
                    { numeric: true }
                );
            }
        }
    });

    mostrarVeiculos(resultado);
}

function atualizarPrecos() {
    const minimo = document.getElementById("precoMinimo");
    const maximo = document.getElementById("precoMaximo");
    const textoMinimo = document.getElementById("valorMinimo");
    const textoMaximo = document.getElementById("valorMaximo");

    if (!minimo || !maximo || !textoMinimo || !textoMaximo) return;

    if (Number(minimo.value) > Number(maximo.value)) {
        if (document.activeElement === minimo) {
            maximo.value = minimo.value;
        } else {
            minimo.value = maximo.value;
        }
    }

    textoMinimo.textContent = formatarPreco(minimo.value);
    textoMaximo.textContent = formatarPreco(maximo.value);
}

function mostrarMensagem(texto, erro = false) {
    const mensagem = document.getElementById("mensagem-admin");
    if (!mensagem) return;

    mensagem.textContent = texto;
    mensagem.className = erro
        ? "mensagem-admin erro"
        : "mensagem-admin sucesso";
}

function mostrarPreviewFotos(fotos) {
    const container = document.getElementById("preview-fotos");
    if (!container) return;
    container.innerHTML = fotos.length
        ? fotos.slice(0, 10).map((url, i) => `<div class="mini-preview"><img src="${escaparHTML(url)}" alt="Prévia ${i + 1}"><span>Foto ${i + 1}</span></div>`).join("")
        : "<p>Nenhuma foto selecionada.</p>";
}
function limparFormulario() {
    const formulario = document.getElementById("form-veiculo");
    if (!formulario) return;

    formulario.reset();

    document.getElementById("indice-edicao").value = "";
    document.getElementById("titulo-formulario").textContent = "Cadastrar veículo";
    document.getElementById("botao-salvar").textContent = "Cadastrar veículo";
    document.getElementById("cancelar-edicao").hidden = true;

    const campoOportunidade = document.getElementById("admin-oportunidade");
    if (campoOportunidade) campoOportunidade.checked = false;

    mostrarPreviewFotos([]);
}

function preencherFormulario(carro) {
    document.getElementById("admin-marca").value = carro.marca || "";
    document.getElementById("admin-modelo").value = carro.modelo || "";
    document.getElementById("admin-ano").value = carro.ano || "";
    document.getElementById("admin-ano-modelo").value = carro.ano_modelo || "";
    document.getElementById("admin-preco").value = carro.preco || "";
    document.getElementById("admin-quilometragem").value = carro.quilometragem ?? "";
    document.getElementById("admin-placa").value = carro.placa || "";
    document.getElementById("admin-portas").value = carro.portas || "";
    document.getElementById("admin-combustivel").value = carro.combustivel || "";
    document.getElementById("admin-cor").value = carro.cor || "";
    document.getElementById("admin-cambio").value = carro.cambio || "";
    document.getElementById("admin-aceita-troca").value =
        carro.aceita_troca === true ? "true" : "false";
    document.getElementById("admin-adicionais").value = carro.adicionais || "";

    const campoOportunidade = document.getElementById("admin-oportunidade");
    if (campoOportunidade) {
        campoOportunidade.checked = carro.oportunidade === true;
    }

    const opcionais = Array.isArray(carro.opcionais) ? carro.opcionais : [];

    document.querySelectorAll(".admin-opcional").forEach(checkbox => {
        checkbox.checked = opcionais.includes(checkbox.value);
    });
}

function editarVeiculo(indice) {
    const carro = veiculos[indice];
    if (!carro) return;

    document.getElementById("indice-edicao").value = indice;

    preencherFormulario(carro);

    const campoImagem = document.getElementById("admin-imagem");
    const campoArquivo = document.getElementById("admin-arquivos-imagem");

    campoArquivo.value = "";
    campoImagem.value = carro.imagem && carro.imagem.startsWith("data:image/")
        ? ""
        : carro.imagem || "";

    mostrarPreviewFotos((Array.isArray(carro.fotos) && carro.fotos.length ? carro.fotos : [carro.imagem]).map(imagemSegura).filter(Boolean));

    document.getElementById("titulo-formulario").textContent = "Editar veículo";
    document.getElementById("botao-salvar").textContent = "Salvar alterações";
    document.getElementById("cancelar-edicao").hidden = false;

    mostrarMensagem("Altere os campos e clique em Salvar alterações.");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function mostrarEstoqueAdmin() {
    const container = document.getElementById("admin-lista-veiculos");
    const contador = document.getElementById("total-veiculos");

    if (!container) return;

    container.innerHTML = "";

    if (contador) contador.textContent = `${veiculos.length} veículo(s)`;

    if (!veiculos.length) {
        container.innerHTML = "<p>Nenhum veículo cadastrado.</p>";
        return;
    }

    veiculos.forEach((carro, indice) => {
        const item = document.createElement("div");
        item.className = "admin-veiculo";

        item.innerHTML = `
            <img
                src="${escaparHTML(imagemSegura(carro.imagem))}"
                alt="${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}"
                loading="lazy"
                decoding="async"
            >

            <div class="admin-veiculo-info">
                <h3>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h3>
                <p>Ano: ${Number(carro.ano)}</p>
                <p class="preco">${formatarPreco(carro.preco)}</p>
                <p>Visualizações: ${Number(carro.visualizacoes || 0).toLocaleString("pt-BR")}</p>
                <p>${carro.oportunidade ? "★ Marcado como oportunidade" : "Sem selo de oportunidade"}</p>
            </div>

            <div class="admin-veiculo-acoes">
                <button class="botao botao-editar" data-editar="${indice}">Editar</button>
                <button class="botao botao-excluir" data-excluir="${indice}">Excluir</button>
            </div>
        `;

        container.appendChild(item);
    });

    container.querySelectorAll("[data-editar]").forEach(botao => {
        botao.addEventListener("click", () => {
            editarVeiculo(Number(botao.dataset.editar));
        });
    });

    container.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.addEventListener("click", () => {
            excluirVeiculo(Number(botao.dataset.excluir));
        });
    });
}

// EXCLUSÃO DO ANÚNCIO: A FOTO NÃO BLOQUEIA MAIS A EXCLUSÃO
async function excluirVeiculo(indice) {
    const carro = veiculos[indice];
    if (!carro) return;

    if (!confirm(`Tem certeza que deseja excluir ${carro.marca} ${carro.modelo}?`)) {
        return;
    }

    document.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.disabled = true;
    });

    try {
        mostrarMensagem("Excluindo anúncio do estoque...");

        let caminhoImagem = null;
        let avisoFoto = "";

        if (typeof carro.imagem === "string") {
            try {
                const endereco = new URL(carro.imagem);
                const urlSupabase = new URL(SUPABASE_URL);
                const marcador = "/storage/v1/object/public/veiculos/";

                if (
                    endereco.hostname === urlSupabase.hostname &&
                    endereco.pathname.includes(marcador)
                ) {
                    caminhoImagem = decodeURIComponent(
                        endereco.pathname.split(marcador)[1]
                    );
                }
            } catch (erro) {
                console.warn("Não foi possível identificar o caminho da foto:", erro);
            }
        }

        if (caminhoImagem) {
            const pastaEsperada = `${ADMIN_ID}/`;

            if (caminhoImagem.startsWith(pastaEsperada)) {
                try {
                    const { error } = await supabaseClient.storage
                        .from("veiculos")
                        .remove([caminhoImagem]);

                    if (error) {
                        console.warn("Não foi possível remover a foto do Storage:", error);
                        avisoFoto = " O anúncio foi excluído, mas não foi possível confirmar a remoção da foto no Storage.";
                    }
                } catch (erroFoto) {
                    console.warn("Falha ao tentar remover a foto:", erroFoto);
                    avisoFoto = " O anúncio foi excluído, mas ocorreu um problema ao remover a foto.";
                }
            } else {
                avisoFoto = " O anúncio foi excluído; a foto não foi removida porque está em outra pasta.";
            }
        }

        const { error: erroBanco } = await supabaseClient
            .from("veiculos")
            .delete()
            .eq("id", carro.id);

        if (erroBanco) {
            throw new Error("O Supabase recusou a exclusão do anúncio: " + erroBanco.message);
        }

        const { data: cadastroRestante, error: erroVerificacao } =
            await supabaseClient
                .from("veiculos")
                .select("id")
                .eq("id", carro.id)
                .maybeSingle();

        if (erroVerificacao) {
            throw new Error("Não foi possível confirmar a exclusão: " + erroVerificacao.message);
        }

        if (cadastroRestante) {
            throw new Error("O anúncio continua no banco de dados. Verifique a política de exclusão.");
        }

        veiculos = veiculos.filter(item => String(item.id) !== String(carro.id));

        atualizarContagemMarcas();
        mostrarVeiculos(veiculos);
        carregarDetalhes();
        mostrarEstoqueAdmin();
        limparFormulario();

        mostrarMensagem(
            `Anúncio ${carro.marca} ${carro.modelo} excluído com sucesso!${avisoFoto}`
        );
    } catch (erro) {
        console.error("Erro ao excluir veículo:", erro);
        mostrarMensagem("Não foi possível excluir o anúncio: " + erro.message, true);
        await carregarEstoqueOnline();
    } finally {
        document.querySelectorAll("[data-excluir]").forEach(botao => {
            botao.disabled = false;
        });
    }
}

async function salvarFormulario(evento) {
    evento.preventDefault();

    const botaoSalvar = document.getElementById("botao-salvar");

    const marca = document.getElementById("admin-marca").value.trim();
    const modelo = document.getElementById("admin-modelo").value.trim();
    const ano = Number(document.getElementById("admin-ano").value);
    const anoModeloCampo = document.getElementById("admin-ano-modelo").value;
    const anoModelo = anoModeloCampo ? Number(anoModeloCampo) : null;
    const preco = Number(document.getElementById("admin-preco").value);

    const kmCampo = document.getElementById("admin-quilometragem").value;
    const quilometragem = kmCampo === "" ? null : Number(kmCampo);

    const placa = document.getElementById("admin-placa").value.trim();
    const portasCampo = document.getElementById("admin-portas").value;
    const portas = portasCampo === "" ? null : Number(portasCampo);

    const combustivel = document.getElementById("admin-combustivel").value;
    const cor = document.getElementById("admin-cor").value.trim();
    const cambio = document.getElementById("admin-cambio").value;
    const aceitaTroca = document.getElementById("admin-aceita-troca").value === "true";
    const adicionais = document.getElementById("admin-adicionais").value.trim();
    const oportunidade = Boolean(document.getElementById("admin-oportunidade")?.checked);

    const opcionais = Array.from(
        document.querySelectorAll(".admin-opcional:checked")
    ).map(checkbox => checkbox.value);

    const imagemOriginal = document.getElementById("admin-imagem").value.trim();
    const arquivos = Array.from(document.getElementById("admin-arquivos-imagem").files || []);
    const indice = document.getElementById("indice-edicao").value;

    if (
        !marca ||
        !modelo ||
        !Number.isInteger(ano) ||
        ano < 1900 ||
        ano > 2100 ||
        !Number.isFinite(preco) ||
        preco <= 0
    ) {
        mostrarMensagem("Confira a marca, modelo, ano e preço.", true);
        return;
    }

    if (anoModelo !== null && (
        !Number.isInteger(anoModelo) ||
        anoModelo < 1900 ||
        anoModelo > 2100
    )) {
        mostrarMensagem("Informe um ano/modelo válido.", true);
        return;
    }

    if (quilometragem !== null && (
        !Number.isFinite(quilometragem) ||
        quilometragem < 0
    )) {
        mostrarMensagem("Informe uma quilometragem válida.", true);
        return;
    }

    if (portas !== null && (
        !Number.isInteger(portas) ||
        portas < 2 ||
        portas > 6
    )) {
        mostrarMensagem("Informe um número de portas válido.", true);
        return;
    }

    if (arquivo && (
        !arquivo.type.startsWith("image/") ||
        arquivo.size > 10 * 1024 * 1024
    )) {
        mostrarMensagem("Selecione uma imagem válida de até 10 MB.", true);
        return;
    }

    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        mostrarMensagem("Sua sessão administrativa não está ativa. Entre novamente no painel.", true);
        return;
    }

    botaoSalvar.disabled = true;
    botaoSalvar.textContent = "Salvando...";

    try {
        const carroAnterior = indice !== "" ? veiculos[Number(indice)] : null;
        let fotos = Array.isArray(carroAnterior?.fotos) && carroAnterior.fotos.length
            ? [...carroAnterior.fotos]
            : carroAnterior?.imagem ? [carroAnterior.imagem] : [];

        for (const arquivo of arquivos) {
            let foto = await comprimirImagem(arquivo);
            foto = await enviarImagemStorage(foto);
            fotos.push(foto);
        }

        const imagemOriginal = document.getElementById("admin-imagem").value.trim();
        if (imagemOriginal && arquivos.length === 0) {
            const url = imagemSegura(imagemOriginal);
            if (!url) throw new Error("Informe uma URL de imagem HTTP ou HTTPS válida.");
            if (fotos.length === 0) fotos.push(url);
            else fotos[0] = url;
        }

        fotos = [...new Set(fotos.filter(Boolean))].slice(0, 10);
        if (!fotos.length) throw new Error("Selecione pelo menos uma foto ou informe uma URL de imagem.");
        const imagem = fotos[0];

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
            imagem,
            oportunidade,
            user_id: usuarioAtual.id
        };

        let resultado;

        if (indice === "") {
            resultado = await supabaseClient
                .from("veiculos")
                .insert(dados);
        } else {
            const carro = veiculos[Number(indice)];

            if (!carro) throw new Error("Veículo não encontrado.");

            resultado = await supabaseClient
                .from("veiculos")
                .update(dados)
                .eq("id", carro.id);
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
        console.error(erro);
        mostrarMensagem(erro.message || "Não foi possível salvar o veículo.", true);
    } finally {
        botaoSalvar.disabled = false;
        botaoSalvar.textContent =
            document.getElementById("indice-edicao").value === ""
                ? "Cadastrar veículo"
                : "Salvar alterações";
    }
}
function configurarFormularioAdmin() {
    const formulario = document.getElementById("form-veiculo");

    if (formulario) {
        formulario.addEventListener("submit", salvarFormulario);
    }

    const campoArquivo = document.getElementById("admin-arquivos-imagem");
    const campoImagem = document.getElementById("admin-imagem");

    if (campoArquivo) {
        campoArquivo.addEventListener("change", () => {
            const arquivos = Array.from(campoArquivo.files || []);
            if (arquivos.length > 10 || arquivos.some(arquivo => !arquivo.type.startsWith("image/") || arquivo.size > 10 * 1024 * 1024)) {
                mostrarMensagem("Selecione no máximo 10 imagens, cada uma com até 10 MB.", true);
                campoArquivo.value = "";
                mostrarPreviewFotos([]);
                return;
            }
            const container = document.getElementById("preview-fotos");
            container.innerHTML = arquivos.length ? arquivos.map(arquivo => `<div class="mini-preview"><img src="${URL.createObjectURL(arquivo)}" alt="Prévia"><span>${escaparHTML(arquivo.name)}</span></div>`).join("") : "<p>Nenhuma foto selecionada.</p>";
            mostrarMensagem(`${arquivos.length} foto(s) selecionada(s).`);

        });
    }

    if (campoImagem) {
        campoImagem.addEventListener("input", () => {
            if (campoArquivo) campoArquivo.value = "";
            mostrarPreview(imagemSegura(campoImagem.value.trim()));
        });
    }

    const cancelar = document.getElementById("cancelar-edicao");

    if (cancelar) {
        cancelar.addEventListener("click", () => {
            limparFormulario();
            mostrarMensagem("Edição cancelada.");
        });
    }
}

function criarInterfaceLogin() {
    if (!document.getElementById("form-veiculo")) return;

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

        #area-login-admin button:disabled,
        #botao-migrar:disabled {
            opacity: .6;
            cursor: wait;
        }

        #area-login-admin p {
            line-height: 1.5;
        }

        #barra-admin-online {
            display: flex;
            gap: 12px;
            align-items: center;
            flex-wrap: wrap;
            margin: 20px 0;
        }

        #mensagem-login-admin {
            margin-top: 12px;
        }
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
        <button type="button" id="botao-migrar">
            Migrar estoque deste navegador para o Supabase
        </button>

        <button type="button" id="botao-sair-admin">
            Sair do painel
        </button>
    `;

    login.after(barra);

    const elementosProtegidos = [
        document.getElementById("form-veiculo"),
        document.getElementById("admin-lista-veiculos"),
        document.getElementById("total-veiculos")
    ].filter(Boolean);

    elementosProtegidos.forEach(elemento => {
        elemento.hidden = true;
    });

    const titulo = document.getElementById("titulo-formulario");
    if (titulo) titulo.hidden = true;

    document.getElementById("form-login-supabase").addEventListener("submit", async evento => {
        evento.preventDefault();

        const botao = document.getElementById("botao-login");
        const mensagem = document.getElementById("mensagem-login-admin");

        botao.disabled = true;
        botao.textContent = "Entrando...";
        mensagem.textContent = "";

        try {
            const email = document.getElementById("login-email").value.trim();
            const senha = document.getElementById("login-senha").value;

            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email,
                password: senha
            });

            if (error) throw error;

            if (data.user.id !== ADMIN_ID) {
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

    document.getElementById("botao-sair-admin").addEventListener("click", async () => {
        await supabaseClient.auth.signOut();
        usuarioAtual = null;
        location.reload();
    });

    document.getElementById("botao-migrar").addEventListener("click", migrarEstoqueAntigo);
}

async function liberarPainelAdmin() {
    const login = document.getElementById("area-login-admin");
    const barra = document.getElementById("barra-admin-online");

    if (login) login.hidden = true;
    if (barra) barra.hidden = false;

    [
        document.getElementById("form-veiculo"),
        document.getElementById("admin-lista-veiculos"),
        document.getElementById("total-veiculos")
    ].filter(Boolean).forEach(elemento => {
        elemento.hidden = false;
    });

    const titulo = document.getElementById("titulo-formulario");
    if (titulo) titulo.hidden = false;

    await carregarEstoqueOnline();
    configurarFormularioAdmin();
}

async function verificarSessaoAdmin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    const usuario = data.session?.user;

    if (usuario && usuario.id === ADMIN_ID) {
        usuarioAtual = usuario;
        await liberarPainelAdmin();
    } else if (usuario) {
        await supabaseClient.auth.signOut();
    }
}

function atualizarAnoMinimo() {
    const ano = document.getElementById("anoMinimo");
    const textoAno = document.getElementById("valorAnoMinimo");
    if (!ano || !textoAno) return;
    textoAno.textContent = ano.value;
}

document.addEventListener("DOMContentLoaded", async () => {
    // Configura os filtros imediatamente, sem esperar o Supabase.
    const botaoBuscar = document.getElementById("botao-buscar-veiculos");
    const minimo = document.getElementById("precoMinimo");
    const maximo = document.getElementById("precoMaximo");
    const anoMinimo = document.getElementById("anoMinimo");

    if (anoMinimo) {
        anoMinimo.addEventListener("input", () => {
            atualizarAnoMinimo();
            buscarVeiculos();
        });
        anoMinimo.addEventListener("change", () => {
            atualizarAnoMinimo();
            buscarVeiculos();
        });
        atualizarAnoMinimo();
    }

    if (botaoBuscar) {
        botaoBuscar.addEventListener("click", buscarVeiculos);
    }

    const ordenacao = document.getElementById("ordenar-veiculos");
    if (ordenacao) {
        ordenacao.addEventListener("change", buscarVeiculos);
    }

    const botaoFavoritos = document.getElementById("botao-favoritos");

    if (botaoFavoritos) {
        botaoFavoritos.addEventListener("click", () => {
            mostrarSomenteFavoritos = !mostrarSomenteFavoritos;
            atualizarBotaoFavoritos();
            buscarVeiculos();
        });
    }

    if (minimo) {
        minimo.addEventListener("input", () => {
            atualizarPrecos();
            buscarVeiculos();
        });
    }

    if (maximo) {
        maximo.addEventListener("input", () => {
            atualizarPrecos();
            buscarVeiculos();
        });
    }

    atualizarPrecos();

    const ehAdmin = Boolean(document.getElementById("form-veiculo"));

    try {
        await iniciarSupabase();

        if (ehAdmin) {
            criarInterfaceLogin();
            await verificarSessaoAdmin();
        } else {
            await carregarEstoqueOnline();
        }
    } catch (erro) {
        console.error("Erro na inicialização:", erro);

        const container = document.getElementById("lista-veiculos");

        if (container) {
            container.innerHTML =
                "<p>Não foi possível conectar ao estoque. Confira sua conexão e atualize a página.</p>";
        }

        mostrarMensagem(
            "Erro de conexão com o Supabase: " + erro.message,
            true
        );
    }
});
