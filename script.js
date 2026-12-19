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
            botaoDetalhe.textContent = ativo ? "♥ Remover dos favoritos" : "♡ Adicionar aos favoritos";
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
            if (erro.name !== "AbortError") console.warn("Compartilhamento não concluído:", erro);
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
