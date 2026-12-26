const MAX_BUFFER_SIZE = 100;
const telemetryBuffer = [];

function redactMessage(input) {
  return String(input ?? 'Unknown error')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .slice(0, 240);
}

export function recordTelemetryEvent(category, detail = '') {
  const entry = {
    at: new Date().toISOString(),
    category: String(category || 'info').slice(0, 40),
    detail: redactMessage(detail)
  };
  telemetryBuffer.push(entry);
  if (telemetryBuffer.length > MAX_BUFFER_SIZE) {
    telemetryBuffer.shift();
  }
  return entry;
}

export function getTelemetrySnapshot() {
  return telemetryBuffer.map((item) => ({ ...item }));
}