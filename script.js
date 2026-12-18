```javascript
    <div class="detalhe-principal">
        <div class="detalhe-imagem-container">
            <img
                id="imagem-detalhe"
                class="imagem-detalhe"
                src="${foto}"
                alt="${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}"
            >
        </div>

        <div class="detalhe-informacoes">
            <h1>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</h1>
            <p class="detalhe-ano">Ano: ${Number(carro.ano)}</p>
            <p class="detalhe-preco">${formatarPreco(carro.preco)}</p>
            ${carro.descricao ? `<p class="detalhe-descricao">${escaparHTML(carro.descricao).replace(/\n/g, "<br>")}</p>` : ""}
            <a class="botao-whatsapp" href="${linkWhatsApp}" target="_blank" rel="noopener noreferrer">
                Fazer oferta pelo WhatsApp
            </a>
        </div>
    </div>

    ${montarEspecificacoes(carro)}
    `;

    configurarZoomImagem();
}

function configurarZoomImagem() {
    const imagem = document.getElementById("imagem-detalhe");
    if (!imagem) return;

    let ampliada = false;

    imagem.style.cursor = "zoom-in";
    imagem.style.transition = "transform 0.2s ease";
    imagem.style.transformOrigin = "center center";

    imagem.addEventListener("click", evento => {
        if (ampliada) {
            imagem.style.transform = "scale(1)";
            imagem.style.transformOrigin = "center center";
            imagem.style.cursor = "zoom-in";
            ampliada = false;
            return;
        }

        const retangulo = imagem.getBoundingClientRect();
        const x = ((evento.clientX - retangulo.left) / retangulo.width) * 100;
        const y = ((evento.clientY - retangulo.top) / retangulo.height) * 100;

        imagem.style.transformOrigin = `${x}% ${y}%`;
        imagem.style.transform = "scale(2)";
        imagem.style.cursor = "zoom-out";
        ampliada = true;
    });

    imagem.addEventListener("dblclick", evento => {
        evento.preventDefault();
        imagem.style.transform = "scale(1)";
        imagem.style.transformOrigin = "center center";
        imagem.style.cursor = "zoom-in";
        ampliada = false;
    });
}

function mostrarMensagem(texto, erro = false) {
    const elemento = document.getElementById("mensagem-admin");
    if (!elemento) return;

    elemento.textContent = texto;
    elemento.style.color = erro ? "#ff6b6b" : "#2ecc71";
}

function mostrarEstoqueAdmin() {
    const container = document.getElementById("lista-admin");
    if (!container) return;

    container.innerHTML = "";

    if (veiculos.length === 0) {
        container.innerHTML = "<p>Nenhum veículo cadastrado.</p>";
        return;
    }

    veiculos.forEach(carro => {
        const item = document.createElement("div");
        item.className = "item-admin";

        item.innerHTML = `
            <div class="item-admin-info">
                <strong>${escaparHTML(carro.marca)} ${escaparHTML(carro.modelo)}</strong>
                <span>${Number(carro.ano)} — ${formatarPreco(carro.preco)}</span>
            </div>
        `;

        const botoes = document.createElement("div");
        botoes.className = "item-admin-botoes";

        const editar = document.createElement("button");
        editar.type = "button";
        editar.textContent = "Editar";
        editar.addEventListener("click", () => preencherFormulario(carro));

        const excluir = document.createElement("button");
        excluir.type = "button";
        excluir.textContent = "Excluir";
        excluir.addEventListener("click", () => excluirVeiculo(carro));

        botoes.append(editar, excluir);
        item.appendChild(botoes);
        container.appendChild(item);
    });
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

    document.querySelectorAll(".admin-opcional").forEach(checkbox => {
        checkbox.checked = Array.isArray(carro.opcionais) &&
            carro.opcionais.includes(checkbox.value);
    });

    document.getElementById("admin-adicionais").value = carro.adicionais || "";
    document.getElementById("admin-descricao").value = carro.descricao || "";

    const campoId = document.getElementById("admin-id");
    if (campoId) campoId.value = carro.id;

    const preview = document.getElementById("preview-imagem");
    if (preview) {
        preview.src = imagemSegura(carro.imagem);
        preview.style.display = "block";
    }

    const titulo = document.getElementById("titulo-formulario");
    if (titulo) titulo.textContent = "Editar veículo";

    const botao = document.getElementById("botao-salvar");
    if (botao) botao.textContent = "Salvar alterações";

    const formulario = document.getElementById("form-veiculo");
    if (formulario) formulario.scrollIntoView({ behavior: "smooth" });

    mostrarMensagem("Editando veículo. Faça as alterações e salve.");
}

function limparFormulario() {
    const formulario = document.getElementById("form-veiculo");
    if (formulario) formulario.reset();

    const campoId = document.getElementById("admin-id");
    if (campoId) campoId.value = "";

    const preview = document.getElementById("preview-imagem");
    if (preview) {
        preview.src = "";
        preview.style.display = "none";
    }

    const titulo = document.getElementById("titulo-formulario");
    if (titulo) titulo.textContent = "Cadastrar veículo";

    const botao = document.getElementById("botao-salvar");
    if (botao) botao.textContent = "Cadastrar veículo";

    mostrarMensagem("");
}

async function salvarFormulario(evento) {
    evento.preventDefault();

    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        mostrarMensagem("Sua sessão administrativa não está ativa. Saia e entre novamente no painel.", true);
        return;
    }

    const marca = document.getElementById("admin-marca").value.trim();
    const modelo = document.getElementById("admin-modelo").value.trim();
    const ano = Number(document.getElementById("admin-ano").value);
    const anoModelo = Number(document.getElementById("admin-ano-modelo").value);
    const preco = Number(document.getElementById("admin-preco").value);
    const quilometragem = Number(document.getElementById("admin-quilometragem").value);
    const placa = document.getElementById("admin-placa").value.trim();
    const portas = Number(document.getElementById("admin-portas").value);
    const combustivel = document.getElementById("admin-combustivel").value;
    const cor = document.getElementById("admin-cor").value.trim();
    const cambio = document.getElementById("admin-cambio").value;
    const aceitaTroca =
        document.getElementById("admin-aceita-troca").value === "true";

    const opcionais = Array.from(
        document.querySelectorAll(".admin-opcional:checked")
    ).map(checkbox => checkbox.value);

    const adicionais = document.getElementById("admin-adicionais").value.trim();
    const descricao = document.getElementById("admin-descricao").value.trim();

    const campoId = document.getElementById("admin-id");
    const id = campoId ? campoId.value : "";

    const campoImagem = document.getElementById("admin-imagem");
    const arquivoImagem = campoImagem?.files?.[0];

    const preview = document.getElementById("preview-imagem");
    let imagem = preview?.src || "";

    if (!marca || !modelo || !ano || !preco) {
        mostrarMensagem("Preencha marca, modelo, ano e preço.", true);
        return;
    }

    if (!imagem || imagem === window.location.href) {
        mostrarMensagem("Selecione uma foto para o veículo.", true);
        return;
    }

    if (arquivoImagem) {
        try {
            imagem = await comprimirImagem(arquivoImagem);
        } catch (erro) {
            mostrarMensagem(erro.message, true);
            return;
        }
    }

    if (imagem.startsWith("data:image/")) {
        try {
            imagem = await enviarImagemStorage(imagem);
        } catch (erro) {
            mostrarMensagem("Erro ao enviar a foto: " + erro.message, true);
            return;
        }
    }

    const dadosVeiculo = {
        marca,
        modelo,
        ano,
        ano_modelo: anoModelo || null,
        preco,
        quilometragem: Number.isFinite(quilometragem) && quilometragem >= 0
            ? quilometragem
            : null,
        placa: placa || null,
        portas: portas || null,
        combustivel: combustivel || null,
        cor: cor || null,
        cambio: cambio || null,
        aceita_troca: aceitaTroca,
        opcionais,
        adicionais: adicionais || null,
        descricao: descricao || null,
        imagem,
        user_id: usuarioAtual.id
    };

    try {
        let resposta;

        if (id) {
            resposta = await supabaseClient
                .from("veiculos")
                .update(dadosVeiculo)
                .eq("id", Number(id))
                .select();
        } else {
            resposta = await supabaseClient
                .from("veiculos")
                .insert(dadosVeiculo)
                .select();
        }

        if (resposta.error) throw resposta.error;

        mostrarMensagem(id ? "Veículo atualizado com sucesso!" : "Veículo cadastrado com sucesso!");

        limparFormulario();
        await carregarEstoqueOnline();
    } catch (erro) {
        console.error("Erro ao salvar veículo:", erro);
        mostrarMensagem("Não foi possível salvar o veículo: " + erro.message, true);
    }
}

async function excluirImagemStorage(url) {
    if (!url || !url.includes("/storage/v1/object/public/veiculos/")) {
        return;
    }

    try {
        const caminho = url.split("/storage/v1/object/public/veiculos/")[1];

        if (!caminho) return;

        const { error } = await supabaseClient.storage
            .from("veiculos")
            .remove([decodeURIComponent(caminho)]);

        if (error) {
            console.error("Não foi possível excluir a foto:", error);
        }
    } catch (erro) {
        console.error("Erro ao excluir foto do Storage:", erro);
    }
}

async function excluirVeiculo(carro) {
    if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        mostrarMensagem("Somente o administrador pode excluir veículos.", true);
        return;
    }

    const confirmar = confirm(
        `Tem certeza que deseja excluir ${carro.marca} ${carro.modelo}?`
    );

    if (!confirmar) return;

    try {
        const { error } = await supabaseClient
            .from("veiculos")
            .delete()
            .eq("id", carro.id);

        if (error) throw error;

        await excluirImagemStorage(carro.imagem);

        mostrarMensagem("Veículo excluído com sucesso!");
        await carregarEstoqueOnline();
    } catch (erro) {
        console.error("Erro ao excluir veículo:", erro);
        mostrarMensagem("Não foi possível excluir o veículo: " + erro.message, true);
    }
}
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
    document.getElementById("admin-aceita-troca").value =
        carro.aceita_troca === true ? "true" : "false";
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
        if (!usuarioAtual || usuarioAtual.id !== ADMIN_ID) {
        mostrarMensagem("Sua sessão administrativa não está ativa. Saia e entre novamente no painel.", true);
        return;
    }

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
        console.error(erro);

        const container = document.getElementById("lista-veiculos");

        if (container) {
            container.innerHTML = "<p>Não foi possível conectar ao estoque. Confira sua conexão e atualize a página.</p>";
        }

        mostrarMensagem("Erro de conexão com o Supabase: " + erro.message, true);
    }

    const botaoBuscar = document.getElementById("buscar");

    if (botaoBuscar) {
        botaoBuscar.addEventListener("click", buscarVeiculos);
    }

    const minimo = document.getElementById("precoMinimo");
    const maximo = document.getElementById("precoMaximo");

    if (minimo) minimo.addEventListener("input", atualizarPrecos);
    if (maximo) maximo.addEventListener("input", atualizarPrecos);

    atualizarPrecos();
});
