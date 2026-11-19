let handler
export function onSessionExpired(callback) { handler = callback }
export function notifySessionExpired() { handler?.() }
