import type { SampleSet } from '../templates';

/**
 * Ready-made sample content of the 48 Create PDF templates (Spanish, Spain). Every person, company, address and number is
 * fictional (example.com mail, 555-01xx phone numbers). Body syntax: see `contentHint` in the create messages.
 */
const samples: SampleSet = {
  'letter-classic': {
    title: 'Jordan Ellis',
    subtitle: 'jordan.ellis@example.com | +1 555 0142 | Riverton, OR',
    body: `14 de marzo de 2026

Equipo de Selección
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Estimado equipo de Selección:

Les escribo para presentar mi candidatura al puesto de Analista de Datos publicado en su página de empleo. Con tres años de experiencia transformando datos operativos en bruto en informes claros y listos para la toma de decisiones, me gustaría tener la oportunidad de incorporarme al equipo de análisis de Brightline.

En mi puesto actual en Coastal Freight Co., creé un panel semanal de rendimiento que redujo el tiempo de elaboración de informes en un 40 % y ayudó a los responsables regionales a detectar retrasos en las entregas con dos días de antelación. Trabajo con soltura con SQL, Python y herramientas modernas de BI, y disfruto explicando los resultados a quienes no viven entre hojas de cálculo.

Lo que me atrae de Brightline es su enfoque en resultados prácticos y medibles para pequeñas empresas. Aportaría el mismo rigor y claridad a sus clientes.

Gracias por considerar mi candidatura. Estaré encantado de comentar cómo mi experiencia puede apoyar a su equipo.

Atentamente,`,
  },
  'letter-business': {
    title: 'Morgan Avery',
    subtitle: 'Harbor & Pine Interiors | 48 Market Street, Lakeview | hello@example.com | +1 555 0178',
    body: `2 de abril de 2026

Sra. Dana Whitfield
Responsable de Compras
Oakline Furniture Supply
75 Industrial Way
Lakeview, CA 90000

Asunto: Confirmación de nuestro acuerdo de suministro

Estimada Sra. Whitfield:

Gracias por reunirse con nuestro equipo la semana pasada. Me complace confirmarle que Harbor & Pine Interiors seguirá adelante con Oakline como proveedor preferente de muebles de madera maciza a partir del 1 de mayo de 2026.

Tal como acordamos, el contrato incluye:
- Pedidos trimestrales de al menos 60 piezas de sus colecciones Heritage y Linea
- Entrega en un plazo de 21 días desde cada pedido, con montaje in situ
- Un descuento profesional del 12 % y pago a 30 días desde la factura

Nuestro responsable de operaciones, Chris Patel, enviará el primer pedido y el calendario de entregas antes del 20 de abril. Le ruego que me indique si hay algún detalle que deba ajustarse antes de firmar el contrato definitivo.

Esperamos mantener una colaboración larga y fructífera.

Un cordial saludo,`,
  },
  'letter-minimal': {
    title: 'Sam Rivera',
    subtitle: 'sam.rivera@example.com | +1 555 0123',
    body: `9 de mayo de 2026

Estimada Sra. Okafor:

Gracias por dedicarme su tiempo ayer para hablar sobre el puesto de Responsable de Éxito del Cliente. Me gustó conocer cómo su equipo acompaña a los nuevos clientes durante sus primeros noventa días, y nuestra conversación sobre las guías de incorporación me dio mucho en lo que pensar.

Tras nuestra charla, el puesto me entusiasma aún más. Mi experiencia al frente de un equipo de cuatro especialistas de soporte, y haber elevado nuestro índice de satisfacción del 82 % al 94 %, encaja plenamente con los objetivos que describió.

No dude en ponerse en contacto conmigo si necesita más información. Quedo a la espera de sus noticias.

Con mi agradecimiento,`,
  },
  'letter-complaint': {
    title: 'Taylor Brooks',
    subtitle: '16 Cedar Court, Lakeview, CA 90000 | taylor.brooks@example.com | +1 555 0131',
    body: `22 de abril de 2026

Atención al Cliente
Oakline Home Store
75 Industrial Way
Lakeview, CA 90000

> Ref.: Pedido 48213 del 3 de abril de 2026 – mesa de comedor dañada

Estimado equipo de Atención al Cliente:

Les escribo en relación con la mesa de comedor de roble (modelo Linea 180) entregada en mi domicilio el 18 de abril. Al desembalarla, el equipo de reparto y yo encontramos una grieta profunda en el tablero y una pata trasera floja. Hice fotografías en ese momento y el repartidor anotó los daños en el albarán.

Pagué 1.240,00 € por esta mesa y esperaba recibirla en perfecto estado. Por ello les solicito que:
1. Me la sustituyan por una en buen estado en un plazo de 14 días, o bien
2. Me reembolsen el precio íntegro de compra, incluidos los 60,00 € de gastos de envío.

Adjunto copias de mi recibo, del albarán y de las fotografías. Les ruego que me respondan antes del 6 de mayo de 2026 para poder resolver el asunto con rapidez.

Atentamente,`,
  },
  'letter-resignation': {
    title: 'Casey Morgan',
    subtitle: 'casey.morgan@example.com | +1 555 0119',
    body: `30 de junio de 2026

Sr. Daniel Reyes
Director de Marketing
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Estimado Daniel:

Por la presente le comunico formalmente mi renuncia al puesto de Coordinadora de Marketing. De acuerdo con mi preaviso de cuatro semanas, mi último día de trabajo será el 28 de julio de 2026.

Agradezco las oportunidades que he tenido durante estos tres años, en especial la de liderar nuestra primera campaña de lanzamiento de producto y la de acompañar a dos nuevos compañeros del equipo.

Para que la transición sea lo más fluida posible, documentaré mis proyectos actuales, traspasaré el calendario de campañas y colaboraré en la formación de mi sustituto durante las próximas semanas.

Le reitero mi agradecimiento por su apoyo y orientación. Les deseo a usted y al equipo mucho éxito.

Un cordial saludo,`,
  },
  'letter-executive': {
    title: 'Elena Marsh',
    subtitle:
      'Marsh & Cole Advisory | 1 Example Plaza, Suite 400, Lakeview | elena.marsh@example.com | +1 555 0190',
    body: `6 de mayo de 2026

Sr. Victor Lang
Consejero Delegado
Fieldstone Logistics Ltd.
9 Example Road
Lakeview, CA 90000

Estimado Sr. Lang:

Gracias por invitar a Marsh & Cole Advisory a apoyar los planes de crecimiento de Fieldstone. Tras nuestras conversaciones con su equipo directivo, me complace presentarle nuestra propuesta para una revisión operativa de doce semanas.

Nuestro trabajo se centraría en tres resultados:
- Un mapa claro de sus costes de almacén y distribución, por región y por cliente
- Un plan priorizado para reducir los plazos de entrega al menos un 15 %
- Un panel de control que sus responsables puedan usar cada semana, basado en sus datos actuales

> Inversión: 48.000 € en tres cuotas mensuales, con una reducción del 10 % de los honorarios si no se alcanzan los ahorros acordados en seis meses.

Nuestro equipo de tres consultores sénior puede comenzar el 1 de junio de 2026. Será un placer presentarle el plan detallado cuando le convenga.

Reciba un cordial saludo,`,
  },
  'letter-recommendation': {
    title: 'Adrian Whitlock',
    subtitle: 'Catedrático de Economía | Westbrook University | a.whitlock@example.com | +1 555 0104',
    body: `12 de enero de 2026

Comité de Admisiones
Escuela de Posgrado en Políticas Públicas
Northfield Institute

Estimados miembros del Comité:

Es un placer recomendar a Mia Laurent para su máster en Políticas Públicas. Conozco a Mia desde hace tres años, primero como alumna de mi seminario de Economía del Desarrollo y después como mi ayudante de investigación.

Mia destaca por su curiosidad y su disciplina. Para nuestro estudio sobre microfinanzas en comunidades rurales, depuró y analizó una base de datos de más de 9.000 encuestas a hogares, y sus minuciosas comprobaciones revelaron un error de muestreo que el resto del equipo había pasado por alto. Su trabajo de fin de máster sobre el acceso al crédito de los pequeños agricultores obtuvo la máxima calificación de su promoción.

Más allá de su capacidad académica, Mia es generosa con su tiempo. Organizó un grupo de estudio semanal para los alumnos de primer curso y representó a sus compañeros en el consejo de la facultad.

Recomiendo a Mia sin reservas. Será una alumna excelente de su programa, y quedo a su disposición para responder a cualquier pregunta.

Atentamente,`,
  },
  'letter-sidebar': {
    title: 'Riley Chen',
    subtitle:
      'Diseñadora de marca | riley.chen@example.com | +1 555 0165 | portfolio.example.com | Portland, OR',
    body: `# Aspectos destacados
- 7 años en diseño de marca
- Más de 40 identidades lanzadas
- Figma, Adobe CC, Webflow

# Idiomas
- Inglés [100%]
- Español [70%]
---
18 de mayo de 2026

Dirección Creativa
Studio North
140 River Street
Portland, OR 97000

Estimado/a director/a creativo/a:

Me ha entusiasmado saber que Studio North busca un/a diseñador/a de marca sénior. Su reciente identidad para el Riverside Food Market, con su rotulación dibujada a mano y su paleta cálida, es justo el tipo de trabajo que me encanta crear.

Durante los últimos siete años he diseñado identidades de marca para comercios independientes, restaurantes y jóvenes empresas tecnológicas. En Harbor & Pine Digital dirigí el rediseño de una cadena regional de panaderías, desde los primeros bocetos hasta el packaging y la rotulación, lo que contribuyó a aumentar sus ventas online un 35 % en un año.

Disfruto trabajando codo con codo con los clientes, presentando las ideas con claridad y convirtiendo los comentarios en conceptos más sólidos. Me encantaría aportar esa energía a su equipo.

Pueden ver una selección de mis trabajos en portfolio.example.com. Gracias por su tiempo y su consideración.

Un cordial saludo,`,
  },
  'letter-notice': {
    title: 'Jamie Fowler',
    subtitle:
      'Administrador de fincas, Oakridge Residences | 75 Example Avenue, Lakeview | rentals@example.com | +1 555 0110',
    body: `1 de abril de 2026

Sra. Hannah Lee
Apartamento 4B, Oakridge Residences
75 Example Avenue
Lakeview, CA 90000

# Renovación del contrato y actualización de la renta

Estimada Sra. Lee:

Su contrato de alquiler actual del apartamento 4B finaliza el 30 de junio de 2026. Nos complace ofrecerle una renovación por doce meses más, del 1 de julio de 2026 al 30 de junio de 2027, en las siguientes condiciones:

| Concepto | Actual | Desde el 1 de julio de 2026 |
| Renta mensual | 1.450,00 € | 1.495,00 € |
| Plaza de aparcamiento | 60,00 € | 60,00 € |
| Total mensual | 1.510,00 € | 1.555,00 € |

La actualización refleja el aumento de los costes de seguro y mantenimiento del edificio. El resto de las condiciones de su contrato permanecen sin cambios.

> Le rogamos que confirme la renovación firmando y devolviéndonos el contrato adjunto antes del 31 de mayo de 2026.

Si tiene alguna pregunta, o si tiene previsto mudarse, póngase en contacto con nuestra oficina. Gracias por ser una valiosa residente de Oakridge.

Atentamente,`,
  },
  'letter-pitch': {
    title: 'Noa Bennett',
    subtitle: 'Fotógrafa independiente | noa@example.com | +1 555 0137 | noabennett.example.com',
    body: `3 de marzo de 2026

Sra. Lucia Romero
Fundadora, Oakridge Coffee Roasters
310 Market Street
Lakeview, CA 90000

# Contemos la historia de su café

Estimada Lucia:

Soy clienta habitual de su cafetería de Market Street desde hace dos años, y cada visita me recuerda el cuidado que se pone en cada taza. Me encantaría ayudarle a compartir esa historia con quienes todavía no los han descubierto.

Soy fotógrafa de gastronomía y estilo de vida, y quisiera proponerle una serie fotográfica de primavera para su nueva web y sus redes sociales:
- 40 fotos editadas de su equipo, de su proceso de tostado y de sus bebidas estrella
- 6 vídeos verticales cortos listos para Instagram y TikTok
- Una sesión de media jornada en la cafetería, planificada en sus horas de menos afluencia

> Oferta de lanzamiento: 1.200 € por la serie completa, con todas las fotos licenciadas para su propio marketing durante dos años.

Me encantaría mostrarle mi trabajo reciente para panaderías y restaurantes locales tomando un café la próxima semana.

Un cordial saludo,`,
  },
  'letter-legal': {
    title: 'Chris Donovan',
    subtitle:
      'Director de Operaciones, Fieldstone Logistics Ltd. | 9 Example Road, Lakeview | legal@example.com | +1 555 0188',
    body: `15 de septiembre de 2026

Brightwater Cleaning Services
Departamento de Administración
48 Example Street
Lakeview, CA 90000

# Preaviso de resolución del contrato de servicios

Muy señores nuestros:

Nos referimos al contrato de limpieza de oficinas suscrito entre Fieldstone Logistics Ltd. y Brightwater Cleaning Services con fecha 1 de febrero de 2024 (el «Contrato»).

De conformidad con la cláusula 11.2 del Contrato, les comunicamos por la presente que procedemos a su resolución.

> Fecha de efecto de la resolución: 31 de octubre de 2026. Se respeta el preaviso de 45 días exigido por el Contrato.

Hasta la fecha de efecto, les solicitamos que:
1. Sigan prestando los servicios íntegramente, según lo establecido en el Anexo A
2. Devuelvan todas las tarjetas de acceso y llaves en nuestra recepción antes del 31 de octubre de 2026
3. Remitan su factura final como máximo el 15 de noviembre de 2026

Les rogamos que acusen recibo de este preaviso por escrito. Les agradecemos los servicios prestados durante los dos últimos años.

Atentamente,`,
  },
  'letter-gratitude': {
    title: 'Isabel Moreau',
    subtitle: 'Fundadora, Atelier Lumen | hello@example.com | +1 555 0156 | Lakeview',
    body: `20 de diciembre de 2026

Sres. Hartley
22 Willow Lane
Lakeview, CA 90000

Queridos Emma y Thomas:

Ahora que este año llega a su fin, quería daros las gracias personalmente por confiar en Atelier Lumen la reforma de vuestra casa.

Desde nuestra primera visita en febrero hasta la jornada final de estilismo en octubre, ha sido un placer trabajar con vosotros. Vuestra apertura a las ideas nuevas, desde la cocina verde oscuro hasta el rincón de lectura bajo la escalera, hizo de este uno de nuestros proyectos favoritos del año.

Os adjuntamos un pequeño regalo para vuestro nuevo salón, junto con la guía de cuidados de vuestros suelos de roble y vuestras cortinas de lino.

Si alguna vez podemos ayudaros en algo, nos encantará saber de vosotros. Os deseamos unas fiestas cálidas y felices en vuestro nuevo hogar.

Con todo nuestro agradecimiento,`,
  },

  'resume-classic': {
    title: 'Daniel Price',
    subtitle: 'Analista financiero | daniel.price@example.com | +1 555 0147 | Chicago, IL',
    body: `# Perfil
Analista financiero meticuloso con cinco años de experiencia en presupuestos, previsiones y análisis de desviaciones para empresas manufactureras medianas. Reconocido por la claridad de sus informes y por un cierre mensual fiable.

# Experiencia
## Analista financiero sénior, Granite Ridge Manufacturing | 2022 – Actualidad
- Responsable del presupuesto anual de 48 M€ de cuatro plantas y presentación mensual de informes de desviaciones al director financiero
- Reconstrucción del modelo de previsión, reduciendo el error de previsión del 9 % al 4 %
- Automatización de 30 informes recurrentes con Power BI y SQL, con un ahorro de 20 horas al mes
## Analista financiero, Alder & Finch Consulting | 2019 – 2022
- Elaboración de modelos financieros para más de 15 proyectos de clientes de comercio minorista y logística
- Apoyo en la due diligence de dos adquisiciones por un total de 120 M€

# Formación
## Grado en Finanzas, Westbrook University | 2015 – 2019
Graduado con honores; presidente del Club de Inversión.

# Competencias
Modelización financiera · Previsión · Excel (avanzado) · Power BI · SQL · SAP · NIIF

# Certificaciones
Candidato al CFA Nivel II · Financial Modeling & Valuation Analyst (FMVA)`,
  },
  'resume-modern': {
    title: 'Priya Nair',
    subtitle:
      'Ingeniera de software | priya.nair@example.com | +1 555 0128 | github.com/example | Austin, TX',
    body: `# Resumen
Ingeniera de software full-stack con cuatro años de experiencia creando aplicaciones web rápidas y accesibles con TypeScript, React y Node.js. Le gustan la arquitectura limpia, las buenas pruebas y publicar pequeñas mejoras cada semana.

# Experiencia
## Ingeniera de software, Lumen Works | 2023 – Actualidad
- Reconstrucción del panel de clientes en React y TypeScript, mejorando el tiempo de carga un 45 %
- Diseño de una API REST y de webhooks utilizada por más de 300 integraciones de socios
- Introducción de pruebas de extremo a extremo con Playwright, reduciendo los errores en producción en un tercio
## Desarrolladora júnior, Brightline Analytics | 2021 – 2023
- Desarrollo de herramientas internas de importación de datos e informes con Node.js y PostgreSQL
- Tutoría de dos becarios y redacción de la guía de incorporación del equipo

# Proyectos
## Colaboradora de código abierto, Example UI Kit | 2022 – Actualidad
Responsable del mantenimiento de los componentes de selector de fecha y de tabla (más de 1.200 estrellas).

# Competencias
- Lenguajes: TypeScript, JavaScript, Python, SQL
- Frameworks: React, Next.js, Node.js, Express
- Herramientas: PostgreSQL, Docker, AWS, GitHub Actions, Playwright

# Formación
## Grado en Ingeniería Informática, Westbrook University | 2017 – 2021`,
  },
  'resume-graduate': {
    title: 'Lena Fischer',
    subtitle: 'Graduada en Ciencias Ambientales | lena.fischer@example.com | +1 555 0151 | Seattle, WA',
    body: `# Competencias
- Análisis de datos [85%]
- Cartografía SIG [75%]
- Investigación de campo [80%]
- Redacción de informes [90%]

# Idiomas
- Inglés (nativo)
- Alemán (fluido)
- Francés (básico)

# Intereses
Senderismo, fotografía de fauna, voluntariado en el huerto comunitario de la ciudad.
---
# Perfil
Graduada en Ciencias Ambientales, motivada, con experiencia práctica en investigación de campo y sólidas competencias en datos. Busca un puesto de nivel inicial en consultoría de sostenibilidad o monitorización ambiental.

# Formación
## Grado en Ciencias Ambientales, Westbrook University | 2022 – 2026
- Trabajo de fin de grado: «Cobertura arbórea urbana y temperaturas estivales en los barrios de Seattle» (sobresaliente)
- Asignaturas relevantes: Ecología, Estadística, SIG, Política Ambiental

# Experiencia
## Becaria de investigación, Green Valley Conservation Trust | Verano de 2025
- Recogida y análisis de muestras de calidad del agua en 12 puntos fluviales
- Elaboración de mapas en QGIS para el informe anual de la fundación
## Embajadora estudiantil, Westbrook University | 2023 – 2025
- Guía de visitas al campus para futuros estudiantes y sus familias

# Proyectos
## Auditoría de residuos del campus | 2024
Coordinación de un equipo de 8 estudiantes; nuestras recomendaciones redujeron los residuos enviados a vertedero un 18 %.`,
  },
  'resume-sales': {
    title: 'Marcus Reed',
    subtitle: 'Director comercial | marcus.reed@example.com | +1 555 0170 | Denver, CO',
    body: `# Perfil
Director comercial orientado a resultados con ocho años de experiencia B2B en software y equipamiento de oficina. Crea equipos motivados, embudos de venta claros y relaciones duraderas con los clientes.

# Logros principales
- Incremento de los ingresos regionales de 3,2 M€ a 5,1 M€ en dos años
- Mejor director regional durante tres trimestres consecutivos
- Reducción del ciclo medio de venta de 74 a 51 días con un nuevo proceso de cualificación

# Experiencia
## Director comercial regional, Oakline Office Systems | 2021 – Actualidad
- Dirección de un equipo de 9 ejecutivos de cuentas que cubre cinco estados
- Implantación de revisiones semanales del embudo y de un panel de CRM compartido
- Negociación de acuerdos marco con 12 grandes clientes
## Ejecutivo de cuentas sénior, Brightline Software | 2017 – 2021
- Superación del objetivo anual todos los años, con un 132 % en 2020
- Apertura de 40 cuentas nuevas en los sectores educativo y sanitario

# Formación
## Grado en Administración de Empresas, Northfield University | 2013 – 2017

# Competencias
Liderazgo de equipos · Negociación · Salesforce · Previsión · Gestión de grandes cuentas · Hablar en público`,
  },
  'resume-nurse': {
    title: 'Grace Thompson, RN',
    subtitle: 'Enfermera titulada | grace.thompson@example.com | +1 555 0115 | Portland, OR',
    body: `# Perfil
Enfermera titulada, compasiva, con seis años de experiencia en urgencias y cuidados médico-quirúrgicos. Serena bajo presión, atenta al detalle y comprometida con la educación y la seguridad del paciente.

# Experiencia
## Enfermera de Urgencias, Riverside General Hospital | 2022 – Actualidad
- Triaje y atención de entre 25 y 30 pacientes por turno en un servicio de urgencias de 40 camas
- Tutoría de enfermeras recién graduadas y sesiones mensuales de formación sobre sepsis
- Contribución a reducir en 18 minutos el tiempo medio hasta la primera atención médica
## Enfermera médico-quirúrgica, Lakeview Community Hospital | 2020 – 2022
- Cuidado de hasta 6 pacientes postoperatorios por turno
- Actualización en lenguaje claro de los folletos de alta de la unidad

# Formación
## Grado en Enfermería, Westbrook University | 2016 – 2020

# Licencias y certificaciones
- Enfermera titulada, Estado de Oregón (n.º de licencia RN-000000)
- Soporte Vital Básico (SVB) y Soporte Vital Cardiovascular Avanzado (SVCA)
- Curso básico de enfermería de trauma (TNCC)

# Competencias
Valoración del paciente · Terapia intravenosa · Cuidado de heridas · Historia clínica electrónica · Educación al paciente`,
  },
  'resume-executive': {
    title: 'Victoria Hayes',
    subtitle:
      'Directora de Operaciones | victoria.hayes@example.com | +1 555 0193 | linkedin.com/in/example | Boston, MA',
    body: `# Especialidades
- Estrategia de operaciones [95%]
- Cadena de suministro [90%]
- Gestión de cuenta de resultados [85%]
- Liderazgo del cambio [90%]

# Idiomas
- Inglés [100%]
- Francés [70%]

# Formación
MBA, Northfield Business School
Grado en Ingeniería Industrial, Westbrook University
---
# Perfil
Directiva de operaciones con 15 años de experiencia al frente de redes de distribución y fabricación. Convierte operaciones complejas en sistemas sencillos y medibles, y forma equipos que los mejoran continuamente.

# Experiencia
## Directora de Operaciones, Fieldstone Logistics | 2020 – Actualidad
- Dirección de 6 centros de distribución, 850 empleados y un presupuesto operativo de 210 M€
- Reducción del coste por pedido en un 22 % mediante el rediseño de la red y la automatización
- Puesta en marcha de un programa de seguridad que redujo a la mitad los accidentes con baja en dos años
## Directora de Cadena de Suministro, Granite Ridge Manufacturing | 2015 – 2020
- Consolidación de 40 proveedores en 12 socios estratégicos, con un ahorro de 6,5 M€ al año
- Implantación de la planificación de ventas y operaciones en cuatro plantas
## Gerente de Operaciones, Oakline Office Systems | 2011 – 2015
- Gestión del almacén central y de una flota de 30 vehículos

# Consejos y reconocimientos
- Miembro del consejo, Regional Logistics Association (2022 – Actualidad)
- «Líder de Operaciones del Año», Example Supply Chain Awards 2024`,
  },
  'resume-designer': {
    title: 'Ava Lindqvist',
    subtitle: 'Diseñadora de producto | ava.lindqvist@example.com | +1 555 0162 | ava.example.com',
    body: `# Competencias
- Investigación UX [90%]
- Diseño de interacción [100%]
- Diseño visual [80%]
- Prototipado [90%]
- Sistemas de diseño [80%]

# Herramientas
Figma, FigJam, Framer, Adobe Illustrator, Maze, Notion

# Idiomas
- Inglés [100%]
- Sueco [100%]
- Alemán [60%]
---
# Sobre mí
Diseñadora de producto con seis años de experiencia creando aplicaciones tranquilas y accesibles para finanzas y salud. Me gusta empezar con usuarios reales, probar pronto y mantener los diseños lo bastante simples como para construirlos con rapidez.

# Experiencia
## Diseñadora de producto sénior, Lumen Health | 2023 – Actualidad
- Rediseño del flujo de reserva de citas, elevando la tasa de finalización del 61 % al 84 %
- Creación del sistema de diseño de la empresa, con 120 componentes usados por 4 equipos de producto
## Diseñadora de producto, Brightline Banking | 2020 – 2023
- Diseño de la función de presupuestos utilizada por 250.000 usuarios activos al mes
- Realización de más de 40 pruebas de usabilidad y presentación de los resultados en revisiones mensuales

# Proyectos destacados
## App Calm Money | 2024
Una app de finanzas personales para quienes empiezan a ahorrar; seleccionada en los Example Design Awards.
## Quiosco de registro en clínicas | 2023
Registro de pacientes en pantalla táctil para 30 clínicas, diseñado pensando en los pacientes de edad avanzada.

# Formación
## Grado en Diseño de Interacción, Northfield School of Design | 2014 – 2018`,
  },
  'resume-tech': {
    title: 'Omar Haddad',
    subtitle:
      'Líder de ingeniería, plataformas de datos | omar.haddad@example.com | +1 555 0179 | github.com/example | Toronto',
    body: `# Impacto
! 12 | ingenieros dirigidos en dos equipos
! 99,95 % | disponibilidad de la plataforma en 2025
! -40 % | costes de nube en un año

# Competencias
- Python [95%]
- SQL y dbt [90%]
- Kafka y Spark [85%]
- AWS y Terraform [80%]

# Certificaciones
- AWS Solutions Architect
- Kubernetes Administrator
---
# Perfil
Líder de ingeniería con nueve años de experiencia construyendo plataformas de datos fiables. Combina el trabajo práctico de arquitectura con la tutoría de ingenieros y la conversión de preguntas de negocio en pipelines robustos.

# Experiencia
## Líder de ingeniería, Brightline Analytics | 2022 – Actualidad
- Dirección de dos equipos que desarrollan la plataforma de analítica en tiempo real de 30 paneles de clientes
- Migración de 200 procesos por lotes a streaming con Kafka, reduciendo el retraso de los datos de horas a segundos
- Implantación de guías de guardia y presupuestos de error, alcanzando una disponibilidad del 99,95 %
## Ingeniero de datos sénior, Fieldstone Logistics | 2018 – 2022
- Diseño del almacén de datos de la empresa en Snowflake y dbt
- Desarrollo de pipelines de optimización de rutas que ahorraron 1,2 millones de km al año
## Ingeniero de datos, Granite Ridge Manufacturing | 2016 – 2018
- Conexión de los sensores de fábrica a un data lake central para el mantenimiento predictivo

# Código abierto
## Responsable del mantenimiento, example-etl | 2019 – Actualidad
Una biblioteca ligera de Python para la validación de datos con más de 3.000 estrellas.

# Formación
## Máster en Informática, Northfield University | 2014 – 2016`,
  },
  'resume-elegant': {
    title: 'Sophie Laurent',
    subtitle: 'Directora de Marketing | sophie.laurent@example.com | +1 555 0144 | New York, NY',
    body: `# Especialidades
- Estrategia de marca [90%]
- Marketing de contenidos [95%]
- Medios de pago [80%]
- Analítica [75%]

# Formación
## Máster en Marketing, Northfield University
2016 – 2018
## Grado en Comunicación, Westbrook University
2012 – 2016

# Idiomas
- Inglés [100%]
- Francés [100%]
- Italiano [60%]
---
# Perfil
Directora de marketing con nueve años de experiencia en marcas de belleza y estilo de vida. Combina una narrativa creativa con una medición rigurosa para hacer crecer audiencias fieles y campañas rentables.

# Experiencia
## Directora de Marketing, Maison Clair Cosmetics | 2021 – Actualidad
- Dirección de un equipo de seis personas y de un presupuesto anual de 3,4 M€ en 12 mercados
- Lanzamiento de la campaña «Skin First», que llegó a 18 millones de personas e impulsó las ventas un 27 %
- Creación del primer programa de fidelización de la marca, que ya cuenta con 140.000 miembros
## Especialista sénior de marca, Atelier Lumen | 2018 – 2021
- Gestión de colaboraciones con más de 60 creadores de contenido
- Crecimiento de los suscriptores del boletín de 20.000 a 95.000

# Logros
- Example Marketing Awards 2024 – Mejor campaña integrada
- Ponente en el Northfield Brand Summit 2025`,
  },
  'resume-bold': {
    title: 'Ethan Brooks',
    subtitle: 'Director de proyectos sénior, PMP | ethan.brooks@example.com | +1 555 0186 | Phoenix, AZ',
    body: `# Competencias clave
- Entrega ágil [95%]
- Gestión de grupos de interés [90%]
- Control presupuestario [85%]
- Gestión de riesgos [85%]

# Certificaciones
- PMP, Project Management Institute
- Certified ScrumMaster
- PRINCE2 Practitioner

# Herramientas
Jira, Confluence, MS Project, Smartsheet, Power BI
---
# Perfil
Director de proyectos sénior con diez años de experiencia entregando proyectos de software e infraestructura en plazo y dentro del presupuesto. Aporta estructura a programas complejos y mantiene a los equipos centrados en los resultados.

# Experiencia
## Director de proyectos sénior, Fieldstone Logistics | 2021 – Actualidad
- Entrega de un programa de automatización de almacenes de 9 M€ en 4 centros, dos semanas antes de lo previsto
- Coordinación de 5 proveedores y 60 miembros del equipo con un único plan integrado
- Implantación de revisiones mensuales de beneficios, que confirmaron un ahorro anual de 2,3 M€
## Director de proyectos, Brightline Software | 2017 – 2021
- Dirección de 14 implantaciones de clientes del producto ERP de la empresa
- Mejora de la satisfacción del cliente tras la puesta en marcha de 7,1 a 8,8 sobre 10
## Coordinador de proyectos, Granite Ridge Manufacturing | 2015 – 2017
- Apoyo al despliegue de un nuevo sistema de calidad en tres plantas

# Formación
## Grado en Empresa y Sistemas de Información, Westbrook University | 2011 – 2015`,
  },
  'resume-teacher': {
    title: 'Helen Carter',
    subtitle: 'Profesora de Matemáticas de Secundaria | helen.carter@example.com | +1 555 0108 | Madison, WI',
    body: `# Perfil
Profesora de matemáticas entusiasta con ocho años de experiencia en institutos de secundaria. Hace concretas las ideas abstractas con ejemplos de la vida real, rutinas claras y mucho ánimo.

# Experiencia docente
## Profesora de Matemáticas, Lakeside High School | 2020 – Actualidad
- Docencia de álgebra, geometría y estadística a grupos de 25 a 30 alumnos de entre 13 y 18 años
- Mejora de la tasa de aprobados en el examen estatal final del 78 % al 91 %
- Coordinación del club de matemáticas extraescolar y del equipo de la olimpiada regional de matemáticas
## Profesora de Matemáticas, Riverside Middle School | 2017 – 2020
- Diseño de una unidad basada en proyectos sobre presupuestos que hoy utiliza todo el departamento

> Premiada como «Profesora del Año» por la Asociación de Padres de Lakeside en 2024.

# Formación
## Máster en Didáctica de las Matemáticas, Westbrook University | 2015 – 2017
## Grado en Matemáticas, Westbrook University | 2011 – 2015

# Competencias
- Enseñanza diferenciada [90%]
- Tecnología en el aula [80%]
- Diseño de evaluaciones [90%]
- Comunicación con las familias [100%]`,
  },
  'resume-architect': {
    title: 'Julien Moreau',
    subtitle: 'Arquitecto | julien.moreau@example.com | +1 555 0153 | moreau.example.com | San Francisco, CA',
    body: `# Competencias
- Diseño conceptual [95%]
- Diseño sostenible [90%]
- Licencias de obra [80%]
- Dirección de obra [85%]

# Software
Revit, AutoCAD, Rhino, SketchUp, Enscape, Adobe CC

# Idiomas
- Inglés [100%]
- Francés [100%]
- Español [50%]
---
# Perfil
Arquitecto colegiado con once años de experiencia en proyectos residenciales y culturales. Diseña edificios luminosos y de bajo consumo que respetan su entorno y sus presupuestos.

# Experiencia
## Arquitecto de proyecto, Linea Architects | 2019 – Actualidad
- Arquitecto principal de un proyecto de 48 viviendas de madera con certificación Passivhaus
- Gestión de equipos de diseño de 4 a 6 personas y coordinación de ingenieros y contratistas
- 3 concursos de diseño ganados de los 5 a los que se ha presentado desde 2021
## Arquitecto, Studio North | 2014 – 2019
- Diseño de la ampliación de la Riverside Library, terminada dentro del presupuesto en 2018
- Elaboración de solicitudes de licencia para más de 20 viviendas particulares

# Proyectos destacados
## Ampliación de la Riverside Library | 2018
Nueva sala de lectura de 1.200 m² con cubierta vegetal y ventilación natural.
## Viviendas Cedar Court | 2024
48 viviendas asequibles de madera contralaminada.

# Formación
## Máster en Arquitectura, Northfield School of Design | 2011 – 2013`,
  },

  'report-business': {
    title: 'Revisión de la retención de clientes',
    subtitle:
      'Conclusiones y recomendaciones | Preparado para el equipo directivo | Oficina de Estrategia | marzo de 2026',
    body: `# Resumen ejecutivo
La retención de clientes cayó del 88 % al 81 % en los últimos cuatro trimestres. La mayor parte del descenso procede de clientes pequeños en su primer año. Este informe explica las causas y propone cuatro acciones para devolver la retención por encima del 87 % a finales de 2026.

# Principales conclusiones
| Segmento | Clientes | Retención 2024 | Retención 2025 |
| Grandes cuentas | 120 | 95 % | 94 % |
| Mediana empresa | 640 | 90 % | 87 % |
| Pequeña empresa | 2.350 | 85 % | 76 % |

- Dos tercios de los clientes pequeños perdidos nunca completaron la incorporación
- Los tiempos de respuesta del soporte se duplicaron durante la temporada alta de noviembre
- Los clientes que usan tres o más funciones renuevan 2,4 veces más a menudo

> Mejorar la incorporación de los clientes pequeños es la forma más rápida de elevar la retención global.

# Recomendaciones
1. Lanzar un programa guiado de incorporación de 30 días para los nuevos clientes pequeños
2. Incorporar dos agentes de soporte de temporada de octubre a diciembre
3. Ofrecer consejos dentro de la app que presenten una función nueva cada semana
4. Revisar mensualmente los resultados de retención con el equipo directivo

# Próximos pasos
La Oficina de Estrategia presentará un plan detallado y su presupuesto en la reunión de la dirección de abril.`,
  },
  'report-status': {
    title: 'Relanzamiento del sitio web – Estado del proyecto',
    subtitle:
      'Informe de estado n.º 6 | Periodo: del 1 al 15 de abril de 2026 | Director del proyecto: Ethan Brooks',
    body: `# Resumen
! En plazo | Estado general
! 62 % | Presupuesto utilizado
! 7 de 11 | Hitos completados

El proyecto sigue en plazo para su lanzamiento el 2 de junio. El diseño y los contenidos están terminados; el desarrollo del proceso de pago lleva una semana de retraso sobre lo previsto, pero puede recuperarse durante la fase de pruebas.

# Hitos
| Hito | Responsable | Fecha | Estado |
| Sistema de diseño aprobado | Ava L. | 6 de marzo | Hecho |
| Migración de contenidos | Sam R. | 3 de abril | Hecho |
| Integración del pago | Priya N. | 17 de abril | Con retraso |
| Pruebas de aceptación de usuario | Ethan B. | 8 de mayo | Previsto |
| Lanzamiento | Ethan B. | 2 de junio | Previsto |

# Riesgos e incidencias
> El acceso al entorno de pruebas del proveedor de pagos llegó tarde. Medida: dos desarrolladores pasaron a trabajar en el pago hasta el 24 de abril.

- La traducción al español de las páginas de producto necesita una revisión final
- Hay que reservar las pruebas de carga con el proveedor de alojamiento antes del 25 de abril`,
  },
  'report-minutes': {
    title: 'Reunión semanal del equipo de producto',
    subtitle: 'Acta | 12 de marzo de 2026, 10:00–11:00 | Sala 3B y en línea',
    body: `# Asistentes
Ava Lindqvist (presidenta), Priya Nair, Omar Haddad, Sam Rivera, Grace Thompson (acta)
Excusa su ausencia: Marcus Reed

# Orden del día
1. Revisión de las acciones de la semana pasada
2. Versión 3.2 de la app móvil
3. Opiniones de los clientes de la encuesta de marzo
4. Ruegos y preguntas

# Debate
## Versión 3.2 de la app móvil
Priya informó de que todas las funciones están terminadas. Quedan dos errores menores en el modo sin conexión. El equipo acordó corregirlos antes de la publicación en lugar de aplazarla.
## Opiniones de los clientes
Sam presentó la encuesta de marzo: 412 respuestas, satisfacción de 4,3 sobre 5. La mejora más solicitada es un tema oscuro, seguida de una búsqueda más rápida.

# Decisiones
- La versión 3.2 se publicará el 19 de marzo tras corregir los dos errores
- El tema oscuro se añadirá a la hoja de ruta del segundo trimestre

# Acciones
| Acción | Responsable | Fecha |
| Corregir los errores de sincronización sin conexión | Priya Nair | 16 de marzo |
| Preparar las notas de la versión | Sam Rivera | 18 de marzo |
| Redactar la especificación del tema oscuro | Ava Lindqvist | 26 de marzo |
| Compartir los resultados de la encuesta con soporte | Grace Thompson | 15 de marzo |

Próxima reunión: 19 de marzo de 2026, 10:00, Sala 3B.`,
  },
  'report-research': {
    title: 'Teletrabajo y comunicación en los equipos',
    subtitle:
      'Una encuesta a 240 empleados de pequeñas empresas | R. Okafor y L. Brandt, Westbrook University | Documento de trabajo, febrero de 2026',
    body: `> Resumen. Este trabajo examina cómo influyen el teletrabajo y el trabajo híbrido en la comunicación de las empresas con menos de 50 empleados. A partir de una encuesta a 240 empleados de 31 empresas, observamos que los equipos con un ritmo semanal fijo de reuniones declaran mayor claridad y menos estrés, independientemente de cuántos días trabajen a distancia.

# Introducción
Desde 2020, muchas pequeñas empresas han adoptado el trabajo remoto o híbrido. La mayoría de las investigaciones se centran en grandes organizaciones, pero los equipos pequeños suelen carecer de procesos formales de comunicación. Este estudio se pregunta qué prácticas ayudan a los equipos pequeños a mantenerse alineados.

# Método
Encuestamos a 240 empleados entre septiembre y noviembre de 2025. Los participantes valoraron la claridad de la comunicación, la carga de trabajo y el estrés en una escala de cinco puntos. Agrupamos los equipos según su proporción de trabajo a distancia y sus prácticas de reunión.

# Resultados
| Modalidad de trabajo | Participantes | Claridad (1–5) | Estrés (1–5) |
| Totalmente presencial | 64 | 3,9 | 2,8 |
| Híbrido, ritmo fijo | 98 | 4,2 | 2,5 |
| Híbrido, sin ritmo | 47 | 3,3 | 3,4 |
| Totalmente remoto | 31 | 3,8 | 2,7 |

Los equipos con un ritmo semanal fijo declararon la mayor claridad y el menor estrés. La proporción de días a distancia tuvo un efecto menor que la existencia de reuniones periódicas de equipo.`,
  },
  'report-kpi': {
    title: 'Informe mensual de KPI – marzo de 2026',
    subtitle:
      'Rendimiento del comercio electrónico | Preparado por el equipo de Analítica | 4 de abril de 2026',
    body: `# Aspectos destacados
! 412.800 € | Ingresos (+8 % vs. febrero)
! 3,1 % | Tasa de conversión
! 68,40 € | Valor medio del pedido
! 4,6 / 5 | Valoración de los clientes

# Ventas por canal
| Canal | Pedidos | Ingresos | Variación |
| Tienda online | 4.210 | 287.960 € | +11 % |
| Marketplace | 1.380 | 86.400 € | +4 % |
| Mayorista | 125 | 38.440 € | -2 % |
| Total | 5.715 | 412.800 € | +8 % |

# Sitio web
| Métrica | Febrero | Marzo |
| Sesiones | 172.400 | 184.300 |
| Tasa de rebote | 41 % | 38 % |
| Proporción móvil | 64 % | 66 % |

# Comentarios
- El lanzamiento de la colección de primavera impulsó una segunda quincena muy fuerte
- El canal mayorista fue más bajo porque un cliente importante retrasó su pedido a abril
- Las devoluciones se mantuvieron estables en el 6,2 % de los pedidos`,
  },
  'report-annual': {
    title: 'Informe anual 2025',
    subtitle: 'Crecer juntos, con responsabilidad | Lumen Works Ltd. | Publicado en abril de 2026',
    body: `# Mensaje de nuestro consejero delegado
2025 fue un año de crecimiento sostenido y responsable. Dimos la bienvenida a 1.200 nuevos clientes, abrimos nuestra segunda oficina y redujimos nuestra huella de carbono por tercer año consecutivo. Quiero dar las gracias a nuestro equipo, a nuestros clientes y a nuestros socios por su confianza.

! 18,4 M€ | Ingresos (+21 %)
! 3.900 | Clientes activos
! 142 | Empleados
! -18 % | Emisiones de CO2 por empleado

# Datos financieros destacados
| (en miles de euros) | 2024 | 2025 | Variación |
| Ingresos | 15.200 | 18.400 | +21 % |
| Beneficio bruto | 9.880 | 12.150 | +23 % |
| Resultado de explotación | 1.940 | 2.760 | +42 % |
| Beneficio neto | 1.410 | 2.030 | +44 % |
| Caja a final de año | 4.300 | 5.850 | +36 % |

# Nuestro año en revisión
## Clientes
- Lanzamiento de la incorporación en autoservicio, utilizada por el 70 % de los nuevos clientes
- La satisfacción de los clientes subió de 4,4 a 4,6 sobre 5
## Personas
- Apertura de nuestra nueva oficina en Riverton y contratación de 31 compañeros
- Todos los empleados completaron al menos 40 horas de formación
## Planeta
- 100 % de electricidad renovable en ambas oficinas
- Sustitución del 60 % de los vuelos de negocios por viajes en tren

> Invertiremos cada año el 5 % de nuestro beneficio en formación, comunidades locales y proyectos climáticos.

# Perspectivas para 2026
Esperamos un crecimiento de los ingresos del 15 al 18 %, impulsado por nuestro nuevo producto de analítica y por la expansión a dos regiones vecinas. Seguiremos invirtiendo en nuestro equipo y manteniendo nuestro compromiso de alcanzar las emisiones netas cero en 2030.`,
  },
  'report-proposal': {
    title: 'Propuesta de rediseño del sitio web',
    subtitle:
      'Preparada para Fieldstone Logistics | Harbor & Pine Digital | Propuesta n.º 2026-018 | 2 de abril de 2026',
    body: `# Visión general
El sitio web de Fieldstone es el primer lugar donde los nuevos clientes y los candidatos a un empleo conocen su empresa. Hoy es lento en móvil, difícil de actualizar y no refleja la calidad de su servicio. Proponemos un rediseño completo que haga su sitio rápido, claro y fácil de mantener para su equipo.

# Alcance y calendario
| Fase | Entregables | Duración |
| Descubrimiento | Entrevistas, revisión de analítica, mapa del sitio | 2 semanas |
| Diseño | Actualización de identidad visual, diseño de páginas, prototipo | 4 semanas |
| Desarrollo | Gestor de contenidos, páginas, formularios | 5 semanas |
| Lanzamiento | Pruebas, formación, soporte en la puesta en marcha | 1 semana |

# Inversión
| Concepto | Importe |
| Descubrimiento y diseño | 14.500 € |
| Desarrollo | 21.000 € |
| Formación y soporte al lanzamiento | 2.500 € |
| Total (sin impuestos) | 38.000 € |

> Pago: 40 % a la firma, 40 % a la aprobación del diseño, 20 % en el lanzamiento.

# Por qué Harbor & Pine
! 120+ | sitios web lanzados
! 4,9 / 5 | valoración media de los clientes
! 12 | clientes de logística`,
  },
  'report-quarterly': {
    title: 'Revisión de negocio del primer trimestre de 2026',
    subtitle:
      'Resultados trimestrales y prioridades | Brightline Analytics | Preparado para el consejo, 15 de abril de 2026',
    body: `# El trimestre de un vistazo
! 4,6 M€ | Ingresos (+14 % interanual)
! 118 % | Retención neta de ingresos
! 37 | Nuevos clientes
! 92 % | Proyectos entregados en plazo

# Resultados por producto
| Producto | 1T 2025 | 1T 2026 | Variación |
| Analytics Cloud | 2,10 M€ | 2,55 M€ | +21 % |
| Data Services | 1,30 M€ | 1,42 M€ | +9 % |
| Formación | 0,64 M€ | 0,63 M€ | -2 % |
| Total | 4,04 M€ | 4,60 M€ | +14 % |

# Lo que ha ido bien
- Nuestro mayor contrato hasta la fecha, un acuerdo a tres años con un minorista regional
- Reducción del tiempo medio hasta el primer panel de 21 a 12 días
- El índice de compromiso de los empleados subió a 8,1 sobre 10

# Lo que requiere atención
- Los ingresos de formación están estancados; trasladaremos los cursos a formato online en el segundo trimestre
- La contratación de dos puestos de ingeniero de datos sénior va con retraso sobre lo previsto

> Prioridad del segundo trimestre: lanzar la biblioteca de conectores en autoservicio y alcanzar 5 M€ de ingresos trimestrales.

# Prioridades del segundo trimestre
1. Lanzar la biblioteca de conectores el 15 de mayo
2. Cubrir los dos puestos de ingeniería sénior
3. Poner en marcha el programa de socios con tres consultoras`,
  },
  'report-whitepaper': {
    title: 'Guía práctica para una oficina sin papel',
    subtitle: 'Libro blanco para pequeñas y medianas empresas | Lumen Works Research | mayo de 2026',
    body: `# Por qué el papel cuesta más de lo que cree
Un trabajador de oficina típico imprime unas 10.000 páginas al año. Además del papel y la tinta, los documentos impresos requieren tiempo para archivarlos, buscarlos y compartirlos. Nuestro análisis de 50 pequeñas empresas muestra que pasar a documentos digitales ahorra una media de 3,5 horas por empleado a la semana.

! 3,5 h | ahorradas por empleado cada semana
! 62 % | menos páginas impresas tras un año
! 9 meses | plazo medio de recuperación de la inversión

# Cinco pasos hacia una oficina sin papel
1. Haga un mapa de los documentos que crea, recibe y conserva
2. Elija un único lugar compartido y seguro para cada tipo de documento
3. Digitalice su archivo por lotes, empezando por los ficheros más usados
4. Sustituya las firmas y los formularios en papel por versiones digitales
5. Forme a su equipo y revise los avances cada trimestre

> Empiece por un solo proceso, como las facturas de proveedores, y amplíelo cuando su equipo vea el beneficio.

# Obstáculos habituales
| Obstáculo | Cómo superarlo |
| «Necesitamos papel por motivos legales» | La mayoría de los documentos pueden conservarse en formato digital; consulte la normativa local de conservación |
| Viejos hábitos | Nombre a un impulsor en cada equipo y celebre los logros rápidos |
| Preocupaciones de seguridad | Use cifrado, permisos de acceso y copias de seguridad periódicas |

# Conclusión
Prescindir del papel no es un único proyecto, sino una serie de pequeños cambios prácticos. Las empresas que empiecen ahora trabajarán más rápido, ahorrarán dinero y protegerán mejor su información.`,
  },
  'report-marketing': {
    title: 'Plan de marketing de la campaña de primavera',
    subtitle: 'Lanzamiento de la colección de exterior Linea | Oakline Home Store | marzo – mayo de 2026',
    body: `# Objetivos
! 250.000 € | objetivo de ingresos de la campaña
! 15.000 | nuevos suscriptores del boletín
! 4,5x | retorno objetivo de la inversión publicitaria

# Público objetivo
Propietarios de vivienda de entre 28 y 45 años que viven en zonas residenciales, disfrutan recibiendo a sus amigos y buscan muebles de exterior duraderos y bien diseñados a un precio justo.

# Mensaje clave
> «Su jardín, su segundo salón.» Muebles duraderos, pensados para largas tardes de verano.

# Canales y presupuesto
| Canal | Actividad | Presupuesto |
| Redes sociales | Reels, carruseles y colaboraciones con creadores | 18.000 € |
| Anuncios en buscadores | Campañas de producto y de marca | 12.000 € |
| Correo electrónico | 6 boletines y una serie de bienvenida | 2.500 € |
| En tienda | Expositores y evento de fin de semana de lanzamiento | 7.500 € |
| Total | | 40.000 € |

# Calendario
## Fase de intriga | del 1 al 21 de marzo
- Contenido entre bastidores del estudio de diseño
## Lanzamiento | del 22 de marzo al 30 de abril
- Evento de fin de semana de lanzamiento en tres tiendas y activación de las campañas de pago
## Mantenimiento | mayo
- Fotos de clientes, reseñas y una guía para recibir en verano

# Medición del éxito
Informaremos semanalmente sobre ingresos, inversión publicitaria y suscriptores, y ajustaremos los presupuestos entre canales cada dos semanas.`,
  },
  'report-casestudy': {
    title: 'Caso de éxito: reducir los plazos de entrega un 30 %',
    subtitle: 'Cómo Fieldstone Logistics modernizó su despacho | Brightline Analytics | 2026',
    body: `! -30 % | plazo medio de entrega
! 1,2 M km | ahorrados cada año
! 6 semanas | del arranque a la puesta en marcha

# El cliente
Fieldstone Logistics reparte muebles y electrodomésticos para 40 minoristas desde seis centros de distribución. Sus planificadores organizaban las rutas a mano cada tarde con hojas de cálculo.

# El reto
- Las rutas se planificaban en 3 horas cada tarde, a menudo hasta entrada la noche
- Los camiones iban llenos solo al 68 % de media
- Los clientes recibían una franja de entrega de un día completo

# La solución
Brightline conectó el sistema de pedidos de Fieldstone con un motor de optimización de rutas y creó una pantalla de planificación sencilla para los planificadores. Ahora las rutas se proponen automáticamente en minutos y los planificadores solo revisan las excepciones.

# Los resultados
| Medida | Antes | Después |
| Tiempo de planificación por tarde | 3 horas | 25 minutos |
| Carga media de los camiones | 68 % | 86 % |
| Franja de entrega | Día completo | 2 horas |
| Plazo medio de entrega | 2,7 días | 1,9 días |

> «Ahora planificamos en minutos lo que antes nos llevaba toda la tarde, y a nuestros clientes les encanta la franja de entrega de dos horas.» – Victoria Hayes, Directora de Operaciones, Fieldstone Logistics`,
  },
  'report-board': {
    title: 'Resumen ejecutivo para el consejo',
    subtitle:
      'Trimestre cerrado el 31 de marzo de 2026 | Preparado por la Oficina del Consejero Delegado | Confidencial',
    body: `# Aspectos destacados
! 18,9 M€ | Ingresos trimestrales
! 24,5 % | Margen EBITDA
! 6,2 M€ | Posición de caja

# Resultados financieros
| (en millones de euros) | Presupuesto | Real | Desviación |
| Ingresos | 18,0 | 18,9 | +0,9 |
| Costes operativos | 13,8 | 14,3 | -0,5 |
| EBITDA | 4,2 | 4,6 | +0,4 |
| Inversiones | 1,5 | 1,1 | +0,4 |

# Avances estratégicos
- El nuevo centro de distribución de Riverton abrió en febrero según lo previsto
- La tasa de abandono de clientes bajó al 1,8 % mensual, la más baja en tres años
- La facturación digital cubre ya al 85 % de los clientes

# Decisiones que se solicitan al consejo
1. Aprobar un presupuesto de inversión de 3,2 M€ para la automatización de almacenes en 2026
2. Aprobar el nombramiento de un auditor independiente para los próximos tres años
3. Tomar nota del registro de riesgos actualizado

> Riesgo clave: el precio del combustible subió un 12 % durante el trimestre. La cobertura alcanza el 60 % del consumo previsto hasta diciembre.`,
  },

  'invoice-freelance': {
    title: 'Riley Chen Design',
    subtitle: '22 Example Lane, Portland, OR 97000 | riley.chen@example.com | +1 555 0165',
    body: '',
    invoice: {
      number: '2026-014',
      currency: 'EUR',
      issueDate: '3 de marzo de 2026',
      dueDate: '17 de marzo de 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Oakridge Coffee Roasters\nA la atención de: Lucia Romero\n310 Market Street\nLakeview, CA 90000',
      notes:
        'Pago mediante transferencia bancaria en un plazo de 14 días.\nExample Bank · Cuenta 000-123456-7 · Referencia 2026-014\n¡Gracias por su confianza!',
      items: [
        {
          description: 'Diseño de logotipo – archivos finales en todos los formatos',
          quantity: 1,
          price: 1200,
        },
        { description: 'Manual de marca (24 páginas)', quantity: 1, price: 850 },
        { description: 'Diseño de etiqueta para bolsa de café', quantity: 3, price: 240 },
        { description: 'Rondas de revisión adicionales (horas)', quantity: 4, price: 65 },
      ],
    },
  },
  'invoice-consulting': {
    title: 'Avery Strategy Consulting',
    subtitle: '1 Example Plaza, Suite 210, Lakeview, CA 90000 | billing@example.com | NIF 00-0000000',
    body: '',
    invoice: {
      number: 'ASC-0042',
      currency: 'EUR',
      issueDate: '31 de marzo de 2026',
      dueDate: '30 de abril de 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Fieldstone Logistics Ltd.\nA la atención de: Victor Lang, Consejero Delegado\n9 Example Road\nLakeview, CA 90000',
      notes:
        'Horas según la hoja de registro adjunta de marzo de 2026.\nPago en un plazo de 30 días mediante transferencia bancaria a Example Bank, cuenta 000-765432-1.',
      items: [
        { description: 'Taller de estrategia con el equipo directivo (horas)', quantity: 6, price: 150 },
        { description: 'Análisis de mercado y de la competencia (horas)', quantity: 14, price: 150 },
        { description: 'Redacción del informe y presentación (horas)', quantity: 5.5, price: 150 },
        { description: 'Gastos de viaje (justificantes adjuntos)', quantity: 1, price: 186.4 },
      ],
    },
  },
  'invoice-product': {
    title: 'Greenleaf Home Goods',
    subtitle: '88 Example Boulevard, Riverton, OR 97000 | orders@example.com | +1 555 0102',
    body: '',
    invoice: {
      number: 'GL-10387',
      currency: 'EUR',
      issueDate: '12 de abril de 2026',
      dueDate: '26 de abril de 2026',
      taxRate: 8,
      discount: 5,
      billTo: 'The Corner Pantry\nA la atención de: Mei Tanaka\n14 Harbor Street\nRiverton, OR 97000',
      notes:
        'La mercancía seguirá siendo de nuestra propiedad hasta su pago íntegro.\nSe admiten devoluciones en un plazo de 30 días en su embalaje original.',
      items: [
        { description: 'Juego de tazas de gres (4 piezas)', quantity: 24, price: 18.5 },
        { description: 'Servilletas de lino, pack de 4', quantity: 30, price: 12 },
        { description: 'Tabla de servir de bambú, grande', quantity: 12, price: 34 },
        { description: 'Tarro de cristal para conservas, 1 litro', quantity: 48, price: 6.75 },
      ],
    },
  },
  'invoice-services': {
    title: 'Brightwater Plumbing & Heating',
    subtitle:
      '48 Example Street, Lakeview, CA 90000 | service@example.com | +1 555 0133 | N.º de licencia 000000',
    body: '',
    invoice: {
      number: 'BW-2291',
      currency: 'EUR',
      issueDate: '8 de febrero de 2026',
      dueDate: 'A la recepción',
      taxRate: 7.5,
      discount: 0,
      billTo: 'Hannah Lee\nApartamento 4B, Oakridge Residences\n75 Example Avenue\nLakeview, CA 90000',
      notes:
        'Las piezas tienen una garantía de 12 meses; la mano de obra, de 90 días.\nAceptamos tarjeta, efectivo o transferencia bancaria.',
      items: [
        { description: 'Desplazamiento urgente', quantity: 1, price: 85 },
        { description: 'Mano de obra – reparación de caldera (horas)', quantity: 2.5, price: 70 },
        { description: 'Válvula de presión de repuesto', quantity: 1, price: 48.9 },
        { description: 'Purga de radiadores y revisión del sistema', quantity: 1, price: 40 },
      ],
    },
  },
  'invoice-classic': {
    title: 'Hale & Partners Bookkeeping',
    subtitle: '5 Example Square, Madison, WI 53000 | accounts@example.com | +1 555 0106',
    body: '',
    invoice: {
      number: '000318',
      currency: 'EUR',
      issueDate: '1 de mayo de 2026',
      dueDate: '15 de mayo de 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nA la atención de: Dr. Paul Okafor\n120 Lake Road\nMadison, WI 53000',
      notes: 'Gracias por su continua confianza.\nIndique el número de factura al realizar el pago.',
      items: [
        { description: 'Contabilidad mensual – abril de 2026', quantity: 1, price: 450 },
        { description: 'Gestión de nóminas (empleados)', quantity: 9, price: 18 },
        { description: 'Declaración trimestral de impuestos sobre ventas', quantity: 1, price: 120 },
      ],
    },
  },
  'invoice-agency': {
    title: 'Lumen Works Agency',
    subtitle:
      '200 Harbor Road, Riverton, OR 97000 | finance@example.com | +1 555 0197 | lumenworks.example.com',
    body: '',
    invoice: {
      number: 'LW-2026-041',
      currency: 'EUR',
      issueDate: '1 de abril de 2026',
      dueDate: '15 de abril de 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Maison Clair Cosmetics\nA la atención de: Sophie Laurent, Directora de Marketing\n500 Example Avenue, Floor 12\nNew York, NY 10000',
      notes:
        'Periodo de la iguala: abril de 2026. La inversión publicitaria se factura a coste, con justificantes en el informe mensual.\nPago en un plazo de 14 días a Example Bank, cuenta 000-246810-3.',
      items: [
        { description: 'Iguala mensual – contenidos y redes sociales', quantity: 1, price: 4800 },
        { description: 'Gestión de medios de pago (Meta y Google)', quantity: 1, price: 1500 },
        { description: 'Jornada de fotografía de producto', quantity: 1, price: 1650 },
        { description: 'Inversión publicitaria – abril (repercutida)', quantity: 1, price: 6200 },
        { description: 'Informe mensual de rendimiento', quantity: 1, price: 0 },
      ],
    },
  },
  'invoice-quote': {
    title: 'Fieldstone Builders',
    subtitle:
      '9 Example Road, Lakeview, CA 90000 | quotes@example.com | +1 555 0181 | N.º de licencia 000000',
    body: '',
    invoice: {
      number: 'Q-2026-077',
      currency: 'EUR',
      issueDate: '14 de abril de 2026',
      dueDate: '14 de mayo de 2026',
      taxRate: 10,
      discount: 0,
      billTo: 'Emma and Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        '> Condiciones: 30 % de anticipo a la aceptación, 40 % al terminar la estructura y 30 % a la entrega. Las obras pueden comenzar en un plazo de tres semanas desde la aceptación.\nLos precios incluyen materiales y retirada de residuos. Cualquier trabajo adicional se presupuestará por separado antes de su inicio.',
      items: [
        { description: 'Preparación del solar y excavación', quantity: 1, price: 3200 },
        { description: 'Cimentación de hormigón (m²)', quantity: 28, price: 145 },
        { description: 'Estructura de madera y aislamiento (m²)', quantity: 28, price: 310 },
        { description: 'Cubierta con claraboya', quantity: 1, price: 5400 },
        { description: 'Instalación eléctrica', quantity: 1, price: 2850 },
        { description: 'Acabados interiores y pintura (m²)', quantity: 28, price: 95 },
      ],
    },
  },
  'invoice-photo': {
    title: 'Noa Bennett Photography',
    subtitle: 'noa@example.com | +1 555 0137 | noabennett.example.com',
    body: '',
    invoice: {
      number: 'NB-0612',
      currency: 'EUR',
      issueDate: '20 de junio de 2026',
      dueDate: '4 de julio de 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emily Carter and James Wood\n7 Orchard Road\nLakeview, CA 90000',
      notes:
        'Boda del 13 de junio de 2026. Su galería online seguirá disponible durante 12 meses.\n¡Con nuestros mejores deseos para su nueva vida juntos!',
      items: [
        { description: 'Cobertura de boda de día completo (10 horas)', quantity: 1, price: 2400 },
        { description: 'Segundo fotógrafo', quantity: 1, price: 600 },
        { description: 'Galería online editada (más de 500 fotos)', quantity: 1, price: 0 },
        { description: 'Álbum de fotos encuadernado en lino, 30 páginas', quantity: 1, price: 480 },
      ],
    },
  },
  'invoice-it': {
    title: 'Brightline IT Services',
    subtitle: '200 Harbor Road, Riverton, OR 97000 | support@example.com | +1 555 0174',
    body: '',
    invoice: {
      number: 'BIT-5530',
      currency: 'EUR',
      issueDate: '1 de junio de 2026',
      dueDate: '1 de julio de 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Lakeside Dental Clinic\nA la atención de: Responsable de la clínica\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Periodo del servicio: junio de 2026. Horario de soporte: de lunes a viernes, de 8:00 a 18:00.\nPago mediante domiciliación bancaria en la fecha de vencimiento.',
      items: [
        { description: 'Soporte informático gestionado (por dispositivo)', quantity: 25, price: 32 },
        { description: 'Licencias de software de oficina (por usuario)', quantity: 18, price: 12.5 },
        { description: 'Almacenamiento de copias de seguridad en la nube (por TB)', quantity: 2, price: 45 },
        { description: 'Visita presencial – ampliación de red (horas)', quantity: 3, price: 95 },
        { description: 'Suscripción de seguridad del cortafuegos', quantity: 1, price: 60 },
      ],
    },
  },
  'invoice-legal': {
    title: 'Whitlock & Hale Advisors',
    subtitle: '1 Example Plaza, Suite 900, Boston, MA 02000 | accounts@example.com | +1 555 0109',
    body: '',
    invoice: {
      number: 'WH-26-0193',
      currency: 'EUR',
      issueDate: '30 de abril de 2026',
      dueDate: '30 de mayo de 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Granite Ridge Manufacturing\nA la atención de: Departamento Jurídico\n400 Example Parkway\nChicago, IL 60000',
      notes:
        'Asunto: renegociación del contrato con proveedores (ref. GR-2026-07).\nEl registro detallado de horas está disponible previa solicitud.',
      items: [
        { description: 'Revisión del contrato y marcado de cambios (horas)', quantity: 7.5, price: 280 },
        { description: 'Reuniones de negociación (horas)', quantity: 4, price: 280 },
        { description: 'Memorando de investigación jurídica', quantity: 1, price: 950 },
        { description: 'Gastos de presentación y mensajería', quantity: 1, price: 64.5 },
      ],
    },
  },
  'invoice-wholesale': {
    title: 'Greenleaf Wholesale',
    subtitle:
      '88 Example Boulevard, Riverton, OR 97000 | trade@example.com | +1 555 0102 | Cuenta profesional TA-2201',
    body: '',
    invoice: {
      number: 'GW-77814',
      currency: 'EUR',
      issueDate: '5 de mayo de 2026',
      dueDate: '4 de junio de 2026',
      taxRate: 0,
      discount: 10,
      billTo: 'Oakline Home Store\nA la atención de: Compras\n75 Industrial Way\nLakeview, CA 90000',
      notes:
        'Descuento profesional del 10 % aplicado. Entrega en palés en un plazo de 5 días laborables.\nCertificado de reventa archivado: sin impuesto sobre ventas.',
      items: [
        { description: 'Plato llano de gres, juego de 6 (SKU SW-206)', quantity: 40, price: 42 },
        { description: 'Mantel de lino 140 x 240 cm (SKU LN-240)', quantity: 60, price: 28.5 },
        { description: 'Jarra de cristal 1 litro (SKU GC-100)', quantity: 120, price: 9.8 },
        { description: 'Juego de cubiertos de bambú (SKU BC-024)', quantity: 80, price: 15.25 },
        { description: 'Entrega en palé', quantity: 2, price: 95 },
      ],
    },
  },
  'invoice-interior': {
    title: 'Atelier Lumen Interiors',
    subtitle: '14 Example Mews, Lakeview, CA 90000 | hello@example.com | +1 555 0156',
    body: '',
    invoice: {
      number: 'AL-2026-09',
      currency: 'EUR',
      issueDate: '15 de octubre de 2026',
      dueDate: '29 de octubre de 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emma and Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        'Ha sido un placer diseñar su casa con ustedes.\nPago mediante transferencia bancaria a Example Bank, cuenta 000-112233-4.',
      items: [
        {
          description: 'Concepto de diseño de interiores y paneles de inspiración',
          quantity: 1,
          price: 2800,
        },
        { description: 'Selección de mobiliario e iluminación (honorarios)', quantity: 1, price: 1900 },
        { description: 'Dirección del proyecto (horas)', quantity: 22, price: 85 },
        { description: 'Jornada de estilismo con complementos', quantity: 1, price: 750 },
      ],
    },
  },
};

// The ATS-safe resume (Resume Builder) shows the classic one-column sample: same content, plainer design.
samples['resume-ats'] = samples['resume-classic'];

export default samples;
