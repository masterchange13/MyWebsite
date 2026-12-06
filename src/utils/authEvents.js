let handler
let managementHandler
export function onSessionExpired(callback) { handler = callback }
export function notifySessionExpired() { handler?.() }
export function onManagementDenied(callback) { managementHandler = callback }
export function notifyManagementDenied() { managementHandler?.() }
