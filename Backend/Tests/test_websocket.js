import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import http from "http";
import WebSocket from "ws";

import SocketSetup, {
    websocketRouter,
    User_List,
    single_calls,
    group_calls
} from "../websocket.js"

let server;
let port;
let clients = [];

function createClient() {
    return new Promise((resolve, reject) => {
        const ws = new WebSocket(`ws://localhost:${port}`);

        ws.on("open", () => {
            clients.push(ws);
            ws.messages = [];

            ws.on("message", data => {
                ws.messages.push(JSON.parse(data.toString()));
            });

            resolve(ws);
        });

        ws.on("error", reject);
    });
}

function send(ws, data) {
    ws.send(JSON.stringify(data));
}

async function waitForMessage(ws, type, timeout = 3000) {
    const start = Date.now();

    while (Date.now() - start < timeout) {
        const index = ws.messages.findIndex(msg => msg.type === type);

        if (index !== -1) {
            return ws.messages.splice(index, 1)[0];
        }

        await new Promise(resolve => setTimeout(resolve, 20));
    }

    throw new Error(`Timed out waiting for message: ${type}`);
}

before(async () => {
    const app = express();

    app.use("/ws", websocketRouter);

    server = http.createServer(app);
    SocketSetup(server);

    await new Promise(resolve => {
        server.listen(0, resolve);
    });

    port = server.address().port;
});

after(async () => {
    for (const ws of clients) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.close();
        }
    }

    await new Promise(resolve => setTimeout(resolve, 100));

    await new Promise(resolve => server.close(resolve));
});

// ------------------------------
// HTTP TESTS
// ------------------------------

test("Health endpoint should return ready", async () => {
    const response = await fetch(`http://localhost:${port}/ws/Health`);

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.status, "ready");
});

// ------------------------------
// USER REGISTRATION
// ------------------------------

test("Users should be registered successfully", async () => {
    const client = await createClient();

    send(client, {
        type: "addUser",
        id: "user1"
    });

    await new Promise(resolve => setTimeout(resolve, 100));

    assert.equal(User_List.has(client), true);
    assert.equal(User_List.get(client).id, "user1");
});

// ------------------------------
// SINGLE CALL TEST
// ------------------------------

test("Users should receive peers when joining a single call", async () => {
    const user1 = await createClient();
    const user2 = await createClient();

    send(user1, { type: "addUser", id: "user1" });
    send(user2, { type: "addUser", id: "user2" });

    await new Promise(resolve => setTimeout(resolve, 100));

    send(user1, {
        type: "joinCall",
        call_type: "single"
    });

    await waitForMessage(user1, "getPeers");

    send(user2, {
        type: "joinCall",
        call_type: "single"
    });

    const response1 = await waitForMessage(user1, "getPeers");
    const response2 = await waitForMessage(user2, "getPeers");

    assert.equal(response1.otherPeers.length, 2);
    assert.equal(response2.otherPeers.length, 2);

    assert.equal(single_calls.size, 2);
});

// ------------------------------
// OFFER / ANSWER TEST
// ------------------------------

test("Users should exchange offers and answers", async () => {
    const user1 = await createClient();
    const user2 = await createClient();

    send(user1, { type: "addUser", id: "offerUser1" });
    send(user2, { type: "addUser", id: "offerUser2" });

    await new Promise(resolve => setTimeout(resolve, 100));

    send(user1, {
        type: "sendOffer",
        target: "offerUser2",
        sender: "offerUser1",
        offer: { sdp: "fake-offer", type: "offer" }
    });

    const offer = await waitForMessage(user2, "receiveOffer");

    assert.equal(offer.sender, "offerUser1");
    assert.equal(offer.offer.sdp, "fake-offer");

    send(user2, {
        type: "sendAnswer",
        target: "offerUser1",
        sender: "offerUser2",
        answer: { sdp: "fake-answer", type: "answer" }
    });

    const answer = await waitForMessage(user1, "receiveAnswer");

    assert.equal(answer.sender, "offerUser2");
    assert.equal(answer.answer.sdp, "fake-answer");
});

// ------------------------------
// ICE CANDIDATE TEST
// ------------------------------

test("ICE candidates should be forwarded to the target user", async () => {
    const user1 = await createClient();
    const user2 = await createClient();

    send(user1, { type: "addUser", id: "iceUser1" });
    send(user2, { type: "addUser", id: "iceUser2" });

    await new Promise(resolve => setTimeout(resolve, 100));

    send(user1, {
        type: "sendCandidate",
        target: "iceUser2",
        sender: "iceUser1",
        candidate: { candidate: "fake-candidate" }
    });

    const response = await waitForMessage(user2, "receiveCandidate");

    assert.equal(response.sender, "iceUser1");
    assert.equal(response.candidate.candidate, "fake-candidate");
});

// ------------------------------
// MUTE TESTS
// ------------------------------

test("Mute events should be forwarded", async () => {
    const user1 = await createClient();
    const user2 = await createClient();

    send(user1, { type: "addUser", id: "muteUser1" });
    send(user2, { type: "addUser", id: "muteUser2" });

    await new Promise(resolve => setTimeout(resolve, 100));

    send(user1, {
        type: "onPeerMute",
        target: "muteUser2",
        mutedId: "muteUser1",
        mute: true
    });

    const audio = await waitForMessage(user2, "onPeerMute");

    assert.equal(audio.target, "muteUser1");
    assert.equal(audio.mute, true);

    send(user1, {
        type: "onPeerMuteVideo",
        target: "muteUser2",
        mutedId: "muteUser1",
        mute: true
    });

    const video = await waitForMessage(user2, "onPeerMuteVideo");

    assert.equal(video.target, "muteUser1");
    assert.equal(video.mute, true);
});

// ------------------------------
// GROUP CALL TEST
// ------------------------------

test("Users should join the same group room", async () => {
    const user1 = await createClient();
    const user2 = await createClient();

    send(user1, { type: "addUser", id: "groupUser1" });
    send(user2, { type: "addUser", id: "groupUser2" });

    await new Promise(resolve => setTimeout(resolve, 100));

    send(user1, {
        type: "joinCall",
        call_type: "group"
    });

    await waitForMessage(user1, "getPeers");

    send(user2, {
        type: "joinCall",
        call_type: "group"
    });

    const response1 = await waitForMessage(user1, "getPeers");
    const response2 = await waitForMessage(user2, "getPeers");

    assert.equal(response1.otherPeers.length, 2);
    assert.equal(response2.otherPeers.length, 2);

    assert.equal(group_calls.size, 1);
});

// ------------------------------
// DISCONNECTION TEST
// ------------------------------

test("Disconnected users should be removed", async () => {
    const client = await createClient();

    send(client, {
        type: "addUser",
        id: "disconnectUser"
    });

    await new Promise(resolve => setTimeout(resolve, 100));

    assert.equal(User_List.has(client), true);

    client.close();

    await new Promise(resolve => setTimeout(resolve, 200));

    assert.equal(User_List.has(client), false);
});
