---
title: ¿Son seguras las herramientas PDF en línea? Lista práctica
description: Aprenda a saber si una herramienta PDF en línea protege su archivo: dónde se procesa, qué se sube, qué se conserva y qué comprobar antes de usarla.
image: /blog/are-online-pdf-tools-safe/workspace-es.webp
---
Los PDF suelen contener justo lo que nunca publicaría: contratos, formularios de impuestos, nóminas, informes médicos, escaneos de un documento de identidad. Por eso «¿es segura esta herramienta PDF en línea?» es una buena pregunta antes de soltar un archivo en cualquier sitio web. La respuesta honesta es que depende de cómo funcione la herramienta, y casi todo se puede comprobar en un par de minutos.

Esta guía explica la distinción que más importa, le da una lista que puede aplicar a cualquier sitio de PDF y muestra, como ejemplo, cómo trata PDF NOVA los archivos. Nosotros hacemos PDF NOVA, así que lea esa parte sabiendo quién la escribió; la lista se sostiene por sí sola.

## La pregunta clave: ¿dónde se procesa el archivo?

Una herramienta PDF en línea hace el trabajo en uno de dos lugares.

- **En su navegador.** El sitio web envía a su navegador un programa, y el navegador abre, edita o convierte el archivo en su propio ordenador o teléfono. El archivo no tiene por qué salir de su dispositivo. Es el modelo más seguro, porque no hay una copia en el servidor de otra persona que pueda filtrarse, perderse o conservarse.
- **En un servidor.** El archivo se sube por internet, se procesa en las máquinas de la empresa y el resultado se le devuelve. Algunos trabajos lo necesitan de verdad, por ejemplo convertir con fidelidad archivos de Word o Excel, o ejecutar un modelo de IA. No es inseguro por definición, pero ahora confía su documento a una empresa.

Ninguno de los dos es incorrecto. Lo incorrecto es no saber cuál está usando. Una herramienta de confianza se lo dice antes de subir nada.

## Lista para evaluar cualquier herramienta PDF en línea

1. **¿Dice dónde se procesa?** Busque en la página de la herramienta y en la política de privacidad frases claras como «se ejecuta en su navegador» o «se sube a nuestro servidor». Las promesas vagas como «100 % seguro» no dicen nada.
2. **¿Le avisa antes de subir?** Una herramienta basada en servidor debe decirlo antes de que el archivo salga de su navegador, no solo en la letra pequeña.
3. **¿Cuánto tiempo se conservan los archivos subidos?** Busque una respuesta concreta: se eliminan al devolver el resultado, se eliminan tras un número fijo de horas o se conservan hasta que usted los borre. «Podemos conservar los archivos» es una señal de alerta.
4. **¿Está cifrada la conexión?** La dirección debe empezar por https y el navegador no debe mostrar ninguna advertencia de seguridad. Esto protege el archivo durante el envío, pero no dice nada de lo que ocurre después de llegar.
5. **¿Es específica la política de privacidad?** Debe nombrar los proveedores que usa, los datos que recoge y cuánto tiempo los conserva. Una política que valdría para cualquier sitio web no sirve.
6. **¿Dice que sus documentos no se usan para entrenar modelos de IA?** Importa sobre todo en las funciones de IA. Busque la declaración y qué se envía exactamente.
7. **¿Hace falta una cuenta?** Las herramientas que funcionan sin una recogen menos datos sobre usted. Compruebe también si la herramienta pide más permisos de los que la tarea necesita.
8. **¿Quién está detrás?** ¿Hay una página «Acerca de», una dirección de contacto y una empresa o persona real tras el servicio? Los sitios anónimos sin datos de contacto son un riesgo.
9. **¿Se comporta como un sitio web normal?** Desconfíe de los sitios que le obligan a instalar un programa, muestran muchos botones de descarga engañosos o piden datos de pago para una tarea sencilla.

También puede comprobar usted mismo el punto 1. Abra la herramienta y deje que la página se cargue; después ponga el dispositivo en modo avión (o desconéctese de la red) e intente procesar un archivo. Una herramienta realmente local seguirá funcionando normalmente, porque todo lo que necesita ya está en la página. Una herramienta basada en servidor fallará. Es una prueba aproximada, no una demostración, pero resulta reveladora. Las herramientas para desarrolladores de su navegador (la pestaña Red) muestran exactamente qué solicitudes se envían, si se siente cómodo usándolas.

## Cómo trata PDF NOVA sus archivos

Esto es lo que PDF NOVA declara en su [Política de privacidad](/privacy) y en su [página Acerca de](/about), para que pueda compararlo con la lista.

![La página Todas las herramientas de PDF NOVA, con la lista de herramientas PDF disponibles](/blog/are-online-pdf-tools-safe/start-es.webp "La página Todas las herramientas, donde aparece cada herramienta")

En el momento de escribir esto, 39 de las 49 herramientas del sitio procesan los archivos en el navegador y 10 usan un servidor. Los grupos son estos:

- **Herramientas en el navegador.** Herramientas como Unir, Dividir, Comprimir, OCR, editar y proteger un PDF se ejecutan por completo en su navegador. Según la política de privacidad, el archivo no se sube. Para que pueda recuperar su trabajo tras actualizar la página, el PDF abierto y su última versión guardada se conservan en el almacenamiento propio de su navegador (IndexedDB) hasta 24 horas, y se eliminan cuando elige Cerrar documento.
- **Herramientas con servidor.** Algunas conversiones de Office (de Word, Excel y PowerPoint a PDF y viceversa) necesitan un servidor. La política dice que el archivo que elige se sube por HTTPS al servidor de conversión de PDF NOVA o, en algunos formatos, a un proveedor de conversión, y se elimina después de devolver el resultado. Cada herramienta avisa antes de la subida de que el archivo saldrá de su navegador.
- **Herramientas de IA.** El texto se extrae en su navegador y solo ese texto, no el archivo PDF, se envía a través de PDF NOVA a un proveedor de IA (que las páginas de las herramientas nombran como Groq) para responder a su solicitud. PDF NOVA declara que no conserva el texto, las preguntas ni las respuestas, y que el proveedor aplica sus propias condiciones.
- **Sin cuenta** para las herramientas locales. La política afirma que, sin una cuenta, PDF NOVA no guarda en sus servidores ningún dato personal suyo; las cuentas son opcionales.
- **Sin venta de datos y sin entrenamiento de IA.** Ambas páginas declaran que los datos personales no se venden y que los documentos no se usan para entrenar modelos de IA.
- **Publicidad.** El plan gratuito del sitio puede mostrar anuncios de Google AdSense. La política dice que las solicitudes de anuncios nunca incluyen sus documentos y que los planes de pago no ven anuncios.
- **Estadísticas.** El sitio cuenta las visitas a páginas y las tareas completadas (nombre de la herramienta y éxito) sin cookies y sin nada sobre sus archivos, y no registra nada si su navegador envía Global Privacy Control o No rastrear.

Aquí tiene una herramienta del navegador en uso, para que vea cómo es la página con un archivo cargado:

![La página Comprimir PDF de PDF NOVA con un PDF cargado](/blog/are-online-pdf-tools-safe/workspace-es.webp "Comprimir PDF con un documento de muestra cargado; esta herramienta funciona en el navegador")

Si quiere comprobarlo en vez de fiarse, haga la prueba del modo avión anterior con una herramienta local como [Comprimir PDF](/compress-pdf) y lea la [Política de privacidad](/privacy) completa.

## Límites y precauciones honestas

- «Se ejecuta en su navegador» evita que el archivo se suba, pero no protege un dispositivo que ya está infectado o que se comparte con otras personas. En ordenadores públicos, cierre la pestaña y borre las descargas.
- Incluso las herramientas locales dejan el resultado descargado en su dispositivo. Elimine los archivos sensibles cuando ya no los necesite.
- Ningún servicio es perfectamente seguro. La propia política de privacidad lo dice y describe qué ocurre si una brecha afecta a sus datos.
- Si un documento es muy confidencial, lo más seguro es una herramienta que pueda comprobar que es local, o un programa de escritorio en un equipo sin conexión.
- Ocultar texto a la vista no es lo mismo que eliminarlo del archivo. Para ocultar contenido sensible, use una herramienta de censura de verdad en lugar de dibujar un recuadro negro.

## Hábitos prácticos

- Prefiera una herramienta local siempre que exista para la tarea. Muchas tareas cotidianas no necesitan un servidor: [unir](/blog/merge-pdf-files-in-order), [dividir](/blog/split-pdf-extract-pages) y [comprimir](/blog/compress-pdf-without-losing-quality) se ejecutan aquí en el navegador.
- En las funciones de IA, entienda qué se envía. [Resumir un PDF con IA](/blog/summarize-pdf-with-ai) explica qué sale de su navegador.
- Elimine los datos personales que no necesite compartir antes de subir o enviar un documento.
- Consulte la [lista de todas las herramientas](/tools); cada una indica si necesita un servidor antes de subir nada.

## Preguntas frecuentes

### ¿Es seguro subir un PDF a cualquier sitio web?

No automáticamente. Depende de si el archivo se procesa en local o se sube, de cuánto tiempo se conserva y de quién gestiona el servicio. Use la lista anterior antes de compartir algo sensible.

### ¿Cómo sé si una herramienta sube mi archivo?

Lea la página de la herramienta y la política de privacidad en busca de una declaración clara, pruébela sin conexión a la red o mire la pestaña Red de las herramientas para desarrolladores de su navegador.

### ¿Ve PDF NOVA mis documentos?

En las herramientas del navegador, no: el archivo se queda en su navegador. En las herramientas con servidor, el archivo se sube para la conversión y se elimina tras devolver el resultado. En las herramientas de IA, solo se envía el texto extraído, no el archivo.

### ¿Son menos seguras las herramientas gratuitas que las de pago?

No por definición. Lo que importa es cómo funciona la herramienta y qué dice su política. Los servicios gratuitos suelen financiarse con publicidad o con mejoras de plan, así que compruebe cómo se financia el sitio. La página Acerca de de PDF NOVA indica que se financia con suscripciones Pro y, en el sitio gratuito, con publicidad.

### ¿Cuál es la forma más segura de tratar un PDF muy sensible?

Use una herramienta que pueda confirmar que es local, o un programa de escritorio sin conexión, y elimine los archivos después.
