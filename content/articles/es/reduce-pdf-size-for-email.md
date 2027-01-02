---
title: Reducir el tamaño de un PDF para enviarlo por correo
description: ¿Un PDF demasiado grande para el correo? Compruebe el límite de su servicio, comprima el archivo, divídalo si hace falta o comparta un enlace. Guía práctica.
image: /blog/reduce-pdf-size-for-email/workspace-es.webp
---
Adjunta un PDF, pulsa enviar y el servicio de correo lo rechaza: el archivo supera el límite de adjuntos. La solución suele ser rápida, pero la mejor depende de cuánto se pasa del límite y de qué hace que el archivo pese tanto.

Esta guía le da un camino de decisión: averiguar el límite, comprimir el archivo con [Comprimir PDF](/compress-pdf), dividirlo con [Dividir PDF](/split-pdf) si sigue siendo demasiado grande y compartir un enlace cuando nada de lo anterior basta. Si quiere entender en detalle los niveles de calidad, la guía complementaria sobre [comprimir un PDF sin perder calidad](/blog/compress-pdf-without-losing-quality) profundiza más. Esta trata de quedar por debajo de un límite.

## Conozca primero el límite

En el momento de escribir esto, Gmail acepta adjuntos de hasta 25 MB por mensaje y Outlook.com de hasta 20 MB. Los servidores de correo de empresas, los sistemas de colegios y los formularios web suelen fijar sus propios límites, más bajos, y estas cifras pueden cambiar, así que consulte la página de ayuda de su proveedor si es importante.

Hay dos detalles que sorprenden. Primero, el límite se aplica al mensaje completo, no a cada archivo. Segundo, los adjuntos se codifican para el transporte, lo que los hace algo más grandes que el archivo en su disco, así que un archivo justo por debajo del límite aún puede ser rechazado. Apunte a quedar claramente por debajo, no exactamente en el límite.

## El camino de decisión

1. Comprima el archivo. La mayoría de los PDF demasiado grandes lo son por las imágenes, y este paso a menudo resuelve el problema por sí solo.
2. Si sigue siendo demasiado grande, divídalo en partes que quepan cada una y envíe varios mensajes.
3. Si el destinatario necesita un solo archivo, o las partes siguen siendo grandes, súbalo a una nube o a un servicio de archivos compartidos y envíe un enlace en su lugar.

## Qué hace pesado a un PDF

Un PDF está compuesto de texto, fuentes, dibujos vectoriales e imágenes. El texto y los vectores pesan muy poco. El peso casi siempre procede de las imágenes:

- **Escaneos.** Cada página es una fotografía del papel, a menudo guardada con alta resolución. Un escaneo de 20 páginas puede pesar más que un documento de texto de 500.
- **Fotos y capturas de pantalla** pegadas en un documento, sobre todo fotos del móvil a resolución completa.
- **Muchas fuentes incrustadas**, que importan menos pero se van sumando.

El panel **Desglose del tamaño** de Comprimir PDF muestra cuánto de su archivo son Imágenes, Fuentes y Texto, vectores y estructura, así que ve enseguida si la compresión tiene mucho margen.

## Paso a paso: comprimir para el correo

1. Abra [Comprimir PDF](/compress-pdf) y elija su PDF, o suéltelo sobre la página.
2. Revise el **Desglose del tamaño**. Si las imágenes son la mayor parte del archivo, espere un buen ahorro.
3. En los ajustes preestablecidos de optimización, empiece con **Equilibrio recomendado**. Si el resultado sigue por encima de su límite, cambie a **Compresión máxima**.
4. Mire el control de **Comparación visual** para comprobar que la página 1 sigue siendo legible.
5. Seleccione **Comprimir y descargar**.

![La página Comprimir PDF de PDF NOVA antes de añadir ningún archivo](/blog/reduce-pdf-size-for-email/start-es.webp "La página Comprimir PDF al abrirse, con la opción de elegir un PDF")

![El espacio de trabajo de Comprimir PDF con un PDF cargado](/blog/reduce-pdf-size-for-email/workspace-es.webp "El espacio de trabajo con un documento cargado, con los ajustes preestablecidos, el desglose del tamaño y el resultado")

Elija **Compresión máxima** cuando el correo sea el único objetivo. Es el ajuste más pequeño y está pensado para correo electrónico y subidas web. Si además el documento se va a imprimir en papel, conserve el original para eso y envíe la copia más pequeña.

## Compruebe el resultado antes de enviar

El panel **Resultado** muestra el tamaño original, el tamaño nuevo y el porcentaje ahorrado. Compare el tamaño nuevo con el límite que averiguó, dejando algo de margen.

Después abra el archivo descargado y mírelo como lo verá el destinatario: amplíe el texto pequeño, un sello, una firma o una foto. La compresión de imágenes es con pérdida, así que el detalle fino puede verse más suave. Su archivo original no cambia, así que puede volver a comprimir con otro ajuste.

Si la herramienta muestra **Este PDF ya está bien optimizado**, no ha podido reducir el archivo con esos ajustes y no ha creado un archivo nuevo. Pruebe **Compresión máxima** o un límite de resolución más bajo en **Ajuste personalizado**, o pase al siguiente paso del camino de decisión.

## Sigue siendo demasiado grande: divídalo

Algunos archivos no caben por mucho que los comprima, como un informe escaneado largo. Use [Dividir PDF](/split-pdf) para cortarlo en partes. En **Estrategia de división** puede elegir **Intervalos**, **Cada N** páginas, **Por página** (cada página en su propio PDF) o **Impares / pares**. La división se descarga como un archivo ZIP: descomprímalo y adjunte las partes a mensajes distintos, con nombres que dejen claro el orden. La guía sobre [dividir un PDF y extraer páginas](/blog/split-pdf-extract-pages) explica las opciones.

Primero comprima y después divida: un archivo comprimido puede necesitar menos partes, o ninguna.

## O envíe un enlace

Cuando el destinatario necesita de verdad un único archivo grande, un enlace suele ser mejor opción. Suba el PDF a una nube o a un servicio de archivos compartidos de su confianza y envíe el enlace. PDF NOVA no aloja archivos compartidos por usted, así que use su propio almacenamiento. Antes de compartir un documento con datos personales, considere eliminar los detalles ocultos con [Eliminar metadatos de PDF](/remove-pdf-metadata) o añadir una contraseña, como se explica en [proteger un PDF con contraseña](/blog/protect-pdf-with-password).

## Reduzca el tamaño en el origen

Si crea usted mismo el PDF, unos cuantos hábitos lo mantienen pequeño desde el principio: escanee con una resolución moderada en lugar de la más alta, reduzca las fotos antes de insertarlas y deje fuera las páginas que no necesite con [Eliminar páginas de PDF](/delete-pdf-pages). ¿Va a combinar archivos? [Únalos en orden](/blog/merge-pdf-files-in-order) primero y comprima el resultado final una sola vez.

## Privacidad y coste

Comprimir PDF funciona en su navegador. El archivo se procesa en su dispositivo y no se sube nada. Es gratis, sin cuenta, igual que Dividir PDF. Para más contexto, consulte [si las herramientas PDF en línea son seguras](/blog/are-online-pdf-tools-safe).

## Preguntas frecuentes

### ¿Cuál es el tamaño máximo de adjuntos en Gmail y Outlook?

En el momento de escribir esto, 25 MB en Gmail y 20 MB en Outlook.com. Consulte a su propio proveedor, ya que los límites cambian y los servidores de empresa suelen ser más estrictos.

### ¿La compresión hará ilegible mi escaneo?

La compresión máxima reduce la resolución y la calidad de las imágenes, así que un escaneo se vuelve más suave. Revise el control de comparación y el archivo descargado. Si el texto deja de ser legible, use Equilibrio recomendado y divida el archivo.

### ¿El PDF comprimido es un archivo nuevo?

Sí. Su original permanece sin cambios en su dispositivo.
