/**
 * realtime.js
 * Attaches Socket.io to the HTTP server and broadcasts live queue updates
 * every 10 seconds. The client-side listener (injected by server.js into
 * the patient-queue page) updates the "Auto-refresh in 10s" countdown and
 * re-renders stat counters without a full page reload.
 */

const { Server } = require("socket.io");

function attach(httpServer, db) {
  const io = new Server(httpServer, {
    cors: { origin: "*" }
  });

  io.on("connection", (socket) => {
    // Send current queue immediately on connect
    socket.emit("queue:update", buildPayload(db));

    // Acknowledge client ping (keeps connection alive)
    socket.on("ping", () => socket.emit("pong"));
  });

  // Broadcast updated queue every 10 seconds
  const interval = setInterval(() => {
    io.emit("queue:update", buildPayload(db));
  }, 10000);

  // Clean up interval if server shuts down
  httpServer.on("close", () => clearInterval(interval));

  return io;
}

function buildPayload(db) {
  const queue = db.getQueue();
  return {
    timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    totalInQueue: queue.length,
    critical: queue.filter(p => p.riskLevel === "critical").length,
    urgent: queue.filter(p => p.riskLevel === "urgent").length,
    stable: queue.filter(p => p.riskLevel === "stable").length,
    avgWaitMinutes: queue.length
      ? Math.round(queue.reduce((s, p) => s + p.waitMinutes, 0) / queue.length)
      : 0,
  };
}

// Client-side script tag injected into the Patient Queue page
function clientScript() {
  return `
<script src="/socket.io/socket.io.js"></script>
<script>
(function(){
  var socket = io();
  var countdown = 10;
  var countEl = document.getElementById('rt-countdown');
  var statsEl = document.getElementById('rt-stats');

  function tick() {
    countdown--;
    if (countEl) countEl.textContent = 'Auto-refresh in ' + countdown + 's';
    if (countdown <= 0) countdown = 10;
  }
  setInterval(tick, 1000);

  socket.on('queue:update', function(data) {
    countdown = 10;
    if (countEl) countEl.textContent = 'Updated at ' + data.timestamp;
    if (statsEl) {
      statsEl.innerHTML =
        '<span style="color:var(--red);font-weight:700;">' + data.critical + ' Critical</span> · ' +
        '<span style="color:var(--orange);font-weight:700;">' + data.urgent + ' Urgent</span> · ' +
        '<span style="color:var(--green);font-weight:700;">' + data.stable + ' Stable</span> · ' +
        '<span>Avg wait: <strong>' + data.avgWaitMinutes + ' min</strong></span>';
    }
    setTimeout(function(){ if(countEl) countEl.textContent = 'Auto-refresh in 10s'; }, 2000);
  });

  socket.on('connect_error', function(){
    if (countEl) countEl.textContent = 'Live updates unavailable';
  });
})();
</script>`;
}

module.exports = { attach, clientScript };
