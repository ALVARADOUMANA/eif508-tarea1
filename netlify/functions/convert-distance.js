const {
  successResponse,
  errorResponse,
  handleOptions,
  parseConversionParams,
  round,
} = require("./utils/http");

// Factor de conversion de cada unidad a metros (unidad base).
const DISTANCE_TO_METERS = {
  metros: 1,
  kilometros: 1000,
  centimetros: 0.01,
  millas: 1609.344,
  yardas: 0.9144,
  pies: 0.3048,
  pulgadas: 0.0254,
};

exports.handler = async function (event) {
  if (event.httpMethod === "OPTIONS") {
    return handleOptions();
  }

  if (event.httpMethod !== "GET") {
    return errorResponse(
      405,
      "Metodo no permitido",
      "Este endpoint solo acepta solicitudes GET."
    );
  }

  const parsed = parseConversionParams(event, DISTANCE_TO_METERS);
  if (parsed.error) {
    return parsed.error;
  }

  const { value, from, to, originalFrom, originalTo } = parsed;

  const fromFactor = DISTANCE_TO_METERS[from];
  const toFactor = DISTANCE_TO_METERS[to];

  const meters = value * fromFactor;
  const rawResult = meters / toFactor;
  const result = round(rawResult);

  const conversionFactor = round(fromFactor / toFactor, 10);

  return successResponse({
    value,
    from: originalFrom,
    to: originalTo,
    result,
    formula: `value * ${conversionFactor}`,
  });
};
