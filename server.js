// server.js
const port = process.env.PORT || 10000;
const io = require('socket.io')(port, {
    cors: { origin: "*" }
});

let waitingPlayer = null;

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('findMatch', (peerId) => {
        if (waitingPlayer) {
            const player1 = waitingPlayer;
            const player2 = { socket, peerId };

            player1.socket.emit('matchFound', { color: 'w', role: 'host' });
            player2.socket.emit('matchFound', { color: 'b', role: 'joiner', hostPeerId: player1.peerId });

            waitingPlayer = null; // Clear queue
        } else {
            waitingPlayer = { socket, peerId };
            socket.emit('waiting');
        }
    });

    socket.on('disconnect', () => {
        if (waitingPlayer && waitingPlayer.socket.id === socket.id) {
            waitingPlayer = null;
        }
    });
});

console.log(`Matchmaking server running on port ${port}`);