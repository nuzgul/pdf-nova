import Link from '@/i18n/Link';
import { siteConfig } from '@/config/site';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Quiénes somos',
    body: (
      <>
        <p>
          {siteConfig.name} es publicado por un desarrollador individual con sede en Francia («nosotros»).
          Esta política abarca la <strong>aplicación Android PDF NOVA</strong> (paquete{' '}
          <code>com.pdfnova.app</code>) y el sitio web <strong>pdf-nova.com</strong>. Somos el responsable del
          tratamiento de los datos personales descritos aquí.
        </p>
        <p>
          Contacto para cualquier asunto de esta política: <Mail subject="Privacidad" />.
        </p>
      </>
    ),
  },
  {
    id: 'summary',
    title: 'La versión corta',
    body: (
      <ul>
        <li>
          La mayoría de las herramientas se ejecutan por completo en su teléfono o en su navegador. Esos
          archivos nunca se suben.
        </li>
        <li>
          Un archivo o un texto sale de su dispositivo solo cuando usted inicia una función que necesita un
          servidor (IA en la nube, conversión en la nube, unidades en la nube, Vault Sync). La aplicación
          pregunta antes e indica qué se enviará.
        </li>
        <li>
          No necesita una cuenta. Sin ella, no conservamos ningún dato personal suyo en nuestros servidores.
        </li>
        <li>
          La aplicación Android gratuita muestra anuncios de Google. Los anuncios nunca reciben sus
          documentos. Pro elimina los anuncios.
        </li>
        <li>No vendemos datos personales ni usamos sus documentos para entrenar modelos de IA.</li>
      </ul>
    ),
  },
  {
    id: 'files',
    title: 'Sus documentos',
    body: (
      <>
        <p>
          <strong>Aplicación Android.</strong> La visualización, el escaneo, el OCR, la edición, la firma, la
          ocultación de contenido, las herramientas de páginas, la conversión desde y hacia imágenes y texto,
          la comparación, la lectura en voz alta y la búsqueda con IA en el dispositivo se ejecutan en su
          teléfono. Los archivos que abre se copian en el almacenamiento privado de la aplicación; el original
          en otro lugar nunca se modifica. La copia de seguridad y la transferencia de dispositivo de Android
          están desactivadas para la aplicación, por lo que estos archivos no acaban en su copia de seguridad
          de Google. Las firmas guardadas se conservan solo si marca «Guardar en la bóveda». Las contraseñas
          de los PDF se conservan solo en la memoria. Los archivos de trabajo temporales se eliminan en cada
          inicio.
        </p>
        <p>
          <strong>Sitio web.</strong> Las herramientas locales (por ejemplo, Unir, Dividir, Comprimir, OCR,
          Proteger y el conversor de PDF a Word en el navegador) procesan el archivo en su navegador y no
          suben nada. Para sobrevivir a una actualización de la página, el PDF abierto y su última versión
          guardada se conservan en el almacenamiento de su navegador (IndexedDB) hasta 24 horas, y se eliminan
          cuando usted elige Cerrar documento. Las firmas guardadas se conservan solo si usted lo decide.
        </p>
      </>
    ),
  },
  {
    id: 'server-features',
    title: 'Funciones que envían datos a un servidor',
    body: (
      <>
        <p>
          Estas se ejecutan solo cuando usted las inicia. En la aplicación, el modo sin conexión las desactiva
          todas.
        </p>
        <ul>
          <li>
            <strong>IA en la nube</strong> (resúmenes, preguntas, tareas y material de estudio más allá del
            modo en el dispositivo): la aplicación envía los pasajes del documento que coinciden con su
            solicitud, junto con su pregunta, al servidor de PDF NOVA, que los reenvía a un proveedor de
            modelos de IA (Cloudflare Workers AI, o Groq cuando está habilitado). No se envía el archivo
            completo. La aplicación pide primero su consentimiento; puede retirarlo en Ajustes. No conservamos
            el texto, las preguntas ni las respuestas. En el sitio web, las funciones de IA (cuando están
            disponibles) envían el texto extraído, el nombre del archivo y su pregunta a nuestro proveedor de
            IA, Groq.
          </li>
          <li>
            <strong>Conversión en la nube</strong> (por ejemplo, de Word, Excel o PowerPoint a PDF y
            viceversa, cuando el conversor en el dispositivo no puede hacerlo): el archivo que eligió se sube
            por HTTPS a nuestro servidor de conversión (LibreOffice) o, para algunos formatos, a Adobe PDF
            Services, y se elimina después de devolver el resultado. La aplicación pregunta antes de la
            primera subida. Los conversores de servidor del sitio web funcionan del mismo modo; un motor
            opcional de alta fidelidad puede usar CloudConvert. Cada herramienta indica, antes de la subida,
            que el archivo saldrá de su navegador.
          </li>
          <li>
            <strong>Página web a PDF</strong> (aplicación): la aplicación descarga la dirección que usted
            introduce directamente desde ese sitio web.
          </li>
          <li>
            <strong>Unidades en la nube</strong> (Google Drive, OneDrive, SharePoint, Dropbox): los archivos
            se mueven directamente entre su dispositivo y la unidad que conectó; no pasan por nuestros
            servidores. Los tokens de acceso se conservan en el almacenamiento cifrado de la aplicación y se
            eliminan cuando usted se desconecta. La aplicación abre solo los archivos que usted elige y guarda
            solo donde usted lo indica. En pdf-nova.com, usted inicia sesión en la propia página de Google,
            Dropbox o Microsoft de la unidad; el acceso que concede se conserva solo en la memoria de la
            pestaña del navegador abierta y se olvida cuando se desconecta o cierra la pestaña.
          </li>
          <li>
            <strong>Vault Sync</strong> (aplicación, con una cuenta): los documentos se cifran en su
            dispositivo antes de subirse. Nuestro servidor almacena solo datos cifrados y no puede leer sus
            documentos ni sus nombres.
          </li>
        </ul>
        <p>
          Los proveedores externos aplican sus propios plazos de conservación; los elegimos y configuramos
          para que el contenido se use solo para devolverle su resultado.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Cuentas',
    body: (
      <>
        <p>Todas las herramientas locales funcionan sin una cuenta.</p>
        <p>
          <strong>Cuenta de la aplicación (opcional).</strong> El inicio de sesión (correo electrónico y
          contraseña, Google o Microsoft) lo gestiona Google Firebase Authentication, que conserva su
          dirección de correo electrónico, su nombre, el proveedor de inicio de sesión y un ID de usuario.
          Nuestro servidor almacena solo lo que necesitan las funciones de la cuenta: su ID de usuario, el
          estado de su compra en Google Play (para darle Pro en todos sus dispositivos), pequeñas preferencias
          de la aplicación y los datos de Vault Sync, que están cifrados. Puede eliminar la cuenta en la
          aplicación en cualquier momento; consulte <Link href="/delete-account">Eliminar su cuenta</Link>.
        </p>
        <p>
          <strong>Cuenta del sitio web (opcional).</strong> En pdf-nova.com puede registrarse con un correo
          electrónico y una contraseña, o continuar con Google, Microsoft o Facebook. Almacenamos su dirección
          de correo electrónico, su nombre, una contraseña con hash (nunca la contraseña en sí) o el proveedor
          de inicio de sesión que usó, su plan y sus sesiones activas (con la dirección IP y el tipo de
          navegador, para que pueda ver y cerrar la sesión de sus dispositivos). Cuando continúa con Google,
          Microsoft o Facebook, ese proveedor comparte solo su nombre, su dirección de correo electrónico y el
          enlace de su foto de perfil; no pedimos nada más y nunca publicamos ni leemos nada en esa cuenta.
          Puede desconectar un proveedor o eliminar su cuenta en su página de Cuenta en cualquier momento.
        </p>
        <p>
          El uso que hace PDF NOVA de la información recibida de las API de Google (inicio de sesión y Google
          Drive) cumple la{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noopener noreferrer"
          >
            Política de datos de usuario de los servicios de API de Google
          </a>
          , incluidos los requisitos de uso limitado. Los archivos de Google Drive que abre o guarda nunca se
          envían a nuestro servidor, ni se usan para publicidad ni para entrenar modelos de IA.
        </p>
      </>
    ),
  },
  {
    id: 'purchases',
    title: 'Compras',
    body: (
      <p>
        PDF NOVA Pro en la aplicación se vende a través de Google Play. Google gestiona el pago; nunca vemos
        los datos de su tarjeta ni de su banco. La aplicación y nuestro servidor reciben de Google Play el
        producto, el token de compra y su estado para poder comprobar que Pro está activo. La propia política
        de privacidad de Google se aplica al pago.
      </p>
    ),
  },
  {
    id: 'ads',
    title: 'Publicidad (aplicación Android gratuita)',
    body: (
      <>
        <p>
          La versión gratuita de la aplicación muestra anuncios de <strong>Google AdMob</strong>, incluidos
          anuncios opcionales con recompensa que desbloquean documentos o pasos de IA adicionales. Para
          mostrar y medir anuncios y para prevenir el fraude, Google puede recopilar el ID de publicidad de su
          dispositivo, su dirección IP, información del dispositivo y de la aplicación, y cómo interactúa con
          los anuncios. Las solicitudes de anuncios hechas por PDF NOVA nunca incluyen sus documentos ni su
          contenido.
        </p>
        <p>
          En el Espacio Económico Europeo, el Reino Unido y Suiza, se le pide su consentimiento antes de
          mostrar anuncios personalizados, y puede cambiar su elección en cualquier momento en Ajustes &rarr;
          «Opciones de privacidad de anuncios». También puede restablecer o eliminar su ID de publicidad en
          los ajustes de Android. Cuando ve un anuncio con recompensa, Google lo confirma a nuestro servidor
          para que la recompensa no pueda falsificarse; conservamos esa confirmación con un ID de instalación
          aleatorio (o el ID de su cuenta), el tipo de recompensa y la hora. Pro elimina todos los anuncios.
        </p>
        <p>
          Más información:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            cómo usa Google la información de las aplicaciones que utilizan sus servicios
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'website-ads',
    title: 'Publicidad (sitio web)',
    body: (
      <>
        <p>
          Los visitantes del plan gratuito de pdf-nova.com pueden ver anuncios de{' '}
          <strong>Google AdSense</strong> debajo de las herramientas y entre las secciones de las páginas. Los
          planes de pago (Pro, De por vida, Enterprise) no ven anuncios. Para mostrar y medir los anuncios y
          prevenir el fraude, Google y sus socios pueden usar cookies o tecnologías similares y recibir su
          dirección IP e información del navegador, y &mdash; con su consentimiento cuando la ley lo exija
          (Espacio Económico Europeo, Reino Unido, Suiza) &mdash; usarlas para personalizar los anuncios.
          Puede dar, rechazar o cambiar su consentimiento en cualquier momento en el mensaje de consentimiento
          de Google. Las solicitudes de anuncios nunca incluyen sus documentos ni su contenido.
        </p>
        <p>
          Para cada espacio publicitario contamos, por día, cuántos anuncios se solicitaron y si se mostró
          alguno. Estos contadores no contienen ningún identificador, dirección IP, cuenta ni dirección de
          página.
        </p>
        <p>
          Más información:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            cómo utiliza Google la información de los sitios que usan sus servicios
          </a>
          . Puede desactivar los anuncios personalizados en{' '}
          <a href="https://adssettings.google.com" rel="noopener noreferrer">
            adssettings.google.com
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies del sitio web y almacenamiento del navegador',
    body: (
      <>
        <p>
          Aparte de las cookies publicitarias que Google puede instalar a los visitantes del plan gratuito
          (vea «Publicidad (sitio web)», con consentimiento cuando se requiera), el sitio web no usa cookies
          analíticas ni otros rastreadores de terceros (sus propias estadísticas de uso no usan cookies, vea
          «Datos técnicos y registros»). Usa solo:
        </p>
        <ul>
          <li>
            el almacenamiento local de su navegador para preferencias como el tema claro u oscuro y las
            fuentes recientes;
          </li>
          <li>IndexedDB para la recuperación de documentos durante 24 horas descrita arriba;</li>
          <li>
            cuando se abran las cuentas del sitio web, una cookie de inicio de sesión (
            <code>pdfnova.session_token</code>, válida 7 días) que mantiene su sesión iniciada.
          </li>
        </ul>
        <p>
          Son estrictamente necesarios para las funciones que usted utiliza y no requieren consentimiento. Las
          cookies publicitarias se rigen por el mensaje de consentimiento de Google.
        </p>
        <p>
          <strong>Vídeo tutorial (YouTube).</strong> La página «Editar texto de PDF» puede mostrar un vídeo
          tutorial alojado en YouTube. No se carga nada desde YouTube hasta que usted hace clic en el vídeo.
          Cuando hace clic en él, el reproductor se carga desde youtube-nocookie.com, el modo de privacidad
          mejorada de YouTube: Google recibe entonces su dirección IP e información sobre su navegador, y
          puede almacenar datos en su dispositivo para reproducir el vídeo, conforme a la propia política de
          privacidad de Google.
        </p>
      </>
    ),
  },
  {
    id: 'technical',
    title: 'Datos técnicos y registros',
    body: (
      <>
        <p>
          Como cualquier servicio en línea, nuestros servidores reciben su dirección IP e información básica
          de la solicitud (hora, dirección solicitada, versión del navegador o de la aplicación, resultado).
          La usamos para prestar el servicio, limitar el abuso (por ejemplo, límites de frecuencia por IP) y
          corregir errores, y la conservamos solo durante un breve tiempo. Nunca registramos el contenido de
          los documentos, el texto extraído, los nombres de archivo, las contraseñas ni las preguntas y
          respuestas de la IA. La aplicación Android no contiene ningún SDK de análisis ni de informes de
          fallos.
        </p>
        <p>
          <strong>Estadísticas de uso de la aplicación Android.</strong> Salvo que lo desactive en la
          aplicación (Ajustes &rarr; «Compartir estadísticas de uso anónimas»), la aplicación Android envía a
          nuestro servidor recuentos anónimos de las funciones utilizadas (por ejemplo, «unir usado 2 veces»)
          junto con la versión de la aplicación, cuando la aplicación pasa a segundo plano. No contienen
          ningún identificador de usuario, dispositivo, instalación ni publicidad, ninguna dirección IP,
          ningún documento, nombre de archivo ni texto, y no pueden vincularse con usted. En el modo sin
          conexión no se envía nada.
        </p>
        <p>
          <strong>Estadísticas de uso del sitio web.</strong> Para saber cuántas personas visitan pdf-nova.com
          y qué herramientas se usan, el sitio web envía a nuestro propio servidor un breve aviso cuando se
          abre una página (qué página, sin nada de lo que sigue a su dirección y, para la primera página de
          una visita, el nombre del sitio web del que viene, por ejemplo google.com), cuando una herramienta
          termina una tarea (el nombre de la herramienta y si funcionó) y cuando se rechaza una solicitud
          porque requiere un plan de pago. El servidor también anota si el dispositivo es un teléfono, una
          tableta o un ordenador, a partir de la versión del navegador. No contiene nada sobre sus archivos:
          ni nombres, ni contenidos, ni textos, ni tamaños, ni ajustes. No se usa ninguna cookie ni
          almacenamiento del navegador y no interviene ningún tercero. Cada aviso también se guarda en un
          registro de visitas con su dirección IP, el país al que corresponde (consultado en nuestro propio
          servidor en una copia de la base de datos DB-IP, por lo que la dirección no se envía a nadie), la
          hora, el tipo de dispositivo, su sistema operativo y el navegador (por ejemplo, Android y Chrome),
          el sitio del que viene en la primera página de una visita (por ejemplo, google.com), la página o
          herramienta, si la herramienta funcionó y, si ha iniciado sesión, su cuenta y su plan. Usamos este
          registro para la seguridad, para prevenir abusos y para saber de qué países vienen nuestros
          visitantes; solo nuestros Super Admins y Admins pueden verlo, y cada entrada se elimina a los 30
          días. Las estadísticas que conservamos más tiempo contienen el país, pero nunca la dirección: para
          los visitantes sin cuenta, el servidor convierte la dirección IP y la versión del navegador en un
          código aleatorio que cambia cada día (la clave se elimina a medianoche); para los usuarios con
          sesión iniciada, la estadística se vincula a la cuenta y a su plan. Si su navegador envía Global
          Privacy Control o Do Not Track, no se registra nada.
        </p>
        <p>
          <strong>Descargas gratis de Editar PDF.</strong> Para contar las 3 descargas diarias gratis de
          Editar PDF, nuestro servidor guarda, solo para el día actual y el anterior, el número de descargas
          junto al mismo tipo de código aleatorio diario (o a su cuenta, si ha iniciado sesión). No contiene
          ninguna dirección IP ni nada sobre sus archivos.
        </p>
      </>
    ),
  },
  {
    id: 'permissions',
    title: 'Permisos de Android',
    body: (
      <ul>
        <li>
          <strong>Cámara</strong>: solo para el escáner de documentos, solicitado la primera vez que lo usa.
        </li>
        <li>
          <strong>Internet y estado de la red</strong>: anuncios, compras y las funciones en línea opcionales
          descritas arriba.
        </li>
        <li>
          <strong>Biometría</strong> (bloqueo opcional de la aplicación): la verificación la realiza Android;
          PDF NOVA nunca recibe ni almacena datos biométricos.
        </li>
      </ul>
    ),
  },
  {
    id: 'providers',
    title: 'Proveedores de servicios',
    body: (
      <>
        <p>Usamos estos proveedores, cada uno solo para el fin indicado:</p>
        <ul>
          <li>
            <strong>Google</strong> (Firebase Authentication, AdMob, Google Play Billing): cuentas, anuncios,
            compras.
          </li>
          <li>
            <strong>Cloudflare</strong>: aloja el servidor de la aplicación (datos de cuenta, Vault Sync,
            solicitudes de IA) y ejecuta Cloudflare Workers AI.
          </li>
          <li>
            <strong>Groq</strong> y <strong>Anthropic</strong>: respuestas de IA, cuando esos motores están
            habilitados.
          </li>
          <li>
            <strong>Adobe PDF Services</strong> y <strong>CloudConvert</strong>: algunas conversiones en la
            nube, cuando están habilitados.
          </li>
          <li>
            <strong>OVH</strong> (Francia): aloja pdf-nova.com y nuestro propio servidor de conversión.
          </li>
          <li>
            <strong>YouTube</strong> (Google): el reproductor del vídeo tutorial de la página «Editar texto de
            PDF», solo después de que usted haga clic en el vídeo.
          </li>
          <li>
            <strong>Google, Microsoft, Dropbox</strong>: solo si usted conecta su propia unidad en la nube o
            inicia sesión con ellos; sus políticas de privacidad se aplican a esas cuentas.
          </li>
        </ul>
        <p>
          Algunos proveedores tratan datos fuera de su país, incluso en Estados Unidos. Cuando la ley lo
          exige, las transferencias se basan en las cláusulas contractuales tipo de los proveedores o en
          garantías equivalentes.
        </p>
      </>
    ),
  },
  {
    id: 'legal-bases',
    title: 'Por qué usamos sus datos (bases jurídicas)',
    body: (
      <ul>
        <li>Para prestar las funciones que usted solicita, su cuenta y Pro (ejecución de un contrato).</li>
        <li>
          Para enviar contenido a la IA o a la conversión en la nube, y para anuncios personalizados cuando se
          exige (su consentimiento).
        </li>
        <li>
          Para la seguridad, la prevención del fraude, la corrección de errores, las estadísticas agregadas de
          uso del sitio web y de la aplicación Android, y el registro de visitas (nuestros intereses
          legítimos).
        </li>
        <li>Para conservar los registros que exige la ley (obligación legal).</li>
      </ul>
    ),
  },
  {
    id: 'retention',
    title: 'Cuánto tiempo conservamos los datos',
    body: (
      <ul>
        <li>Archivos en su dispositivo: hasta que los elimine o desinstale la aplicación.</li>
        <li>Archivos enviados para conversión o IA: solo mientras se ejecuta la solicitud.</li>
        <li>
          Datos de la cuenta, estado Pro, preferencias y datos de Vault Sync: hasta que elimine la cuenta (o
          la bóveda).
        </li>
        <li>
          Confirmaciones de anuncios con recompensa: el tiempo necesario para prevenir el fraude de
          recompensas.
        </li>
        <li>Registros del servidor: un breve tiempo, por seguridad y para resolver problemas.</li>
        <li>
          Registro de visitas del sitio web (dirección IP, país, tipo de dispositivo, sistema operativo,
          navegador, sitio de procedencia, página o herramienta): 30 días, y después se elimina.
        </li>
        <li>
          Estadísticas de uso del sitio web (sin direcciones IP): hasta 13 meses, y después se eliminan.
        </li>
        <li>Recuentos de uso de la aplicación Android: hasta 3 meses, y después se eliminan.</li>
        <li>
          Solicitudes de soporte (sitio web): los archivos adjuntos, 90 días después de cerrarse la solicitud;
          la solicitud, 2 años después de cerrarse; ambos de inmediato si elimina su cuenta.
        </li>
      </ul>
    ),
  },
  {
    id: 'security',
    title: 'Seguridad',
    body: (
      <p>
        Todo el tráfico usa HTTPS. Vault Sync está cifrado de extremo a extremo. Los tokens de las unidades en
        la nube y las claves de Vault Sync están protegidos por Android Keystore. Las acciones sensibles de la
        cuenta le piden que vuelva a iniciar sesión. Ningún sistema es perfectamente seguro; si una brecha
        afecta a sus datos, se lo comunicaremos a usted y a las autoridades según exija la ley.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Sus derechos',
    body: (
      <>
        <p>
          Puede solicitar el acceso, la rectificación, la exportación o la supresión de sus datos personales,
          oponerse a su uso o limitarlo, y retirar su consentimiento en cualquier momento (esto no afecta a lo
          realizado antes). Muchas de estas opciones ya están integradas: eliminar documentos y firmas en la
          aplicación, eliminar su cuenta, cambiar las opciones de anuncios o desactivar las funciones en la
          nube.
        </p>
        <p>
          Para cualquier otra cosa, escriba a <Mail subject="Solicitud de privacidad" />. Respondemos en un
          plazo de 30 días. También puede presentar una reclamación ante su autoridad de protección de datos
          (en Francia, la CNIL; en otros países, la autoridad de su país).
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Menores',
    body: (
      <p>
        PDF NOVA no está dirigido a menores de 13 años (o a la edad mínima superior de su país) y no
        recopilamos a sabiendas sus datos personales. Si cree que un menor ha creado una cuenta, contáctenos y
        la eliminaremos.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Cambios en esta política',
    body: (
      <p>
        Actualizaremos esta página cuando el producto cambie, con una nueva fecha de «Última actualización».
        Si un cambio afecta a cómo usamos los datos que ya nos ha proporcionado, se lo comunicaremos en la
        aplicación o en el sitio web antes de que entre en vigor.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Política de privacidad',
  description:
    'Cómo la aplicación Android PDF NOVA y pdf-nova.com tratan sus archivos y datos personales: qué permanece en su dispositivo, qué llega a un servidor y cuándo, anuncios, cuentas y sus derechos.',
  eyebrow: 'Privacidad por diseño',
  intro: (
    <p>
      PDF NOVA está diseñado para que sus documentos permanezcan en su dispositivo. Esta página explica qué
      tratamos, cuándo y por qué. Consulte también las <Link href="/terms">Condiciones de uso</Link>.
    </p>
  ),
  sections,
};
export default doc;
