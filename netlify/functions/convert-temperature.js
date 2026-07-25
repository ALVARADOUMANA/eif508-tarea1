const {
  successResponse,
  errorResponse,
  handleOptions,
  parseConversionParams,
  round,
} = require("./utils/http");

// Las unidades de temperatura no tienen un factor lineal comun (salvo Kelvin),
// asi que solo se usa este objeto para validar que la unidad exista.
const TEMPERATURE_UNITS = {
  celsius: true,
  kelvin: true,
  fahrenheit: true,
};

// Convierte cualquier unidad a Celsius (unidad base intermedia).
function toCelsius(value, unit) {
  switch (unit) {
    case "celsius":
      return value;
    case "kelvin":
      return value - 273.15;
    case "fahrenheit":
      return ((value - 32) * 5) / 9;
    default:
      throw new Error(`Unidad desconocida: ${unit}`);
  }
}

// Convierte de Celsius a la unidad destino.
function fromCelsius(celsius, unit) {
  switch (unit) {
    case "celsius":
      return celsius;
    case "kelvin":
      return celsius + 273.15;
    case "fahrenheit":
      return (celsius * 9) / 5 + 32;
    default:
      throw new Error(`Unidad desconocida: ${unit}`);
  }
}

// Formula legible para cada combinacion from -> to.
const FORMULAS = {
  "celsius-celsius": "value",
  "celsius-kelvin": "value + 273.15",
  "celsius-fahrenheit": "(value * 9/5) + 32",
  "kelvin-kelvin": "value",
  "kelvin-celsius": "value - 273.15",
  "kelvin-fahrenheit": "(value - 273.15) * 9/5 + 32",
  "fahrenheit-fahrenheit": "value",
  "fahrenheit-celsius": "(value - 32) * 5/9",
  "fahrenheit-kelvin": "(value - 32) * 5/9 + 273.15",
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

  const parsed = parseConversionParams(event, TEMPERATURE_UNITS);
  if (parsed.error) {
    return parsed.error;
  }

  const { value, from, to, originalFrom, originalTo } = parsed;

  // Validacion adicional: temperaturas por debajo del cero absoluto no existen.
  const celsiusValue = toCelsius(value, from);
  if (celsiusValue < -273.15) {
    return errorResponse(
      400,
      "Valor no valido",
      "La temperatura proporcionada esta por debajo del cero absoluto."
    );
  }

  const rawResult = fromCelsius(celsiusValue, to);
  const result = round(rawResult);

  return successResponse({
    value,
    from: originalFrom,
    to: originalTo,
    result,
    formula: FORMULAS[`${from}-${to}`],
  });
};
