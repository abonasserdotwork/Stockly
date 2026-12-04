const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const express = require("express");
const { loginRateLimit } = require("../src/middlewares/rateLimit.middleware");

let server;

after(async () => {
    if (!server) return;

    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test("login requests are temporarily blocked after the per-IP limit", async () => {
    const app = express();
    app.post("/login", loginRateLimit, (_req, res) => res.status(200).end());
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));

    const address = server.address();
    const url = `http://127.0.0.1:${address.port}/login`;

    for (let attempt = 0; attempt < 10; attempt += 1) {
        const response = await fetch(url, { method: "POST" });
        assert.equal(response.status, 200);
    }

    const blockedResponse = await fetch(url, { method: "POST" });
    assert.equal(blockedResponse.status, 429);
    assert.ok(blockedResponse.headers.get("retry-after"));
    assert.equal((await blockedResponse.json()).code, "RATE_LIMITED");
});
