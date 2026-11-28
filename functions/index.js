const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");

initializeApp({
  databaseURL: "https://riscai-default-rtdb.firebaseio.com"
});

const db = getDatabase();
const EMPTY_ROOM_TTL_MS = 10 * 60 * 1000;

// Executa a cada minuto no servidor, mesmo que nenhum jogador esteja online.
exports.cleanupAbandonedRooms = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: "America/Manaus",
    region: "southamerica-east1"
  },
  async () => {
    const [metadataSnap, presenceSnap] = await Promise.all([
      db.ref("roomMetadata").get(),
      db.ref("roomPresence").get()
    ]);

    if (!metadataSnap.exists()) return;

    const metadata = metadataSnap.val() || {};
    const presence = presenceSnap.val() || {};
    const now = Date.now();
    const updates = {};

    for (const [code, metaValue] of Object.entries(metadata)) {
      const meta = metaValue || {};
      const roomSnap = await db.ref("rooms/" + code).get();

      // Remove metadados órfãos caso a sala já não exista.
      if (!roomSnap.exists()) {
        updates["roomMetadata/" + code] = null;
        updates["roomPresence/" + code] = null;
        updates["liveDrawings/" + code] = null;
        continue;
      }

      const connectedPlayers = Object.keys(presence[code] || {});

      // Havendo alguém conectado, zera a contagem de abandono.
      if (connectedPlayers.length > 0) {
        if (meta.emptySince) {
          updates["roomMetadata/" + code + "/emptySince"] = null;
        }
        continue;
      }

      // Marca o primeiro instante em que o servidor encontra a sala vazia.
      const emptySince = Number(meta.emptySince) || now;
      if (!meta.emptySince) {
        updates["roomMetadata/" + code + "/emptySince"] = emptySince;
        continue;
      }

      // Só apaga depois de 10 minutos completos sem jogadores conectados.
      if (now - emptySince >= EMPTY_ROOM_TTL_MS) {
        updates["rooms/" + code] = null;
        updates["roomMetadata/" + code] = null;
        updates["roomPresence/" + code] = null;
        updates["liveDrawings/" + code] = null;
      }
    }

    if (Object.keys(updates).length > 0) {
      await db.ref().update(updates);
      console.log("Limpeza automática concluída:", Object.keys(updates).length, "caminhos atualizados.");
    }
  }
);
