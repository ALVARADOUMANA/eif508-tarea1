# Unit Converter API (Netlify Functions)

API REST para conversion de unidades de **distancia**, **temperatura** y **peso**,
implementada como funciones serverless independientes para Netlify Functions.

## Estructura del proyecto

```
eif508-tarea1/
├── netlify.toml                     # Config de Netlify + redirects /api/*
├── package.json
├── public/
│   └── index.html                   # Pagina de inicio (publish dir)
└── netlify/
    └── functions/
        ├── convert-distance.js      # GET /api/convert-distance
        ├── convert-temperature.js   # GET /api/convert-temperature
        ├── convert-weight.js        # GET /api/convert-weight
        └── utils/
            └── http.js              # Helpers compartidos (respuestas, validacion)
```

Cada endpoint es una **funcion serverless independiente** (un archivo por endpoint
dentro de `netlify/functions`). El archivo `utils/http.js` solo contiene helpers
puros (construccion de respuestas JSON y validacion de parametros); no es un
endpoint en si mismo.

## Unidades soportadas

| Categoria    | Unidades aceptadas (parametro `from` / `to`)                          |
|--------------|-------------------------------------------------------------------------|
| Distancia    | `metros`, `kilometros`, `centimetros`, `millas`, `yardas`, `pies`, `pulgadas` |
| Temperatura  | `celsius`, `kelvin`, `fahrenheit`                                       |
| Peso         | `kilos`, `gramos`, `toneladas`, `libras`, `onzas`                       |

Los nombres de unidad no distinguen mayusculas/minusculas y toleran tildes
(por ejemplo `Kilómetros` y `kilometros` son equivalentes).

## Endpoints

```
GET /api/convert-distance?value=5&from=kilometros&to=millas
GET /api/convert-temperature?value=100&from=celsius&to=fahrenheit
GET /api/convert-weight?value=10&from=kilos&to=libras
```

### Respuesta exitosa

```json
{
  "success": true,
  "data": {
    "value": 5,
    "from": "kilometros",
    "to": "millas",
    "result": 3.106856,
    "formula": "value * 0.6213712"
  }
}
```

### Respuesta de error

```json
{
  "success": false,
  "error": "Unidad no valida",
  "message": "La unidad 'kilometro' no esta soportada."
}
```

Codigos de error usados:
- `400` — parametros faltantes, valor no numerico, o unidad no soportada.
- `405` — metodo HTTP distinto de GET.

## Ejecutar en local

Requiere [Netlify CLI](https://docs.netlify.com/cli/get-started/):

```bash
npm install
npx netlify dev
```

Esto levanta el sitio en `http://localhost:8888` con las funciones disponibles en:

```
http://localhost:8888/api/convert-distance?value=5&from=kilometros&to=millas
http://localhost:8888/api/convert-temperature?value=25&from=celsius&to=fahrenheit
http://localhost:8888/api/convert-weight?value=50&from=kilos&to=libras
```

## Desplegar en Netlify

1. Sube este proyecto a un repositorio Git (GitHub, GitLab, etc.).
2. En Netlify, crea un nuevo sitio "Import from Git" y selecciona el repositorio.
3. Netlify detectara automaticamente `netlify.toml` (functions dir = `netlify/functions`,
   publish dir = `public`). No se requiere build command.
4. Al finalizar el despliegue, tus endpoints quedaran disponibles en:

```
https://tu-app.netlify.app/api/convert-distance?value=5&from=kilometros&to=millas
https://tu-app.netlify.app/api/convert-distance?value=100&from=metros&to=pies
https://tu-app.netlify.app/api/convert-temperature?value=25&from=celsius&to=fahrenheit
https://tu-app.netlify.app/api/convert-temperature?value=300&from=kelvin&to=celsius
https://tu-app.netlify.app/api/convert-weight?value=50&from=kilos&to=libras
https://tu-app.netlify.app/api/convert-weight?value=1000&from=gramos&to=kilos
```

Alternativamente puedes desplegar directo desde CLI con `npx netlify deploy --prod`.

## Notas de implementacion

- Cada funcion convierte primero al valor a una **unidad base** (metros para
  distancia, celsius para temperatura, kilogramos para peso) y luego a la
  unidad destino, evitando tablas de conversion cruzada N x N.
- Los resultados se redondean a 6 decimales para evitar ruido de coma flotante.
- Se incluyen cabeceras CORS (`Access-Control-Allow-Origin: *`) y manejo de
  `OPTIONS` para permitir llamadas desde el navegador.
- La temperatura valida que el valor no este por debajo del cero absoluto
  (-273.15 °C / 0 K / -459.67 °F).
