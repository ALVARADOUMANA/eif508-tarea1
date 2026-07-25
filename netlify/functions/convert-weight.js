const {
  successResponse,
  errorResponse,
  handleOptions,
  parseConversionParams,
  round,
} = require("./utils/http");

// Factor de conversion de cada unidad a kilogramos (unidad base).
const WEIGHT_TO_KG = {
  kilos: 1,
  gramos: 0.001,
  toneladas: 1000, // tonelada metrica
  libras: 0.45359237,
  onzas: 0.0283495231,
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

  const parsed = parseConversionParams(event, WEIGHT_TO_KG);
  if (parsed.error) {
    return parsed.error;
  }

  const { value, from, to, originalFrom, originalTo } = parsed;

  const fromFactor = WEIGHT_TO_KG[from];
  const toFactor = WEIGHT_TO_KG[to];

  const kilograms = value * fromFactor;
  const rawResult = kilograms / toFactor;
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
