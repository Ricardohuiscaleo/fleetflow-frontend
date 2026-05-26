const WS = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080";

let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

export function createGpsSender(
  vehicleId: number,
  token: string,
  onStatus?: (status: string) => void,
) {
  let ws: WebSocket | null = null;
  let watchId: number | null = null;
  let stopped = false;

  function connect() {
    if (stopped) return;
    ws = new WebSocket(`${WS}/ws/gps?token=${token}`);

    ws.onopen = () => {
      onStatus?.("conectado");
      if (watchId === null) {
        watchId = navigator.geolocation.watchPosition(
          (pos) => {
            if (ws?.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({
                type: "position",
                vehicle_id: vehicleId,
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                speed: pos.coords.speed || 0,
                heading: pos.coords.heading || 0,
              }));
            }
          },
          (err) => {
            onStatus?.(`error GPS: ${err.code}`);
          },
          {
            enableHighAccuracy: true,
            maximumAge: 3000,
            timeout: 5000,
          },
        );
      }
    };

    ws.onclose = () => {
      onStatus?.("desconectado");
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws?.close();
    };
  }

  connect();

  return () => {
    stopped = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    ws?.close();
  };
}
