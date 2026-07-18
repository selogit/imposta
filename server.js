const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Obiekt przechowujący stan wszystkich pokojów
const rooms = {}; 

const fs = require('fs'); // Importujemy wbudowany moduł systemu plików

let wordPairs = [];

function loadWords() {
    try {
        // Budujemy bezpieczną ścieżkę do pliku words.json w tym samym folderze
        const filePath = path.join(__dirname, 'words.json');
        
        // Czytamy zawartość pliku (jako tekst w formacie utf8)
        const data = fs.readFileSync(filePath, 'utf8');
        
        // Zamieniamy tekst (JSON) na tablicę obiektów JavaScript
        wordPairs = JSON.parse(data);
        
        console.log(`✅ Pomyślnie załadowano ${wordPairs.length} par haseł z pliku JSON.`);
    } catch (err) {
        console.error("❌ BŁĄD podczas wczytywania words.json:");
        if (err.code === 'ENOENT') {
            console.error("Plik words.json nie istnieje w głównym folderze!");
        } else {
            console.error("Błąd składni w pliku JSON (sprawdź przecinki i cudzysłowy):", err.message);
        }
        
        // Zapasowe hasła na wypadek awarii, żeby serwer się nie wywalił
        wordPairs = [
            { normal: "Awaria", impostor: "Systemu" }
        ];
    }
}

// Wywołujemy funkcję wczytującą od razu przy starcie serwera
loadWords();

io.on('connection', (socket) => {
    // 1. TWORZENIE POKOJU
    socket.on('createRoom', ({ playerName, hasHint }) => {
        const roomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
        socket.join(roomCode);
        
        rooms[roomCode] = {
            hostId: socket.id,
            players: [{ id: socket.id, name: playerName, role: 'host' }],
            gameStarted: false,
            //impostorCount: impostorCount,
            hasHint: hasHint
        };

        socket.emit('roomCreated', { roomCode, players: rooms[roomCode].players });
    });

    // 2. DOŁĄCZANIE DO POKOJU
    socket.on('joinRoom', ({ roomCode, playerName }) => {
        const room = rooms[roomCode];
        if (room && !room.gameStarted) {
            // --- SPRAWDZANIE NICKU ---
            // Używamy .toLowerCase(), żeby "Adam" i "adam" byli traktowani tak samo
            const nameExists = room.players.some(p => p.name.toLowerCase() === playerName.toLowerCase());

            if (nameExists) {
                return socket.emit('error', 'Istnieje już gracz o takim nicku! Wybierz inny.');
            }
            // -------------------------

            socket.join(roomCode);
            room.players.push({ id: socket.id, name: playerName, role: 'player' });

            // WYSYŁAMY POTWIERDZENIE DO GRACZA, KTÓRY DOŁĄCZYŁ
            // Przesyłamy kod pokoju i aktualną listę graczy
            socket.emit('roomJoined', { 
                roomCode: roomCode, 
                players: room.players 
            });
            
            // Powiadom wszystkich w pokoju o nowym graczu
            io.to(roomCode).emit('updatePlayerList', room.players);
        } else {
            socket.emit('error', 'Pokój nie istnieje lub gra już trwa.');
        }
    });

    socket.on('startGame', ({ roomCode, showHint }) => {
        const room = rooms[roomCode];
        
        if (room && room.hostId === socket.id) {
            // SPRAWDZAMY LICZBĘ GRACZY
            if (room.players.length < 3) {
                // Wysyłamy informację zwrotną tylko do hosta
                socket.emit('error', "Potrzeba co najmniej 3 graczy, aby rozpocząć!");
                return; // Przerywamy funkcję, gra nie ruszy
            }
            // KLUCZOWE: Pełny reset przed nowym rozdaniem
            room.votes = {}; 
            room.players.forEach(p => {
                p.clue = null;    // Dla starej wersji
                p.clues = [];     // Dla wersji z historią
                p.isImpostor = false; 
            });

            // 1. Losowanie nowej pary słów (dodaj bazę haseł tutaj!)
            const wordPair = getRandomWordPair(); 

            // 2. Losowanie impostora
            const impostorIndex = Math.floor(Math.random() * room.players.length);

            // 3. Rozsyłanie haseł
            room.players.forEach((player, index) => {
                player.isImpostor = (index === impostorIndex);

                let word;
                if (player.isImpostor) {
                    word = showHint ? wordPair.impostor : "???";
                } else {
                    word = wordPair.normal;
                }
                
                io.to(player.id).emit('receiveWord', { 
                    word: word, 
                    isImpostor: player.isImpostor 
                });
            });

            // 4. Sygnał startu (ukryje lobby i napisy czekania)
            io.to(roomCode).emit('gameStarted');
        }
    });

    socket.on('submitClue', ({ roomCode, clue }) => {
        console.log(`--- PRÓBA ODEBRANIA SKOJARZENIA ---`);
        console.log(`Pokój: ${roomCode}, Skojarzenie: ${clue}, SocketID: ${socket.id}`);

        const room = rooms[roomCode];
        if (!room) {
            console.log(`BŁĄD: Pokój ${roomCode} nie istnieje na serwerze!`);
            return;
        }

        const player = room.players.find(p => p.id === socket.id);
        if (!player) {
            console.log(`BŁĄD: Nie znaleziono gracza o ID ${socket.id} w pokoju ${roomCode}`);
            return;
        }

        player.clues.push(clue);

        // Sprawdzamy, czy wszyscy podali TYLE SAMO skojarzeń (tę samą rundę)
        const currentRound = player.clues.length;
        const allFinishedRound = room.players.every(p => p.clues.length === currentRound);

        if (allFinishedRound) {
            // Wysyłamy wszystkich graczy (z ich całymi tablicami clues)
            console.log(`WSZYSCY GOTOWI! Wysyłam sygnał displayCluesAndVote`);
            io.to(roomCode).emit('displayCluesAndVote', room.players);
        } else {
            socket.emit('waitingForOthers');
        }
    });
    
    socket.on('startVoting', (roomCode) => {
        const room = rooms[roomCode];
        if (room && room.hostId === socket.id) {
            room.votes = {}; // Resetujemy głosy: { id_gracza: id_na_kogo_glosuje }
            io.to(roomCode).emit('votingStarted', room.players);
        }
    });

    socket.on('submitVote', ({ roomCode, targetId }) => {
        const room = rooms[roomCode];
        if (!room) return;

        // Inicjalizacja obiektu głosów, jeśli nie istnieje
        if (!room.votes) room.votes = {};

        // Zapisujemy głos (socket.id to głosujący, targetId to wybrany gracz lub 'skip')
        room.votes[socket.id] = targetId;

        const totalPlayers = room.players.length;
        const votesCast = Object.keys(room.votes).length;

        console.log(`Głos oddany w pokoju ${roomCode}. Postęp: ${votesCast}/${totalPlayers}`);

        // Jeśli wszyscy oddali głosy, podliczamy
        if (votesCast === totalPlayers) {
            const counts = {}; // { id_gracza: liczba_głosów }
            
            // Zliczamy głosy
            Object.values(room.votes).forEach(id => {
                if (id !== 'skip') {
                    counts[id] = (counts[id] || 0) + 1;
                }
            });

            // Próg > 50%
            const threshold = Math.floor(totalPlayers / 2) + 1;
            let eliminatedId = null;

            // Szukamy, czy ktoś przekroczył próg (ignorujemy 'skip')
            for (const [id, count] of Object.entries(counts)) {
                if (count >= threshold) {
                    eliminatedId = id;
                    break;
                }
            }

            let resultMessage = "";
            let isImpostorEliminated = false;

            if (eliminatedId) {
                // SCENARIUSZ A: Ktoś odpada (tak jak do tej pory)
                const eliminatedPlayer = room.players.find(p => p.id === eliminatedId);
                const isImpostor = eliminatedPlayer.isImpostor;

                io.to(roomCode).emit('votingFinished', {
                    success: true,
                    message: `Gracz ${eliminatedPlayer.name} został wyeliminowany! ${isImpostor ? "To był Impostor!" : "Był niewinny!"}`,
                    isImpostor: isImpostor
                });
            }
            else {
                // SCENARIUSZ B: Nikt nie odpada -> Nowa tura skojarzeń!
                room.votes = {}; // Czyścimy głosy

                // 2. Wysyłamy sygnał do nowej tury
                io.to(roomCode).emit('continueGame', {
                    message: "Brak większości głosów (>50%). Podajcie kolejne skojarzenie, aby doprecyzować."
                });
            }
        }
    });

});

function getRandomWordPair() {
    const randomIndex = Math.floor(Math.random() * wordPairs.length);
    return wordPairs[randomIndex];
}

function calculateResults(room) {
    const counts = {};
    const totalPlayers = room.players.length;
    const threshold = Math.floor(totalPlayers / 2) + 1; // Więcej niż 50%

    // Zliczanie głosów
    Object.values(room.votes).forEach(id => {
        counts[id] = (counts[id] || 0) + 1;
    });

    // Sprawdzanie czy ktoś przekroczył próg
    for (const [id, count] of Object.entries(counts)) {
        if (id !== 'skip' && count >= threshold) {
            // Znaleziono winnego!
            const playerIndex = room.players.findIndex(p => p.id === id);
            // Tu logika sprawdzająca czy to był impostor (musisz mieć to zapisaną rolę w room.players)
            return { eliminated: id, voteDetails: counts }; 
        }
    }

    return { eliminated: null, reason: "Brak większości głosów", voteDetails: counts };
}

server.listen(3000, () => console.log('Serwer: http://localhost:3000'));