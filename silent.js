// Runs inside Mooted's page, so it can see what gets sent.
if (localStorage.getItem("Silent typing") === "yes") {
    const realSend = WebSocket.prototype.send;
    WebSocket.prototype.send = function (data) {
        try {
            const message = JSON.parse(data);
            if (message.type?.endsWith("typing") && message.active) return;
        } catch {
            // not JSON, so send as normal
        }
        return realSend.call(this, data);
    };
}