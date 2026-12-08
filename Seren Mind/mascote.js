(function () {
    if (document.getElementById('serena-widget')) return;

    // 1. Estilos da Serena voadora (voa pelas margens, pára ao passar o rato e ajusta o balão)
    const estilos = document.createElement('style');
    estilos.textContent = `
        body {
            padding-bottom: 185px !important;
        }

        #serena-widget {
            position: fixed;
            bottom: 16px;
            right: 20px;
            z-index: 900;
            display: flex;
            align-items: center;
            gap: 10px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            pointer-events: none;
            /* Transição suave para o voo entre posições */
            transition: top 5.5s cubic-bezier(0.45, 0.05, 0.55, 0.95),
                        left 5.5s cubic-bezier(0.45, 0.05, 0.55, 0.95);
        }

        /* Quando a Serena voa para o lado esquerdo do ecrã, o balão passa para a direita dela */
        #serena-widget.lado-esquerdo {
            flex-direction: row-reverse;
        }

        .serena-balao {
            pointer-events: auto;
            position: relative;
            background: rgba(255, 255, 255, 0.96);
            color: #2c3e50;
            padding: 12px 26px 12px 16px;
            border-radius: 18px;
            border: 1.5px solid #e6dfd5;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
            max-width: 225px;
            font-size: 0.9rem;
            line-height: 1.4;
            transition: opacity 0.25s ease, transform 0.25s ease;
        }

        .serena-balao.escondido {
            opacity: 0;
            transform: scale(0.92);
            pointer-events: none;
        }

        .serena-fechar-balao {
            position: absolute;
            top: 6px;
            right: 9px;
            background: none;
            border: none;
            color: #999;
            font-size: 1rem;
            font-weight: bold;
            cursor: pointer;
            line-height: 1;
            padding: 2px;
        }

        .serena-fechar-balao:hover {
            color: #2c3e50;
        }

        /* Pontinha do balão quando a Serena está à direita */
        #serena-widget:not(.lado-esquerdo) .serena-balao::after {
            content: '';
            position: absolute;
            right: -11px;
            top: 50%;
            transform: translateY(-50%);
            border-width: 9px 0 9px 11px;
            border-style: solid;
            border-color: transparent transparent transparent rgba(255, 255, 255, 0.96);
        }

        #serena-widget:not(.lado-esquerdo) .serena-balao::before {
            content: '';
            position: absolute;
            right: -13px;
            top: 50%;
            transform: translateY(-50%);
            border-width: 10px 0 10px 13px;
            border-style: solid;
            border-color: transparent transparent transparent #e6dfd5;
        }

        /* Pontinha do balão quando a Serena voa para a esquerda */
        #serena-widget.lado-esquerdo .serena-balao::after {
            content: '';
            position: absolute;
            left: -11px;
            top: 50%;
            transform: translateY(-50%);
            border-width: 9px 11px 9px 0;
            border-style: solid;
            border-color: transparent rgba(255, 255, 255, 0.96) transparent transparent;
        }

        #serena-widget.lado-esquerdo .serena-balao::before {
            content: '';
            position: absolute;
            left: -13px;
            top: 50%;
            transform: translateY(-50%);
            border-width: 10px 13px 10px 0;
            border-style: solid;
            border-color: transparent #e6dfd5 transparent transparent;
        }

        .serena-personagem {
            position: relative;
            width: 165px;
            height: 165px;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            animation: flutuarFada 2.8s ease-in-out infinite;
        }

        .serena-personagem img {
            width: 165px;
            height: 165px;
            object-fit: contain;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            mix-blend-mode: multiply;
            opacity: 0.94;
            pointer-events: none;
            display: block;
            transition: transform 0.25s ease, opacity 0.25s ease;
        }

        .serena-zona-clique {
            position: absolute;
            width: 110px;
            height: 110px;
            border-radius: 50%;
            pointer-events: auto;
            cursor: pointer;
        }

        .serena-personagem:has(.serena-zona-clique:hover) img {
            transform: scale(1.08);
            opacity: 1;
        }

        @keyframes flutuarFada {
            0%, 100% { transform: translateY(0px) rotate(-2deg); }
            50% { transform: translateY(-10px) rotate(2deg); }
        }

        @media (max-width: 700px) {
            body {
                padding-bottom: 145px !important;
            }
            .serena-personagem,
            .serena-personagem img {
                width: 120px;
                height: 120px;
            }
            .serena-zona-clique {
                width: 85px;
                height: 85px;
            }
            .serena-balao {
                max-width: 170px;
                font-size: 0.82rem;
                padding: 9px 22px 9px 12px;
            }
        }
    `;
    document.head.appendChild(estilos);

    // 2. Remove o fundo da imagem automaticamente
    function removerFundoAutomatico(imgElement) {
        const imgTemp = new Image();
        imgTemp.src = imgElement.src;
        imgTemp.onload = function () {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = imgTemp.naturalWidth;
                canvas.height = imgTemp.naturalHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(imgTemp, 0, 0);

                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const dados = imgData.data;

                const bgR = dados[0];
                const bgG = dados[1];
                const bgB = dados[2];
                const tolerancia = 45;

                for (let i = 0; i < dados.length; i += 4) {
                    const r = dados[i];
                    const g = dados[i + 1];
                    const b = dados[i + 2];

                    const diff = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
                    const muitoClaro = r > 225 && g > 225 && b > 225;

                    if (diff < tolerancia || muitoClaro) {
                        dados[i + 3] = 0;
                    }
                }

                ctx.putImageData(imgData, 0, 0);
                imgElement.src = canvas.toDataURL('image/png');
                imgElement.style.mixBlendMode = 'normal';
            } catch (e) {}
        };
    }

    // 3. Som suave de harpa/sinos quando clicas na Serena
    let audioCtx = null;
    function tocarSomSerena() {
        try {
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const notas = [523.25, 659.25, 783.99, 987.77];
            const agora = audioCtx.currentTime;

            notas.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                const ganho = audioCtx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, agora + i * 0.12);

                ganho.gain.setValueAtTime(0.001, agora + i * 0.12);
                ganho.gain.exponentialRampToValueAtTime(0.06, agora + i * 0.12 + 0.05);
                ganho.gain.exponentialRampToValueAtTime(0.0001, agora + i * 0.12 + 1.2);

                osc.connect(ganho);
                ganho.connect(audioCtx.destination);

                osc.start(agora + i * 0.12);
                osc.stop(agora + i * 0.12 + 1.25);
            });
        } catch (e) {}
    }

    // 4. Frases de apoio da Serena
    const frasesApoio = [
        "Respira fundo... estou aqui contigo. ☀️",
        "Um passo de cada vez já é progresso.",
        "Não tens de resolver tudo hoje. Sê gentil contigo.",
        "Se precisares de parar um pouco, experimenta os jogos zen!",
        "Lembra-te: pedir ajuda é um sinal de força. ✨"
    ];

    function obterMensagemInicial() {
        const nome = sessionStorage.getItem('serenmind_nome');
        const naPaginaInicial = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/');

        if (!nome && naPaginaInicial) {
            return "Olá! Eu sou a Serena.<br>Escreve o teu nome acima para começarmos! ☀️✨";
        }
        if (nome) {
            return `Olá, <strong>${nome}</strong>! Como te sentes hoje? Estou aqui para te apoiar. ☀️`;
        }
        return "Olá! Eu sou a Serena. Clica em mim sempre que precisares de uma palavra calma. ☀️";
    }

    // 5. Estrutura HTML da Serena
    const widget = document.createElement('div');
    widget.id = 'serena-widget';
    widget.innerHTML = `
        <div class="serena-balao" id="serenaBalao">
            <button type="button" class="serena-fechar-balao" id="fecharBalaoBtn" title="Esconder balão">×</button>
            <div id="serenaTexto">${obterMensagemInicial()}</div>
        </div>
        <div class="serena-personagem">
            <img id="serenaImg" src="mascote.png" alt="Serena">
            <div class="serena-zona-clique" id="serenaBtn" title="Clica na Serena"></div>
        </div>
    `;
    document.body.appendChild(widget);

    const serenaImg = document.getElementById('serenaImg');
    removerFundoAutomatico(serenaImg);

    const balao = document.getElementById('serenaBalao');
    const textoBalao = document.getElementById('serenaTexto');
    const btnSerena = document.getElementById('serenaBtn');
    const btnFechar = document.getElementById('fecharBalaoBtn');
    let indiceFrase = 0;

    // 6. Sistema de voo suave pelas margens da aplicação
    let vooPausado = false;

    function posicionarInicial() {
        const larguraWidget = widget.offsetWidth || 390;
        const alturaWidget = widget.offsetHeight || 165;
        widget.style.right = 'auto';
        widget.style.bottom = 'auto';
        widget.style.left = Math.max(12, window.innerWidth - larguraWidget - 20) + 'px';
        widget.style.top = Math.max(95, window.innerHeight - alturaWidget - 18) + 'px';
    }

    function voarParaNovoPonto() {
        if (vooPausado) return;

        const larguraWidget = widget.offsetWidth || 390;
        const alturaWidget = widget.offsetHeight || 165;
        const maxX = Math.max(12, window.innerWidth - larguraWidget - 16);
        const minY = 95; // Abaixo do cabeçalho
        const maxY = Math.max(minY + 20, window.innerHeight - alturaWidget - 16);

        // Pontos suaves apenas nas bordas (direita, esquerda, topo-lateral, fundo) para não tapar o centro
        const destinos = [
            { x: maxX, y: maxY },                         // Canto inferior direito
            { x: maxX, y: minY + 30 },                    // Canto superior direito
            { x: 16,   y: maxY },                         // Canto inferior esquerdo
            { x: 16,   y: minY + 40 },                    // Canto superior esquerdo
            { x: maxX, y: Math.round((minY + maxY) / 2) } // Meio da margem direita
        ];

        const escolhido = destinos[Math.floor(Math.random() * destinos.length)];

        // Ajusta o lado do balão conforme esteja na metade esquerda ou direita
        if (escolhido.x < window.innerWidth / 3) {
            widget.classList.add('lado-esquerdo');
        } else {
            widget.classList.remove('lado-esquerdo');
        }

        widget.style.left = escolhido.x + 'px';
        widget.style.top = escolhido.y + 'px';
    }

    // Inicia posição e começa o voo suave a cada 7 segundos
    setTimeout(() => {
        posicionarInicial();
        setInterval(voarParaNovoPonto, 7000);
    }, 300);

    // Pausa o voo quando o rato está por cima da fada ou do balão para facilitar o clique
    btnSerena.addEventListener('mouseenter', () => { vooPausado = true; });
    btnSerena.addEventListener('mouseleave', () => { vooPausado = false; });
    balao.addEventListener('mouseenter', () => { vooPausado = true; });
    balao.addEventListener('mouseleave', () => { vooPausado = false; });

    window.addEventListener('resize', posicionarInicial);

    // 7. Interação ao clicar na Serena
    btnFechar.addEventListener('click', (e) => {
        e.stopPropagation();
        balao.classList.add('escondido');
    });

    btnSerena.addEventListener('click', () => {
        tocarSomSerena();
        balao.classList.remove('escondido');
        const nome = sessionStorage.getItem('serenmind_nome');

        if (!nome && (window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/'))) {
            textoBalao.innerHTML = "Escreve primeiro a tua alcunha na caixa acima para desbloqueares tudo! ☀️";
            const input = document.getElementById('inputAlcunha');
            if (input) input.focus();
            return;
        }

        const frase = frasesApoio[indiceFrase % frasesApoio.length];
        indiceFrase++;
        textoBalao.innerHTML = nome ? `<strong>${nome}</strong>, ${frase.charAt(0).toLowerCase() + frase.slice(1)}` : frase;
    });

    let ultimoNome = sessionStorage.getItem('serenmind_nome');
    setInterval(() => {
        const nomeAtual = sessionStorage.getItem('serenmind_nome');
        if (nomeAtual !== ultimoNome) {
            ultimoNome = nomeAtual;
            balao.classList.remove('escondido');
            textoBalao.innerHTML = obterMensagemInicial();
        }
    }, 600);
})();