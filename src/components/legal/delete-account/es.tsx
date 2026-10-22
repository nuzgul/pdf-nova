import Link from '@/i18n/Link';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'in-app',
    title: 'Eliminar su cuenta en la aplicación',
    body: (
      <>
        <ol>
          <li>Abra PDF NOVA y toque el botón de perfil en la parte superior de la pantalla.</li>
          <li>
            Vaya a <strong>Seguridad</strong> &rarr; <strong>Eliminar cuenta</strong>.
          </li>
          <li>Lea el resumen y confirme volviendo a iniciar sesión (contraseña, Google o Microsoft).</li>
        </ol>
        <p>La cuenta y sus datos en el servidor se eliminan de inmediato.</p>
      </>
    ),
  },
  {
    id: 'by-email',
    title: 'Eliminar su cuenta sin la aplicación',
    body: (
      <p>
        Si ya no tiene la aplicación, escriba a <Mail subject="Eliminar mi cuenta de PDF NOVA" /> desde la
        dirección de su cuenta, con el asunto «Eliminar mi cuenta de PDF NOVA». Podemos pedirle que confirme
        que la cuenta es suya. La eliminamos en un plazo de 30 días y lo confirmamos por correo electrónico.
      </p>
    ),
  },
  {
    id: 'deleted',
    title: 'Qué se elimina',
    body: (
      <ul>
        <li>
          Su cuenta de PDF NOVA (dirección de correo electrónico, nombre, métodos de inicio de sesión e ID de
          usuario, gestionados por Firebase Authentication).
        </li>
        <li>El registro de su estado Pro y el token de compra de Google Play vinculado a la cuenta.</li>
        <li>Sus preferencias de la aplicación sincronizadas.</li>
        <li>Todas sus bóvedas de Vault Sync, dispositivos y documentos cifrados en nuestro servidor.</li>
        <li>
          En el dispositivo desde el que realiza la eliminación: la sesión iniciada, las claves de Vault Sync
          y todas las unidades en la nube conectadas.
        </li>
      </ul>
    ),
  },
  {
    id: 'kept',
    title: 'Qué no se elimina',
    body: (
      <ul>
        <li>
          <strong>Los documentos de su teléfono.</strong> La eliminación de la cuenta nunca los borra.
          Quítelos desde la aplicación o desinstálela (o use Ajustes de Android &rarr; Aplicaciones &rarr; PDF
          NOVA &rarr; Almacenamiento &rarr; Borrar almacenamiento).
        </li>
        <li>
          <strong>Las suscripciones.</strong> Eliminar la cuenta no cancela una suscripción de Google Play.
          Cancélela en Google Play &rarr; Pagos y suscripciones.
        </li>
        <li>
          <strong>Los archivos de sus propias unidades en la nube</strong> (Google Drive, OneDrive, Dropbox)
          permanecen en esas unidades.
        </li>
        <li>
          Los registros que Google conserva sobre sus compras y los registros del servidor de corta duración
          se eliminan según su calendario habitual (consulte la{' '}
          <Link href="/privacy">Política de privacidad</Link>).
        </li>
      </ul>
    ),
  },
  {
    id: 'partial',
    title: 'Eliminar solo algunos datos',
    body: (
      <ul>
        <li>
          <strong>Solo Vault Sync:</strong> en Ajustes &rarr; Vault Sync elija Eliminar bóveda del servidor;
          su cuenta se mantiene.
        </li>
        <li>
          <strong>Documentos y firmas guardadas:</strong> elimínelos uno por uno en la aplicación.
        </li>
        <li>
          <strong>Datos de anuncios:</strong> cambie su elección en Ajustes &rarr; Opciones de privacidad de
          anuncios, o restablezca su ID de publicidad en los ajustes de Android.
        </li>
      </ul>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Eliminar su cuenta de PDF NOVA',
  description:
    'Cómo eliminar su cuenta de PDF NOVA y sus datos, desde la aplicación Android o por correo electrónico, y qué se elimina y qué se conserva.',
  eyebrow: 'Cuenta',
  intro: (
    <p>
      Puede eliminar su cuenta de PDF NOVA y sus datos en cualquier momento, desde la aplicación o por correo
      electrónico. La aplicación PDF NOVA es publicada por Innova Mobile &amp; Web (Francia); escriba a <Mail />{' '}
      para cualquier consulta.
    </p>
  ),
  sections,
};
export default doc;
