(function(){
    
    var cnv = document.getElementById("game-canvas");
    var ctx = cnv.getContext("2d"); // Obtém o contexto 2D para desenhar no canvas
    var tilesize = 20; // Define o tamanho de cada célula do labirinto em pixels
    const scoreDisplay = document.getElementById("score-display");
    const gameMessageDiv = document.getElementById("game-message");
    var speed = 1.0;     // Define a velocidade de movimento do player
    let isGamePaused = false;
    let exitAlertShown = false; //Nao exibir o alerta quando tiver com a saída bloqueada
    let gameMessage = "";
    let messageTimer = 0;
    let mouseX = 0;
    let mouseY = 0;
    let projectiles = [];
    const projectileSpeed = 8;
    const projectileSize = 4;

    //mago
    const magoImg = new Image();
    magoImg.src = "imgs/mago.png";

    //npcs
    const npcImg = new Image();
    npcImg.src = "imgs/inimigo.png";

    //efeito especial sonoro
    const magicSound = new Audio("sounds/magic.wav");
    magicSound.load();


    //detectando direção do mago
    let facingLeft = false;

    let loopStarted = false;

    

    // Objeto que rastreia o estado das teclas de movimento (WASD/Setas)
    const keys = {
        up: false,
        down: false,
        left: false,
        right: false
    };
    
    //desenho do labirinto (matriz de 25x25)
     let maze = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
        [0,0,0,1,0,0,0,0,1,1,1,0,0,1,1,0,0,0,0,0,0,0,0,0,1],
        [1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1,0,1],
        [1,0,0,1,1,1,1,1,0,1,1,1,0,0,1,0,0,0,1,0,0,1,0,0,1],
        [1,0,1,1,0,0,0,0,0,0,0,1,1,1,1,1,0,1,1,0,0,0,0,0,1],
        [1,0,1,0,0,1,1,1,0,0,0,1,0,0,0,1,0,1,0,0,0,0,1,1,1],
        [1,0,0,0,1,1,0,1,1,1,0,0,0,1,0,0,0,1,0,0,1,1,1,0,1],
        [1,0,1,0,0,0,0,0,1,0,0,1,1,1,1,0,1,1,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,1,0,0,0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,1],
        [1,1,1,0,1,0,1,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,0,0,1],
        [1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,0,0,1,0,0,1],
        [1,1,0,1,1,1,1,0,1,1,0,0,0,0,0,0,1,1,0,1,1,1,1,0,1],
        [1,0,0,1,1,1,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,1],
        [1,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
        [1,1,1,0,0,0,0,0,0,1,0,1,1,1,1,0,0,1,0,0,1,1,1,0,1],
        [1,1,1,1,1,1,0,0,1,1,0,0,0,0,1,0,0,1,0,0,1,0,1,0,1],
        [1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,1,1,0,1,0,1,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,0,0,0,1,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
        [1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,0,0,1],
        [1,1,1,0,0,1,0,0,1,1,1,1,0,0,1,0,0,0,0,1,1,1,1,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,1,1,0,1,0,0,0,0,1],
        [1,0,0,0,0,1,1,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,1,1,1,1,1,1] // Fundo (Saída em [24][14] e [24][15])
    ];

    const maze2 = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
        [0,0,1,1,1,1,1,1,1,1,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1],
        [1,0,1,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,1],
        [1,0,1,0,1,1,1,1,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1],
        [1,0,1,0,1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1],
        [1,0,1,1,1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,0,1],
        [1,0,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,0,0,0,1],
        [1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,1,0,1,0,1,0,1,1,1],
        [1,0,1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
        [1,1,1,1,0,1,1,1,1,1,1,0,1,0,0,0,1,0,1,0,1,0,0,0,1],
        [1,0,0,1,0,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1],
        [1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,0,0,1,0,1,0,1],
        [1,0,0,0,0,0,0,0,1,0,1,0,1,1,1,0,1,0,1,0,1,0,0,0,1],
        [1,1,1,1,1,1,1,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,1,1,1],
        [1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,0,1,0,1,0,1],
        [1,0,1,1,1,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,1,0,0,0,1],
        [1,0,0,0,1,0,0,0,1,0,1,0,1,0,1,1,1,0,0,0,1,1,1,0,1],
        [1,1,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,1,1,1,1,0,1],
        [1,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,1,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1,1]
    ];


    const maze3 = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], // Linha 0
        [0,0,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1], // INÍCIO (1,0)
        [1,0,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1],
        [1,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1],
        [1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1],
        [1,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1],
        [1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1,0,1,0,1],
        [1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,1],
        [1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1,1,1,0,1,0,1],
        [1,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1],
        [1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,0,1,1,1,1,0,1,0,1],
        [1,0,0,0,1,0,1,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,1,0,1],
        [1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1,0,0,0,1,0,1],
        [1,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,1,0,1,0,1],
        [1,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,0,0,1,1,1,0,1],
        [1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1],
        [1,0,1,0,1,0,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1],
        [1,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,0,1],
        [1,0,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,1,1,1,0,1,0,1,0,1],
        [1,0,1,1,1,1,0,1,1,0,1,0,1,1,1,0,1,0,0,0,1,1,1,0,1],
        [1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,1,0,0,0,0,1], // FIM (23,24)
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,1,1,1]
    ];

    const mazes = [maze, maze2, maze3];
        let currentMazeIndex = 0;
        maze = cloneMaze(mazes[currentMazeIndex]);



    //essa função tem as características do jogador
    let player = {x: tilesize * 1.5, y: tilesize * 1.5 , size: 6};

    function showMessage(text, duration = 120) {
        gameMessageDiv.innerHTML = text;
        gameMessageDiv.classList.remove('hidden-message');
        gameMessageDiv.classList.add('visible-message');
        messageTimer = duration;

        setTimeout(() => {
            gameMessageDiv.classList.remove('visible-message');
            gameMessageDiv.classList.add('hidden-message');
        }, duration * (1000 / 60));
    }

    // --- FUNÇÕES DE LÓGICA DO JOGO ---

    // Função para redefinir a posição do player ao início do labirinto
    function resetPlayer(){
        player.x = tilesize * 1.5;
        player.y = tilesize * 1.5;
        loadNPCsForCurrentMaze(); //reinicia os NPCs
    }

    function resetKeys() {
        keys.up = false;
        keys.down = false;
        keys.left = false;
        keys.right = false;
    }


    //Verificando se há caminho livre entre dois pontos
    function isPathClear(x1, y1, x2, y2) {
        const steps = 10;
        for (let i = 1; i < steps; i++) {
            const checkX = x1 + (x2 - x1) * (i / steps);
            const checkY = y1 + (y2 - y1) * (i / steps);
            if (checkCollision(checkX, checkY)) {
                return false;
            }
        }
        return true;
    }

    let score = 0;
    let attackCooldown = false;
    let attackInProgress = false;
    let showDamageEffect = false;
    let damageEffectTimer = 0;


    //movimentação dos NPCs
    function moveNPCsTowardPlayer() {
        const sortedNPCs = npcs
            .filter(n => n.alive)
            .sort((a, b) => {
                const da = Math.hypot(player.x - a.x, player.y - a.y);
                const db = Math.hypot(player.x - b.x, player.y - b.y);
                return da - db;
        });

        const activeChasers = sortedNPCs.slice(0, 3);

        activeChasers.forEach(npc => {
            const dx = (player.x + Math.random() * 10 - 5) - npc.x;
            const dy = (player.y + Math.random() * 10 - 5) - npc.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            const speed = 0.7;

            if (dx < 0) {
                npc.facingLeft = true;
            } else {
                npc.facingLeft = false;
            }

            if (distance > 1) {
                const moveX = (dx / distance) * speed;
                const moveY = (dy / distance) * speed;

                const nextX = npc.x + moveX;
                const nextY = npc.y + moveY;

                // Verifica colisão com parede e proximidade com outros NPCs
                if (!checkCollision(nextX, npc.y) && !isTooCloseToOther(npc, nextX, npc.y, npcs)) {
                    npc.x = nextX;
                }

                if (!checkCollision(npc.x, nextY) && !isTooCloseToOther(npc, npc.x, nextY, npcs)) {
                    npc.y = nextY;
                }
            }
        });
    }

    function isTooCloseToOther(npc, newX, newY, allNPCs, minDistance = npc.size * 2) {
        return allNPCs.some(other => {
            if (other === npc || !other.alive) return false;
            const dx = other.x - newX;
            const dy = other.y - newY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            return distance < minDistance;
        });
    }

    function handlePlayerDefeat() {
        currentLives--;
        defeatCount++;
        updateLivesDisplay();
        updateDefeatDisplay();

        if (currentLives <= 0) {
            isGamePaused = true;
            document.getElementById("gameover-screen").classList.remove("hidden");
            return;
        } else {
            showMessage("Você foi pego pelos guardiões!")
            showDamageEffect = true;
            damageEffectTimer = 120;
            const checkDamageEffectEnd = setInterval(() => {
                if (!showDamageEffect) {
                    clearInterval(checkDamageEffectEnd);

                    const respawnScreen = document.getElementById("respawn-screen");
                    respawnScreen.classList.remove("hidden");

                    setTimeout(() => {
                        resetPlayer();
                        resetKeys();
                        isGameStarted = false;
                        isGamePaused = false;
                        respawnScreen.classList.add("hidden");
                    }, 1000);
                }
            }, 50);
        }
    }

    function verificarColisaoComNPCs() {
        for (let i = 0; i < npcs.length; i++) {
            const npc = npcs[i];
            if (npc.alive) {
                const dx = npc.x - player.x;
                const dy = npc.y - player.y;
                const distance = Math.sqrt (dx * dx + dy * dy);
                if (distance < player.size + npc.size) {
                    if (!isGamePaused) {
                        isGamePaused = true;
                        handlePlayerDefeat();
                    }
                }
            }
        }
    }

    function updateProjectiles() {
        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i];

            if (!p.alive) continue;

            //movendo o projetil
            p.x += p.vx;
            p.y += p.vy;

            if (checkCollision(p.x, p.y) || p.x < 0 || p.x > cnv.width || p.y < 0 || p.y > cnv.height) {
                projectiles.splice(i, 1); //remove o projetil que colidiu
                continue;                
            }

            for (let j = 0; j < npcs.length; j++) {
                const npc = npcs[j];

                if (npc.alive) {
                    const dx = npc.x - p.x;
                    const dy = npc.y - p.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < npc.size + p.size) {
                        //derrotou o npc
                        npc.alive = false;
                        projectiles.splice(i, 1); //remove o projetil 
                        score++;

                        //checando se a saida deve ser liberada
                        if (npcs.every(n => !n.alive)) {
                            for (let col = 0; col < maze[maze.length - 1].length; col++) {
                                // se a saida estiver bloqueada "2", transforma em caminho livre "0"
                                if (maze[maze.length - 1][col] === 2) {
                                    maze[maze.length - 1][col] = 0;
                                }
                            }
                        }

                        //saindo do loop de npcs apos acertar um 
                        j = npcs.length;
                        break;
                    }
                }
            }
        }
    }

    let maxLives = 3;
    let currentLives = maxLives;
    let defeatCount = 0;

    updateLivesDisplay();
    updateDefeatDisplay();
    

    function updateLivesDisplay() {
        const container = document.getElementById("life-container");
        container.innerHTML = ""; //limpando os corações

        for (let i = 0; i < maxLives; i++) {
            const heart = document.createElement("div");
            heart.classList.add("life-heart");
            if (i >= currentLives) {
                heart.classList.add("lost");
            }
            container.appendChild(heart);
        }
    }

    function updateDefeatDisplay() {
        const defeatDisplay = document.getElementById("defeat-display");
        if (defeatDisplay) {
            defeatDisplay.innerText = `Derrotas: ${defeatCount}`;
        }
    }

    function startGameWithTransition() {
        const transitionScreen = document.getElementById("transition-screen");
        const transitionText = document.getElementById("transition-text");
        transitionText.innerText = `Fase ${currentMazeIndex + 1}`;
        transitionScreen.classList.remove("hidden");

        setTimeout(() => {
            transitionScreen.classList.add("hidden");
            if (!loopStarted) {
                loopStarted = true;
                loop();
            }
        }, 1000);
    }
    //redefinindo os NPCs ao trocar de fase
    function loadNPCsForCurrentMaze() {
        if (currentMazeIndex === 0) {
            npcs = [
                { x:tilesize * 5, y: tilesize * 5, size: 6, alive: true, facingLeft: false},
                { x: tilesize * 10, y: tilesize * 3, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 15, y: tilesize * 8, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 20, y: tilesize * 12, size: 6, alive: true, facingLeft: false }
            ];
        } else if (currentMazeIndex === 1) {
            npcs = [
                { x: tilesize * 5, y: tilesize * 4, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 8, y: tilesize * 6, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 10, y: tilesize * 8, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 12, y: tilesize * 10, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 15, y: tilesize * 5, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 18, y: tilesize * 9, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 20, y: tilesize * 10, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 22, y: tilesize * 13, size: 6, alive: true, facingLeft: false }
            ];
        } else if (currentMazeIndex === 2) {
            npcs = [
                { x: tilesize * 4, y: tilesize * 3, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 6, y: tilesize * 5, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 9, y: tilesize * 4, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 12, y: tilesize * 11, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 14, y: tilesize * 13, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 17, y: tilesize * 14, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 20, y: tilesize * 19, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 22, y: tilesize * 10, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 24, y: tilesize * 6, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 6, y: tilesize * 18, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 10, y: tilesize * 16, size: 6, alive: true, facingLeft: false },
                { x: tilesize * 18, y: tilesize * 7, size: 6, alive: true, facingLeft: false }
            ];
        }
    }

    function cloneMaze(originalMaze) {
        return originalMaze.map(row => [...row]);
    }


    // Função que verifica se uma coordenada (x, y) está em um bloco de PAREDE (1)
    function checkCollision(x, y){
        const col = Math.floor(x/ tilesize);
        const row = Math.floor(y/ tilesize);

        // Adiciona checagem de borda para evitar erros (considera borda como colisão)
        if (row < 0 || row >= maze.length || col < 0 || col >= maze[0].length) {
            return true;
        }
        
        // Retorna TRUE se a posição no array for 1 (parede)
        return maze[row][col] === 1; 
    }

    // Função que verifica se o player alcançou a saída (última linha)
    function checkWin() {
        const playerRow = Math.floor(player.y / tilesize);
        const playerCol = Math.floor(player.x / tilesize);

        // Verifica se o jogador está na última linha e em uma célula livre
        const cellValue = maze[playerRow][playerCol];
        const isOnExit = playerRow === maze.length - 1 && (cellValue === 0 || cellValue === 2);
        const isExitBlocked = cellValue === 2;

        // Verifica se todos os NPCs estão derrotados
        const allEnemiesDefeated = npcs.every(npc => !npc.alive);

        if (isOnExit && allEnemiesDefeated && !isExitBlocked) {
            isGamePaused = true;

            const transitionScreen = document.getElementById("transition-screen");
            const transitionText = document.getElementById("transition-text");
            if (currentMazeIndex +1 < mazes.length) {
                showMessage("Parabéns! Você derrotou todos os inimigos e encontrou a saída!");
            }
            
            
            setTimeout(() => {
                currentMazeIndex++;
                if (currentMazeIndex >= mazes.length) {
                    document.getElementById("victory-screen").classList.remove("hidden");
                    isGamePaused = true;
                    return;
                }

                transitionText.innerText = `Fase ${currentMazeIndex + 1}`;
                transitionScreen.classList.remove("hidden");

                setTimeout(() => {
                    transitionScreen.classList.add("hidden");
                    maze = cloneMaze(mazes[currentMazeIndex]); //atualiza o labirinto
                    loadNPCsForCurrentMaze();        //recarrega os NPCs da nova fase
                    resetPlayer();                   //redefine posição do jogador
                    resetKeys();                     //limpa teclas pressionadas
                    isGameStarted = false;
                    isGamePaused = false;
                }, 1000); // Pequeno atraso para garantir que a lógica do loop se estabilize
            }, 1000);
                

        // Se o player estiver na saída mas ainda houver inimigos vivos
        } else if (isOnExit && !allEnemiesDefeated && !exitAlertShown) {
            showMessage("Você precisa derrotar todos os inimigos antes de sair!");
            exitAlertShown = true;
        } else if (!isOnExit) {
            exitAlertShown = false; // reseta quando o jogador sai da área de saída
        }
    }
    
    // --- EVENT LISTENERS (ENTRADA DO USUÁRIO) ---

    //Capturando a posição do mouse no canvas para mirar
    cnv.addEventListener('mousemove', (event) => {
        const rect = cnv.getBoundingClientRect();
        mouseX = event.clientX - rect.left;
        mouseY = event.clientY - rect.top;
    });

    // capturando eventos do WSAD ou Setas ao pressionar a tecla
    document.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();
        switch (key) {
            case "ArrowUp":
            case "w":
                keys.up = true;
                break;
            case "ArrowDown":
            case "s":
                keys.down = true;
                break;
            case "ArrowLeft":
            case "a":
                keys.left = true;
                break;
            case "ArrowRight":
            case "d":
                keys.right = true;
                break;
        }
    });

    // Resetando o estado da tecla ao soltar a tecla
    document.addEventListener("keyup", (event) => {
        const key = event.key.toLowerCase();
        switch (key) {
            case "ArrowUp":
            case "w":
                keys.up = false;
                break;
            case "ArrowDown":
            case "s":
                keys.down = false;
                break;
            case "ArrowLeft":
            case "a":
                keys.left = false;
                break;
            case "ArrowRight":
            case "d":
                keys.right = false;
                break;
        }
    })

    // --- GAME LOOP FUNÇÕES PRINCIPAIS ---

    let isGameStarted = false;

    // Função que calcula a nova posição e verifica colisões/vitória
    function update(){
        let novoX = player.x;
        let novoY = player.y;
        
        const moved = (keys.up || keys.down || keys.left || keys.right);
        if (moved && !isGameStarted) {
            isGameStarted = true;
        }

        // Calcula a nova posição baseada nas teclas pressionadas
        if(keys.up) novoY -= speed;
        if(keys.down) novoY += speed;
        if(keys.left) novoX -= speed;
        if(keys.right) novoX += speed;


        // LÓGICA DE MOVIMENTO E COLISÃO 
        // Se NÃO (!) houver colisão na nova posição horizontal, move o player.
        if (!checkCollision(novoX, player.y)) { 
            player.x = novoX;
        }

        // Se NÃO (!) houver colisão na nova posição vertical, move o player.
        if (!checkCollision(player.x, novoY)) { 
            player.y = novoY;
        }
        
        if (isGameStarted) {
            checkWin();
            moveNPCsTowardPlayer();
            verificarColisaoComNPCs ();
        }

        if(keys.left) facingLeft = true;
            else if (keys.right) facingLeft = false;

    }

     //array de NPCs com posição e estado (vivo ou derrotado)
    let npcs = [
        {x: tilesize * 5, y: tilesize * 5, size:6, alive: true, facingLeft: false},
        {x: tilesize * 10, y: tilesize * 8, size: 6, alive: true, facingLeft: false},
        {x: tilesize * 15, y: tilesize * 12, size: 6, alive: true, facingLeft: false}
    ];


    document.addEventListener("keydown", (event) => {
        if (event.key === " ") {
            event.preventDefault();
            //checagens para evitar disparos indesejados
            if(!isGamePaused && isGameStarted && !attackCooldown){
                const dx = mouseX - player.x;
                const dy = mouseY - player.y;
                const angle = Math.atan2(dy, dx);

                //cria o projetil com base no angulo 
                const newProjectile = {
                    x: player.x,
                    y: player.y,
                    size: projectileSize,

                    //velocidade
                    vx: Math.cos(angle) * projectileSpeed,
                    vy: Math.sin(angle) * projectileSpeed,
                    alive: true
                };

                projectiles.push(newProjectile);
                magicSound.play();

                attackCooldown = true;
                setTimeout(() => {
                    attackCooldown = false;
                }, 300);
            }
        }
            
    });


    function restartGame() {
        document.getElementById("victory-screen").classList.add("hidden");
        document.getElementById("gameover-screen").classList.add("hidden");

        currentMazeIndex = 0;
        maze = cloneMaze(mazes[currentMazeIndex]);
        score = 0;
        currentLives = maxLives;
        defeatCount = 0;
        updateLivesDisplay();
        updateDefeatDisplay();
        loadNPCsForCurrentMaze();
        resetPlayer();
        resetKeys();
        isGamePaused = false;
        isGameStarted = false;
        speed = 1.0;

        startGameWithTransition();
    }

    window.restartGame = restartGame;

    // Função que desenha todos os elementos na tela (canvas)
    function render(){
        ctx.fillStyle = "#120D23";
        ctx.clearRect(0, 0, cnv.width, cnv.height); // Limpa o canvas a cada frame

        // Essa parte desenha o labirinto
        for (let i = 0; i < maze.length; i++){
            for (let j = 0; j < maze[i].length; j++){
                if (maze[i][j] === 1){ // Se for parede (1)
                    ctx.fillStyle = "#3A4A7A";
                    ctx.fillRect(j * tilesize, i * tilesize, tilesize, tilesize);
                } else if (maze[i][j] === 2) { // Se for saída bloqueada (2)
                    ctx.fillStyle = "#FFD700";
                    ctx.fillRect(j * tilesize, i * tilesize, tilesize, tilesize);
                }
            }
        }

        // Desenha o player
        const imgSize = tilesize * 1.6;
        ctx.save(); //salva estado atual do canvas

        if (facingLeft) {
            ctx.translate(player.x + imgSize / 2, player.y - imgSize / 2);
            ctx.scale(-1, 1); //espelhando 
            ctx.drawImage(magoImg, 0, 0, imgSize, imgSize);
        } else {
            ctx.drawImage(magoImg, player.x - imgSize / 2, player.y - imgSize / 2, imgSize, imgSize);
        }

        ctx.restore();

        // Desenha NPCs
        npcs.forEach(npc => {
            if (npc.alive) {
                const imgSize = tilesize * 1.7;
                ctx.save();

                if (npc.facingLeft) {
                    ctx.translate(npc.x + imgSize / 2, npc.y - imgSize / 2);
                    ctx.scale(-1, 1);
                    ctx.drawImage(npcImg, 0, 0, imgSize, imgSize);
                } else {
                    ctx.drawImage(npcImg, npc.x - imgSize / 2, npc.y - imgSize / 2, imgSize, imgSize);
                }

                ctx.restore();
            }
        });

        //desenha os projeteis
        projectiles.forEach(P => {
            if (P.alive) {
                //desenha efeito
                ctx.beginPath();
                ctx.fillStyle = "rgba(0, 255, 255, 0.3)";
                ctx.arc(P.x - P.vx * 2, P.y - P.vy * 2, P.size * 2.0, 0, Math.PI * 2.5);
                ctx.fill();

                //efeito de pulsar
                const pulse = Math.sin(Date.now() / 100) * 2.5;
                ctx.beginPath();
                ctx.fillStyle = "#00FFFF";
                ctx.arc(P.x, P.y, P.size + pulse, 0, Math.PI * 2.5);
                ctx.fill();

                //imagem do projeil
                const projImg = new Image();
                projImg.src="imgs/poder.png";
                ctx.drawImage(projImg, P.x - P.size, P.y - P.size, P.size * 2.5, P.size * 2.5);
            }
        });

        if(showDamageEffect && damageEffectTimer > 0) {
            ctx.fillStyle = "rgba(255, 0, 0, 0.4)";
            ctx.fillRect(0, 0, cnv.width, cnv.height);
            damageEffectTimer--;
            if (damageEffectTimer <= 0) {
                showDamageEffect = false;
            }
        }

        // atualiza o placar no html
        scoreDisplay.innerHTML = `Inimigos derrotados: ${score} | Fase: ${currentMazeIndex + 1}`;
    }


    // O Loop principal do jogo. Chama update (lógica) e render (desenho)
    function loop(){
        if (!isGamePaused) { // Só roda se NÃO estiver pausado
            update();
            updateProjectiles();
        }
        render(); 
        requestAnimationFrame(loop,cnv); // Agenda a próxima chamada de loop
    }

    // INICIA O JOGO: Chama o loop pela primeira vez
    loadNPCsForCurrentMaze();
    startGameWithTransition();
}());