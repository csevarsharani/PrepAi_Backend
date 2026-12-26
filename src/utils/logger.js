export function log(level, message, details = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...details,
  }
  const output = JSON.stringify(entry)
  if (level === 'error') console.error(output)
  else console.log(output)
}
