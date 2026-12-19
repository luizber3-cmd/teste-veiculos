const CHAVE_ESTOQUE = "testeVeiculosEstoque";
const CHAVE_MIGRACAO = "testeVeiculosMigracaoConcluida";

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
let visualizacaoRegistradaId = null;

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
                const escala = Math.min(1, 1200 / imagem.width, 900 / imagem.height);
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
                resolve(canvas.toDataURL("image/jpeg", 0.72));
            };

            imagem.onerror = () => reject(new Error("Não foi possível abrir essa imagem."));
            imagem.src = leitor.result;
        };

        leitor.onerror = () => reject(new Error("Erro ao ler o arquivo."));
        leitor.readAsDataURL(arquivo);
    });
}

async function carregarBibliotecaSupabase() {
    if (window.supabase) return;

    await new Promise((resolve, reject) => {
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
        mostrarVeiculos(veiculos);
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

function atualizarContagemMarcas() {
    const seletor = document.getElementById("marca");
    if (!seletor) return;

    const marcaSelecionada = seletor.value;
    const total = veiculos.length;

    if (seletor.options.length > 0) {
        seletor.options[0].textContent = `Todas as marcas (${total})`;
    }

    for (let i = 1; i < seletor.options.length; i++) {
        const opcao = seletor.options[i];
        const marca = opcao.value;

        const quantidade = veiculos.filter(carro =>
            String(carro.marca || "").trim().toLocaleLowerCase("pt-BR") ===
            String(marca).trim().toLocaleLowerCase("pt-BR")
        ).length;

        opcao.textContent = `${marca} (${quantidade})`;
    }

    seletor.value = marcaSelecionada;
}

async function registrarVisualizacao(carro) {
    if (!carro || !supabaseClient) return;

    const id = String(carro.id);

    if (visualizacaoRegistradaId === id) return;

    // A trava é definida antes da chamada para evitar incrementos duplicados.
    visualizacaoRegistradaId = id;

    try {
        const { data, error } = await supabaseClient.rpc(
            "registrar_visualizacao_veiculo",
            { p_veiculo_id: id }
        );

        if (error) throw error;

        const total = Array.isArray(data) ? data[0] : data;

        if (total !== null && total !== undefined) {
            carro.visualizacoes = Number(total);
        }

        const contador = document.getElementById("visualizacoes-detalhe");

        if (contador) {
            contador.textContent =
                `Visualizações: ${Number(carro.visualizacoes) || 0}`;
        }

        mostrarVeiculos(veiculos);
        mostrarEstoqueAdmin();
    } catch (erro) {
        console.error("Não foi possível registrar a visualização:", erro);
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

        const imagem = document.createElement("img");
        imagem.src = imagemSegura(carro.imagem);
        imagem.alt = `${carro.marca} ${carro.modelo}`;
        imagem.loading = "lazy";

        imagem.onerror = function () {
            this.onerror = null;
            this.src = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80";
        };

        const conteudo = document.createElement("div");
        conteudo.className = "card-conteudo";

        conteudo.innerHTML = `
            <h3>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h3>
            <p>Ano: ${Number(carro.ano)}</p>
            <p class="contador-visualizacoes">Visualizações: ${Number(carro.visualizacoes) || 0}</p>
            <p class="preco">${formatarPreco(carro.preco)}</p>
        `;

        const botao = document.createElement("button");
        botao.className = "botao";
        botao.textContent = "Ver detalhes";
        botao.addEventListener("click", () => abrirDetalhes(carro.id));

        conteudo.appendChild(botao);
        card.append(imagem, conteudo);
        container.appendChild(card);
    });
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
                ${criarLinhaEspecificacao("Aceita troca", carro.aceita_troca === true ? "Sim" : carro.aceita_troca === false ? "Não" : "")}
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
    const foto = imagemSegura(carro.imagem);

    container.innerHTML = `
        <div class="detalhe-card">
            <div class="detalhe-foto-container">
                <img
                    id="foto-detalhe-veiculo"
                    class="foto-detalhe-ampliavel"
                    src="${escaparHTML(foto)}"
                    alt="${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}"
                    title="Clique para visualizar a foto ampliada"
                >
                <span class="dica-ampliar-foto">Clique na foto para ampliar</span>
            </div>

            <div class="informacoes-carro">
                <h1>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h1>
                <p><strong>Marca:</strong> ${escaparHTML(carro.marca)}</p>
                <p><strong>Modelo:</strong> ${escaparHTML(carro.modelo)}</p>
                <p><strong>Ano:</strong> ${Number(carro.ano)}</p>
                <p class="preco">${formatarPreco(carro.preco)}</p>
                <p class="contador-visualizacoes" id="visualizacoes-detalhe">Visualizações: ${Number(carro.visualizacoes) || 0}</p>
                <a href="${linkWhatsApp}" target="_blank" rel="noopener noreferrer" class="botao-whatsapp">
                    Fazer oferta pelo WhatsApp
                </a>
            </div>
        </div>

        ${montarEspecificacoes(carro)}

        <div id="visualizador-foto" class="visualizador-foto" aria-hidden="true">
            <button type="button" class="visualizador-fechar" id="fechar-visualizador" aria-label="Fechar imagem">×</button>
            <div class="visualizador-area">
                <img id="imagem-ampliada" src="${escaparHTML(foto)}" alt="Foto ampliada do veículo">
            </div>
            <p class="visualizador-instrucao">
                Clique na região que deseja aproximar. Dê duplo clique para restaurar o tamanho original.
            </p>
        </div>
    `;

    const fotoDetalhe = document.getElementById("foto-detalhe-veiculo");
    const visualizador = document.getElementById("visualizador-foto");
    const imagemAmpliada = document.getElementById("imagem-ampliada");
    const botaoFechar = document.getElementById("fechar-visualizador");

    registrarVisualizacao(carro);

    let nivelZoom = 1;
    let temporizadorClique = null;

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
        if (visualizador.classList.contains("ativo") && evento.key === "Escape") {
            fecharVisualizador();
        }
    });
}

function buscarVeiculos() {
    const marca = document.getElementById("marca");
    const minimo = document.getElementById("precoMinimo");
    const maximo = document.getElementById("precoMaximo");
    const ano = document.getElementById("anoMinimo");

    if (!marca || !minimo || !maximo || !ano) return;

    const resultado = veiculos.filter(carro => {
        return (
            (!marca.value || carro.marca === marca.value) &&
            Number(carro.preco) >= Number(minimo.value) &&
            Number(carro.preco) <= Number(maximo.value) &&
            (!ano.value || Number(carro.ano) >= Number(ano.value))
        );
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

function atualizarAnoMinimo() {
    const ano = document.getElementById("anoMinimo");
    const texto = document.getElementById("valorAnoMinimo");

    if (!ano || !texto) return;

    texto.textContent = ano.value;
}

function mostrarMensagem(texto, erro = false) {
    const mensagem = document.getElementById("mensagem-admin");
    if (!mensagem) return;

    mensagem.textContent = texto;
    mensagem.className = erro ? "mensagem-admin erro" : "mensagem-admin sucesso";
}

function mostrarPreview(endereco) {
    const preview = document.getElementById("preview-imagem");
    const texto = document.getElementById("texto-preview");

    if (!preview || !texto) return;

    if (endereco) {
        preview.src = endereco;
        preview.hidden = false;
        texto.textContent = "Prévia da foto selecionada.";

        preview.onerror = function () {
            this.hidden = true;
            texto.textContent = "Não foi possível carregar essa imagem.";
        };
    } else {
        preview.removeAttribute("src");
        preview.hidden = true;
        texto.textContent = "Nenhuma foto selecionada.";
    }
}

function limparFormulario() {
    const formulario = document.getElementById("form-veiculo");
    if (!formulario) return;

    formulario.reset();

    document.getElementById("indice-edicao").value = "";
    document.getElementById("titulo-formulario").textContent = "Cadastrar veículo";
    document.getElementById("botao-salvar").textContent = "Cadastrar veículo";
    document.getElementById("cancelar-edicao").hidden = true;

    mostrarPreview("");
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
    document.getElementById("admin-aceita-troca").value = carro.aceita_troca === true ? "true" : "false";
    document.getElementById("admin-adicionais").value = carro.adicionais || "";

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
    const campoArquivo = document.getElementById("admin-arquivo-imagem");

    campoArquivo.value = "";
    campoImagem.value = carro.imagem && carro.imagem.startsWith("data:image/")
        ? ""
        : carro.imagem || "";

    mostrarPreview(imagemSegura(carro.imagem));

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
            >
            <div class="admin-veiculo-info">
                <h3>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h3>
                <p>Ano: ${Number(carro.ano)}</p>
                <p class="contador-visualizacoes">Visualizações: ${Number(carro.visualizacoes) || 0}</p>
                <p class="preco">${formatarPreco(carro.preco)}</p>
            </div>
            <div class="admin-veiculo-acoes">
                <button class="botao botao-editar" data-editar="${indice}">Editar</button>
                <button class="botao botao-excluir" data-excluir="${indice}">Excluir</button>
            </div>
        `;

        container.appendChild(item);
    });

    container.querySelectorAll("[data-editar]").forEach(botao => {
        botao.addEventListener("click", () => editarVeiculo(Number(botao.dataset.editar)));
    });

    container.querySelectorAll("[data-excluir]").forEach(botao => {
        botao.addEventListener("click", () => excluirVeiculo(Number(botao.dataset.excluir)));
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

    const opcionais = Array.from(
        document.querySelectorAll(".admin-opcional:checked")
    ).map(checkbox => checkbox.value);

    const imagemOriginal = document.getElementById("admin-imagem").value.trim();
    const arquivo = document.getElementById("admin-arquivo-imagem").files[0];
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
        let imagem = "";

        if (arquivo) {
            imagem = await comprimirImagem(arquivo);
            imagem = await enviarImagemStorage(imagem);
        } else if (imagemOriginal) {
            imagem = imagemSegura(imagemOriginal);

            if (!imagem) {
                throw new Error("Informe uma URL de imagem HTTP ou HTTPS válida.");
            }
        } else if (indice !== "" && veiculos[Number(indice)]) {
            imagem = veiculos[Number(indice)].imagem;
        }

        if (!imagem) {
            throw new Error("Selecione uma foto ou informe o endereço de uma imagem.");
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
            imagem,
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

    const campoArquivo = document.getElementById("admin-arquivo-imagem");
    const campoImagem = document.getElementById("admin-imagem");

    if (campoArquivo) {
        campoArquivo.addEventListener("change", () => {
            const arquivo = campoArquivo.files[0];
            if (!arquivo) return;

            if (!arquivo.type.startsWith("image/") || arquivo.size > 10 * 1024 * 1024) {
                mostrarMensagem("Selecione uma imagem válida de até 10 MB.", true);
                campoArquivo.value = "";
                return;
            }

            const leitor = new FileReader();

            leitor.onload = () => {
                mostrarPreview(leitor.result);
                mostrarMensagem("Foto selecionada! Agora você pode cadastrar o veículo.");
            };

            leitor.readAsDataURL(arquivo);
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
        #area-login-admin button, #botao-migrar, #botao-sair-admin {
            padding: 12px 18px;
            background: #b89646;
            color: #111;
            border: 0;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
        }
        #area-login-admin button:disabled, #botao-migrar:disabled {
            opacity: .6;
            cursor: wait;
        }
        #area-login-admin p { line-height: 1.5; }
        #barra-admin-online {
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
        <button type="button" id="botao-migrar">
            Migrar estoque deste navegador para o Supabase
        </button>
        <button type="button" id="botao-sair-admin">Sair do painel</button>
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

document.addEventListener("DOMContentLoaded", async () => {
    // Configura os filtros imediatamente, sem esperar o Supabase.
    const botaoBuscar = document.getElementById("botao-buscar-veiculos");
    const minimo = document.getElementById("precoMinimo");
    const maximo = document.getElementById("precoMaximo");
    const ano = document.getElementById("anoMinimo");
    const marca = document.getElementById("marca");

    if (botaoBuscar) {
        botaoBuscar.addEventListener("click", buscarVeiculos);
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

    if (ano) {
        ano.addEventListener("input", () => {
            atualizarAnoMinimo();
            buscarVeiculos();
        });
    }

    if (marca) {
        marca.addEventListener("change", buscarVeiculos);
    }

    atualizarPrecos();
    atualizarAnoMinimo();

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
