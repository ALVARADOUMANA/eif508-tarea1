// Utilidades compartidas para las funciones serverless de conversion.

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function successResponse(data) {
  return {
    statusCode: 200,
    headers: HEADERS,
    body: JSON.stringify(
      {
        success: true,
        data,
      },
      null,
      2
    ),
  };
}

function errorResponse(statusCode, error, message) {
  return {
    statusCode,
    headers: HEADERS,
    body: JSON.stringify(
      {
        success: false,
        error,
        message,
      },
      null,
      2
    ),
  };
}

// Maneja preflight CORS (OPTIONS)
function handleOptions() {
  return {
    statusCode: 204,
    headers: HEADERS,
    body: "",
  };
}

// Normaliza un string: minusculas, sin espacios extra, sin tildes.
function normalize(str) {
  if (typeof str !== "string") return "";
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // elimina acentos (kilómetros -> kilometros)
}

// Valida y extrae value/from/to de los query params de un evento de Netlify.
// unitsMap: objeto { unidad: factorOFn } usado para validar que from/to existan.
function parseConversionParams(event, unitsMap) {
  const params = event.queryStringParameters || {};
  const { value, from, to } = params;

  if (value === undefined || from === undefined || to === undefined) {
    return {
      error: errorResponse(
        400,
        "Parametros faltantes",
        "Debe proporcionar los parametros 'value', 'from' y 'to' en la query string."
      ),
    };
  }

  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) {
    return {
      error: errorResponse(
        400,
        "Valor no valido",
        `El valor '${value}' no es un numero valido.`
      ),
    };
  }

  const fromKey = normalize(from);
  const toKey = normalize(to);

  if (!Object.prototype.hasOwnProperty.call(unitsMap, fromKey)) {
    return {
      error: errorResponse(
        400,
        "Unidad no valida",
        `La unidad '${from}' no esta soportada.`
      ),
    };
  }

  if (!Object.prototype.hasOwnProperty.call(unitsMap, toKey)) {
    return {
      error: errorResponse(
        400,
        "Unidad no valida",
        `La unidad '${to}' no esta soportada.`
      ),
    };
  }

  return {
    value: numericValue,
    from: fromKey,
    to: toKey,
    originalFrom: from,
    originalTo: to,
  };
}

// Redondea a un numero razonable de decimales sin arrastrar errores de coma flotante.
function round(num, decimals = 6) {
  const factor = 10 ** decimals;
  return Math.round((num + Number.EPSILON) * factor) / factor;
}

module.exports = {
  successResponse,
  errorResponse,
  handleOptions,
  normalize,
  parseConversionParams,
  round,
};
