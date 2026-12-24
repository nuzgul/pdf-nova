import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Acuerdo',
    body: (
      <p>
        Estas condiciones se aplican a la aplicación Android PDF NOVA y al sitio web pdf-nova.com (en
        conjunto, «PDF NOVA»), publicados por un desarrollador individual con sede en Francia («nosotros»). Al
        usar PDF NOVA, usted acepta estas condiciones y nuestra{' '}
        <Link href="/privacy">Política de privacidad</Link>. Si no las acepta, no use PDF NOVA.
      </p>
    ),
  },
  {
    id: 'service',
    title: 'El servicio',
    body: (
      <p>
        PDF NOVA ofrece herramientas para ver, crear, editar, convertir, organizar, firmar, proteger y
        comprender documentos. La mayoría de las herramientas son gratuitas; algunas funciones o límites más
        altos requieren PDF NOVA Pro. Algunas funciones necesitan conexión a internet o un servidor, como se
        indica en cada herramienta. Mejoramos PDF NOVA de forma continua, por lo que las funciones pueden
        añadirse, modificarse o eliminarse. También podemos limitar el uso para mantener el servicio
        disponible para todos (por ejemplo, el tamaño de los archivos, el número de documentos o las
        solicitudes de IA).
      </p>
    ),
  },
  {
    id: 'content',
    title: 'Su contenido',
    body: (
      <>
        <p>
          Sus documentos siguen siendo suyos. No reclamamos ninguna propiedad sobre ellos. Cuando usa una
          función que envía contenido a un servidor, usted nos autoriza a nosotros y a nuestros proveedores a
          procesar ese contenido únicamente para devolverle su resultado, como se describe en la Política de
          privacidad.
        </p>
        <p>
          Usted es responsable de los documentos con los que trabaja y debe tener derecho a usarlos,
          editarlos, convertirlos o compartirlos. Conserve sus propias copias de los archivos importantes: PDF
          NOVA nunca modifica el original que usted abre, pero no podemos garantizar que un archivo guardado
          solo en la aplicación no se pierda nunca (por ejemplo, si desinstala la aplicación o borra su
          almacenamiento).
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Uso aceptable',
    body: (
      <>
        <p>Usted se compromete a no:</p>
        <ul>
          <li>usar PDF NOVA para nada ilegal, ni para procesar contenido que no tenga derecho a procesar;</li>
          <li>quitar la protección de documentos que no esté autorizado a abrir o modificar;</li>
          <li>crear documentos o firmas falsificados, fraudulentos o engañosos;</li>
          <li>subir malware o contenido diseñado para dañar nuestros servidores o a otros usuarios;</li>
          <li>
            sobrecargar o atacar nuestros servidores, usar medios automatizados para acceder a ellos más allá
            del uso normal, ni eludir los límites, los anuncios o las recompensas;
          </li>
          <li>
            copiar, revender o aplicar ingeniería inversa a PDF NOVA, salvo cuando la ley lo permita
            expresamente.
          </li>
        </ul>
        <p>Podemos suspender el acceso o una cuenta que incumpla estas normas.</p>
      </>
    ),
  },
  {
    id: 'accounts',
    title: 'Cuentas',
    body: (
      <p>
        La cuenta es opcional. Si crea una, proporcione información exacta, mantenga su contraseña segura e
        infórmenos si cree que otra persona ha usado su cuenta. Debe tener al menos 13 años (o la edad mínima
        superior de su país) para crear una cuenta. Puede eliminar su cuenta en cualquier momento; consulte{' '}
        <Link href="/delete-account">Eliminar su cuenta</Link>.
      </p>
    ),
  },
  {
    id: 'pro',
    title: 'PDF NOVA Pro y pagos',
    body: (
      <>
        <p>En la aplicación Android, PDF NOVA Pro se vende a través de Google Play:</p>
        <ul>
          <li>
            <strong>Los planes mensual y anual</strong> son suscripciones que se renuevan automáticamente al
            final de cada período hasta que usted las cancele. Puede cancelar en cualquier momento en Google
            Play &rarr; Pagos y suscripciones; Pro sigue activo hasta el final del período ya pagado.
          </li>
          <li>
            <strong>De por vida</strong>, cuando se ofrece, es una compra única que desbloquea Pro mientras se
            ofrezca PDF NOVA Pro.
          </li>
          <li>
            Google Play muestra los precios, los impuestos y cualquier prueba gratuita antes de que usted
            compre. Si se ofrece una prueba, la suscripción comienza al final de la prueba, a menos que
            cancele antes.
          </li>
          <li>
            Los pagos, los reembolsos y las consultas de facturación los gestiona Google conforme a las
            condiciones y a la política de reembolso de Google Play. Desinstalar la aplicación no cancela una
            suscripción.
          </li>
        </ul>
        <p>
          Si inicia sesión, su compra de Pro puede usarse en sus otros dispositivos con la misma cuenta. Si
          cambiamos el precio de una suscripción, Google Play se lo comunica con antelación y usted puede
          cancelar antes de que se aplique el nuevo precio.
        </p>
      </>
    ),
  },
  {
    id: 'web-purchases',
    title: 'Comprar en pdf-nova.com',
    body: (
      <>
        <p>
          En el sitio web, PDF NOVA Pro, Pro de por vida y Enterprise los vendemos nosotros. Los pagos los
          procesa Stripe; nunca vemos ni guardamos los datos de su tarjeta. Necesita una cuenta con una
          dirección de correo verificada. El precio, la moneda y los impuestos aplicables se muestran en la
          página de <Link href="/pricing">Precios</Link> y de nuevo en la página de pago antes de pagar.
        </p>
        <ul>
          <li>
            <strong>Los planes mensuales</strong> (Pro, Enterprise) se renuevan automáticamente cada mes y se
            cargan a su método de pago hasta que los cancele. Puede cancelar en cualquier momento en Cuenta
            &rarr; Gestionar la facturación; su plan sigue activo hasta el final del mes ya pagado y no se
            reembolsa el resto de ese mes. También puede cambiar allí entre Pro y Enterprise.
          </li>
          <li>
            Si falla un pago de renovación, Stripe lo reintenta durante un breve periodo y su plan sigue
            activo mientras tanto. Si sigue fallando, la suscripción termina y su cuenta vuelve al plan
            gratuito.
          </li>
          <li>
            <strong>De por vida</strong> es un pago único que desbloquea Pro en pdf-nova.com para su cuenta
            mientras se ofrezca PDF NOVA Pro. Es personal y no se puede transferir.
          </li>
          <li>
            Si cambiamos el precio de un plan mensual, se lo comunicaremos por correo al menos 30 días antes
            de que se aplique el nuevo precio, y podrá cancelar antes.
          </li>
          <li>
            Los <strong>planes anuales</strong> (Pro) funcionan como los mensuales, pero se renuevan y se
            cobran una vez al año; su plan sigue activo hasta el final del año ya pagado.
          </li>
          <li>
            El <strong>pase de 7 días</strong> es un pago único que desbloquea Pro en pdf-nova.com para su
            cuenta durante 7 días desde el pago. No se renueva. Un pase comprado mientras otro está activo
            empieza cuando termina el primero.
          </li>
        </ul>
        <p>
          <strong>Derecho de desistimiento (consumidores de la UE y del Reino Unido).</strong> Normalmente
          dispone de 14 días para desistir de una compra. Como PDF NOVA se suministra en línea de inmediato,
          la página de pago le pide que solicite que empiece enseguida:
        </p>
        <ul>
          <li>
            en un <strong>plan mensual</strong>, puede desistir igualmente en los 14 días siguientes a su
            primer pago escribiéndonos; le reembolsamos en un plazo de 14 días, descontando la parte del mes
            ya utilizada;
          </li>
          <li>
            en <strong>De por vida</strong>, acepta expresamente que el acceso empiece de inmediato y reconoce
            que pierde su derecho de desistimiento en cuanto empieza.
          </li>
          <li>
            para un <strong>plan anual</strong>, puede desistir en un plazo de 14 días desde su primer pago
            escribiéndonos; le reembolsamos en un plazo de 14 días, descontando la parte del año ya utilizada;
          </li>
          <li>
            para el <strong>pase de 7 días</strong>, usted acepta expresamente que el acceso empiece de
            inmediato y reconoce que pierde su derecho de desistimiento en cuanto empieza.
          </li>
        </ul>
        <p>
          Un pago reembolsado por completo o revertido (contracargo) puede poner fin al acceso que pagaba.
          Fuera de estos casos, los pagos no son reembolsables salvo que la ley lo exija; si algo no funciona
          como se describe, contáctenos primero e intentaremos solucionarlo o reembolsarle. Los recibos y
          facturas se envían por correo y están disponibles en Cuenta &rarr; Gestionar la facturación.
        </p>
      </>
    ),
  },
  {
    id: 'ads',
    title: 'Anuncios y recompensas',
    body: (
      <p>
        La aplicación gratuita muestra anuncios. Algunas funciones pueden desbloquearse viendo un anuncio con
        recompensa opcional. Las recompensas (como documentos o pasos de IA adicionales) no tienen valor en
        efectivo, no se pueden transferir y pueden cancelarse si se obtuvieron mediante fraude o eludiendo el
        sistema de anuncios.
      </p>
    ),
  },
  {
    id: 'ai',
    title: 'Funciones de IA',
    body: (
      <p>
        Los resúmenes, las respuestas, las tareas extraídas, las traducciones y el material de estudio se
        generan automáticamente y pueden estar incompletos o ser incorrectos. Compárelos siempre con el
        documento antes de basarse en ellos. No constituyen asesoramiento jurídico, médico, financiero ni de
        otro tipo profesional.
      </p>
    ),
  },
  {
    id: 'results',
    title: 'Conversiones, OCR y firmas',
    body: (
      <>
        <p>
          La conversión y el reconocimiento de texto buscan resultados fieles, pero no pueden ser perfectos
          para todos los documentos; revise los resultados importantes. La ocultación de contenido elimina el
          contenido que usted marca; revise el resultado antes de compartirlo.
        </p>
        <p>
          Las herramientas de firma colocan su firma en un documento. Que una firma sea legalmente válida
          depende del documento y de la ley de su país. PDF NOVA no ofrece firmas electrónicas cualificadas ni
          certificadas, salvo que una herramienta lo indique expresamente.
        </p>
      </>
    ),
  },
  {
    id: 'third-party',
    title: 'Servicios de terceros',
    body: (
      <p>
        PDF NOVA puede conectarse a servicios que usted elija, como Google Drive, OneDrive, SharePoint,
        Dropbox, o el inicio de sesión con Google o Microsoft. Sus propias condiciones se aplican a su uso de
        ellos. No somos responsables de esos servicios ni de su disponibilidad.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Nuestros derechos',
    body: (
      <p>
        PDF NOVA, su nombre, logotipo, diseño y software nos pertenecen. Le concedemos un derecho personal, no
        exclusivo e intransferible a usar la aplicación y el sitio web conforme a estas condiciones. Los
        componentes de código abierto conservan sus propias licencias, que prevalecen para esos componentes.
      </p>
    ),
  },
  {
    id: 'warranty',
    title: 'Sin garantía',
    body: (
      <p>
        PDF NOVA se ofrece «tal cual» y «según disponibilidad». En la medida en que la ley lo permita, no
        prometemos que sea ininterrumpido, esté libre de errores o sea adecuado para un fin determinado. Nada
        de lo dispuesto en estas condiciones limita los derechos que usted tiene como consumidor y a los que
        no se puede renunciar conforme a la ley de su país.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitación de responsabilidad',
    body: (
      <p>
        En la medida en que la ley lo permita, no somos responsables de pérdidas indirectas o consecuentes, ni
        de la pérdida de datos, beneficios o negocio, y nuestra responsabilidad total por cualquier
        reclamación se limita al importe que usted nos pagó por PDF NOVA en los 12 meses anteriores a la
        reclamación (o 10 USD si no pagó nada). Esto no limita la responsabilidad por negligencia grave,
        conducta dolosa ni por cualquier otra cosa que la ley no permita limitar.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Fin del acuerdo',
    body: (
      <p>
        Puede dejar de usar PDF NOVA en cualquier momento desinstalando la aplicación y eliminando su cuenta.
        Podemos suspender o poner fin al acceso si usted incumple estas condiciones de forma grave o
        reiterada, o si dejamos de ofrecer PDF NOVA; en ese caso daremos un preaviso razonable cuando sea
        posible. Las suscripciones de la aplicación se gestionan entonces conforme a la política de reembolso
        de Google Play; si dejamos de ofrecer PDF NOVA Pro en el sitio web, reembolsamos la parte no utilizada
        de un plan mensual ya pagado.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Cambios en estas condiciones',
    body: (
      <p>
        Podemos actualizar estas condiciones cuando PDF NOVA cambie o la ley lo exija. La fecha de «Última
        actualización» indica la versión vigente. Para los cambios importantes, se lo comunicaremos en la
        aplicación o en el sitio web antes de que se apliquen. Si sigue usando PDF NOVA después de un cambio,
        se aplican las nuevas condiciones.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Ley aplicable',
    body: (
      <p>
        Estas condiciones se rigen por la ley francesa, y los tribunales franceses son competentes. Si usted
        es consumidor, conserva la protección de las normas imperativas del país en el que reside y puede
        presentar una reclamación ante sus tribunales. Antes de acudir a los tribunales, póngase en contacto
        con nosotros para que intentemos resolver el problema.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contacto',
    body: (
      <p>
        Preguntas sobre estas condiciones: <Mail subject="Condiciones de uso" />.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Condiciones de uso',
  description:
    'Las condiciones para usar la aplicación Android PDF NOVA y pdf-nova.com: su contenido, uso aceptable, suscripciones de PDF NOVA Pro, anuncios, funciones de IA y responsabilidad.',
  eyebrow: 'Legal',
  intro: <p>Las normas para usar la aplicación Android PDF NOVA y pdf-nova.com, en lenguaje sencillo.</p>,
  sections,
};
export default doc;
