const http = require('http');
const fs = require('fs');
const path = require('path');
const players_path = path.join(__dirname, 'data', 'players.json');

const sendResponse = (res, statusCode, data, contentType = 'application/json') => {
    res.writeHead(statusCode, { 'Content-Type': contentType });
    res.end(typeof data == 'string' ? data : JSON.stringify(data));
};

const addPlayer = async (player) => {
    const data = await fs.promises.readFile(players_path, 'utf-8');
    const players = JSON.parse(data);

    const newId = players.length > 0 ? players[players.length - 1].id + 1 : 1;
    player.id = newId;
    player.created_at = new Date().toISOString();

    players.push(player);
    await fs.promises.writeFile(players_path, JSON.stringify(players, null, 2));
    return player;
};

const updatePlayer = async (player) => {
    const data = await fs.promises.readFile(players_path, 'utf-8');
    const players = JSON.parse(data);
    const index = players.findIndex(p => p.id == player.id);
    
    if (index !== -1) {
        players[index] = { ...players[index], ...player, updated_at: new Date().toISOString() };
        await fs.promises.writeFile(players_path, JSON.stringify(players, null, 2));
        return players[index];
    }
    return null;
};

const deletePlayer = async (id) => {
    const data = await fs.promises.readFile(players_path, 'utf-8');
    const players = JSON.parse(data || '[]');
    const index = players.findIndex(p => p.id == id);
    
    if (index !== -1) {
        const deletedPlayer = players.splice(index, 1)[0];
        await fs.promises.writeFile(players_path, JSON.stringify(players, null, 2));
        return deletedPlayer;
    }
    return null;
};

const server = http.createServer(async (req, res) => {
    if(req.url == '/api/players' && req.method == 'GET') {
        const data = await fs.promises.readFile(players_path, 'utf-8');
        const players = JSON.parse(data);
        sendResponse(res, 200, players);
    }
    else if(req.url.startsWith('/api/players/') && req.method == 'GET'){
        const playerID = req.url.split('/')[3];
        const data = await fs.promises.readFile(players_path, 'utf-8');
        const players = JSON.parse(data);
        const player = players.find(p => p.id == parseInt(playerID));

        if(player){
            sendResponse(res, 200, player);
        }else{
            sendResponse(res, 404, 'Player Not Found', 'text/plain');
        }
    }
    else if(req.url == '/api/players' && req.method == 'POST'){
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try{
                const newPlayer = JSON.parse(body);
                
                newPlayer.name = newPlayer.name || "";
                newPlayer.current_club = newPlayer.current_club || "";
                newPlayer.market_value = newPlayer.market_value || "";
                newPlayer.position = newPlayer.position || "";
                newPlayer.age = newPlayer.age || "";
                newPlayer.contract_until = newPlayer.contract_until || "";
                
                const addedPlayer = await addPlayer(newPlayer);
                sendResponse(res, 201, addedPlayer);
            }catch(error){
                sendResponse(res, 400, 'Invalid JSON', 'text/plain');
            }
        });
    }
    else if(req.url.startsWith('/api/players/') && req.method == 'PUT') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', async () => {
            try {
                const playerID = req.url.split('/')[3];
                const updatedData = JSON.parse(body);
                updatedData.id = parseInt(playerID);
                const result = await updatePlayer(updatedData);
                if (result) {
                    sendResponse(res, 200, result);
                } else {
                    sendResponse(res, 404, 'Player Not Found', 'text/plain');
                }
            } catch (error) {
                sendResponse(res, 400, 'Invalid JSON', 'text/plain');
            }
        });
    }
    else if(req.url.startsWith('/api/players/') && req.method == 'DELETE') {
        (async () => {
            const playerID = req.url.split('/')[3];
            const result = await deletePlayer(parseInt(playerID));
            if (result) {
                sendResponse(res, 200, result);
            } else {
                sendResponse(res, 404, 'Player Not Found', 'text/plain');
            }
        })();
    }
    else {
        sendResponse(res, 404, 'Not Found', 'text/plain');
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log('[*] Football Transfer API live on http://127.0.0.1:3000');
    console.log('Available endpoints:');
    console.log('  GET    /api/players');
    console.log('  GET    /api/players/:id');
    console.log('  POST   /api/players');
    console.log('  PUT    /api/players/:id');
    console.log('  DELETE /api/players/:id');
});