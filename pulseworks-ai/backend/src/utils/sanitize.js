// Allow only plain JSON data. Remove MongoDB operator keys and dotted keys recursively.
function sanitizeObject(value) {
  if (Array.isArray(value)) return value.map(sanitizeObject);
  if (value && typeof value === "object") {
    const clean = {};
    for (const [key, item] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".") || key === "__proto__" || key === "prototype" || key === "constructor") {
        continue;
      }
      clean[key] = sanitizeObject(item);
    }
    return clean;
  }
  if (typeof value === "string") return value.replace(/\u0000/g, "").trim();
  return value;
}

function sanitizeBody(req, res, next) {
  if (req.body && typeof req.body === "object") req.body = sanitizeObject(req.body);
  next();
}

module.exports = { sanitizeObject, sanitizeBody };
