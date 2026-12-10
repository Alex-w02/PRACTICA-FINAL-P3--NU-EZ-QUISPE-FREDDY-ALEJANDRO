# UniPerú — Directorio universitario

Prototipo de frontend en React que consulta universidades del Perú mediante la
[API pública de Hipolabs](https://universities.hipolabs.com/search?country=Peru).
No incluye backend propio.

## Ejecutar localmente

```bash
npm install
npm run dev
```

## Funcionalidad

- Consulta la API al cargar la página y presenta estados de carga, error y
  resultados vacíos.
- Si la API no está disponible, muestra temporalmente las 67 universidades del
  JSON local y permite reintentar la consulta.
- Filtra la lista al escribir, sin recargar la página.
- Renderiza las instituciones con `.map()`. Cada tarjeta tiene una `key`
  basada en el nombre y un dominio o URL de la universidad; React utiliza
  esa identidad para reconocer cada elemento cuando la lista se actualiza.
- La búsqueda considera nombre, país, región, dominio y sitio web.
- El diseño se adapta a pantallas móviles y de escritorio.

## Separación de responsabilidades

El frontend presenta los datos y gestiona la interacción de búsqueda. Un
backend puede centralizar reglas de negocio, seguridad y persistencia. Separar
ambas capas facilita mantenerlas y escalarlas de forma independiente. Para este
prototipo, el frontend consulta directamente la API externa pública, así que no
se implementa un backend propio.
