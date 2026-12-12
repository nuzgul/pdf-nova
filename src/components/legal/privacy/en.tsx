import Link from '@/i18n/Link';
import { siteConfig } from '@/config/site';
import { Mail, type LegalDoc, type LegalSection } from '../LegalDocument';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Who we are',
    body: (
      <>
        <p>
          {siteConfig.name} is published by an individual developer based in France (&ldquo;we&rdquo;,
          &ldquo;us&rdquo;). This policy covers the <strong>PDF NOVA Android app</strong> (package{' '}
          <code>com.pdfnova.app</code>) and the website <strong>pdf-nova.com</strong>. We are the controller
          of the personal data described here.
        </p>
        <p>
          Contact for anything in this policy: <Mail subject="Privacy" />.
        </p>
      </>
    ),
  },
  {
    id: 'summary',
    title: 'The short version',
    body: (
      <ul>
        <li>Most tools run entirely on your phone or in your browser. Those files are never uploaded.</li>
        <li>
          A file or text leaves your device only when you start a feature that needs a server (cloud AI, cloud
          conversion, cloud drives, Vault Sync). The app asks first and tells you what will be sent.
        </li>
        <li>You do not need an account. Without one, we hold no personal data about you on our servers.</li>
        <li>The free Android app shows Google ads. Ads never receive your documents. Pro removes the ads.</li>
        <li>We do not sell personal data, and we do not use your documents to train AI models.</li>
      </ul>
    ),
  },
  {
    id: 'files',
    title: 'Your documents',
    body: (
      <>
        <p>
          <strong>Android app.</strong> Viewing, scanning, OCR, editing, signing, redaction, page tools,
          conversion to and from images and text, comparison, read aloud and the on-device AI search run on
          your phone. Files you open are copied into the app&rsquo;s private storage; the original elsewhere
          is never changed. Android backup and device transfer are switched off for the app, so these files do
          not end up in your Google backup. Saved signatures are kept only if you tick &ldquo;Save to
          Vault&rdquo;. PDF passwords are kept in memory only. Temporary work files are deleted on every
          launch.
        </p>
        <p>
          <strong>Website.</strong> Local tools (for example Merge, Split, Compress, OCR, Protect and the
          in-browser PDF to Word converter) process the file in your browser and upload nothing. To survive a
          page refresh, the open PDF and its last saved version are kept in your browser&rsquo;s storage
          (IndexedDB) for up to 24 hours, and removed when you choose Close Document. Saved signatures are
          kept only when you opt in.
        </p>
      </>
    ),
  },
  {
    id: 'server-features',
    title: 'Features that send data to a server',
    body: (
      <>
        <p>These run only when you start them. In the app, Offline mode turns all of them off.</p>
        <ul>
          <li>
            <strong>Cloud AI</strong> (summaries, questions, tasks and study material beyond the on-device
            mode): the app sends the passages of the document that match your request, plus your question, to
            the PDF NOVA server, which forwards them to an AI model provider (Cloudflare Workers AI, or Groq
            when enabled). The whole file is not sent. The app asks for your consent first; you can withdraw
            it in Settings. We do not keep the text, questions or answers. On the website, AI features (when
            available) send extracted text, the file name and your question to our AI provider, Groq.
          </li>
          <li>
            <strong>Cloud conversion</strong> (for example Word, Excel or PowerPoint to and from PDF when the
            on-device converter cannot do it): the file you picked is uploaded over HTTPS to our conversion
            server (LibreOffice) or, for some formats, to Adobe PDF Services, and deleted after the result is
            returned. The app asks before the first upload. The website&rsquo;s server converters work the
            same way; an optional high-fidelity engine may use CloudConvert. Each tool says before the upload
            that the file will leave your browser.
          </li>
          <li>
            <strong>Web page to PDF</strong> (app): the app downloads the address you enter directly from that
            website.
          </li>
          <li>
            <strong>Cloud drives</strong> (Google Drive, OneDrive, SharePoint, Dropbox): files move directly
            between your device and the drive you connected; they do not pass through our servers. Access
            tokens are kept in the app&rsquo;s encrypted storage and deleted when you disconnect. The app
            opens only the files you choose and saves only where you ask. On pdf-nova.com you sign in on the
            drive&rsquo;s own Google, Dropbox or Microsoft page; the access it grants is kept only in the open
            browser tab&rsquo;s memory and is forgotten when you disconnect or close the tab.
          </li>
          <li>
            <strong>Vault Sync</strong> (app, with an account): documents are encrypted on your device before
            upload. Our server stores only encrypted data and cannot read your documents or their names.
          </li>
        </ul>
        <p>
          External providers apply their own retention terms; we choose and configure them so that content is
          used only to return your result.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Accounts',
    body: (
      <>
        <p>Every local tool works without an account.</p>
        <p>
          <strong>App account (optional).</strong> Sign-in (email and password, Google or Microsoft) is
          handled by Google Firebase Authentication, which keeps your email address, name, sign-in provider
          and a user ID. Our server stores only what the account features need: your user ID, your Google Play
          purchase status (to give you Pro on every device), small app preferences, and Vault Sync data, which
          is encrypted. You can delete the account in the app at any time; see{' '}
          <Link href="/delete-account">Delete your account</Link>.
        </p>
        <p>
          <strong>Website account (optional).</strong> On pdf-nova.com you can sign up with an email and
          password, or continue with Google, Microsoft or Facebook. We store your email address, name, a
          hashed password (never the password itself) or the sign-in provider you used, your plan, and your
          active sessions (with the IP address and browser type, so you can see and sign out your devices).
          When you continue with Google, Microsoft or Facebook, that provider shares only your name, email
          address and profile picture link; we ask for nothing else and never post or read anything in that
          account. You can disconnect a provider or delete your account on your Account page at any time.
        </p>
        <p>
          PDF NOVA&rsquo;s use of information received from Google APIs (sign-in and Google Drive) adheres to
          the{' '}
          <a
            href="https://developers.google.com/terms/api-services-user-data-policy"
            rel="noopener noreferrer"
          >
            Google API Services User Data Policy
          </a>
          , including the Limited Use requirements. Google Drive files you open or save are never sent to our
          server, used for advertising, or used to train AI models.
        </p>
      </>
    ),
  },
  {
    id: 'purchases',
    title: 'Purchases',
    body: (
      <p>
        PDF NOVA Pro in the app is sold through Google Play. Google handles payment; we never see your card or
        bank details. The app and our server receive the product, the purchase token and its status from
        Google Play so we can check that Pro is active. Google&rsquo;s own privacy policy applies to the
        payment.
      </p>
    ),
  },
  {
    id: 'ads',
    title: 'Advertising (free Android app)',
    body: (
      <>
        <p>
          The free version of the app shows ads from <strong>Google AdMob</strong>, including optional
          rewarded ads that unlock extra documents or AI steps. To serve and measure ads and to prevent fraud,
          Google may collect your device&rsquo;s advertising ID, IP address, device and app information, and
          how you interact with ads. Ad requests made by PDF NOVA never include your documents or their
          content.
        </p>
        <p>
          In the European Economic Area, the United Kingdom and Switzerland, you are asked for consent before
          personalised ads are shown, and you can change your choice any time in Settings &rarr; &ldquo;Ad
          privacy choices&rdquo;. You can also reset or delete your advertising ID in Android settings. When
          you watch a rewarded ad, Google confirms it to our server so the reward cannot be faked; we keep
          that confirmation with a random installation ID (or your account ID), the reward type and the time.
          Pro removes all ads.
        </p>
        <p>
          Learn more:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            how Google uses information from apps that use its services
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'website-ads',
    title: 'Advertising (website)',
    body: (
      <>
        <p>
          Visitors on the free plan of pdf-nova.com may see ads from <strong>Google AdSense</strong> below
          tools and between page sections. Paid plans (Pro, Lifetime, Enterprise) see no ads. To show and
          measure ads and to prevent fraud, Google and its partners may use cookies or similar technologies
          and receive your IP address and browser information, and &mdash; with your consent where the law
          requires it (European Economic Area, United Kingdom, Switzerland) &mdash; use them to personalise
          ads. You can give, refuse or change your consent at any time in Google&rsquo;s consent message. Ad
          requests never include your documents or their content.
        </p>
        <p>
          For each ad slot we count, per day, how many ads were requested and whether one was shown. These
          counters contain no identifier, IP address, account or page address.
        </p>
        <p>
          Learn more:{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">
            how Google uses information from sites that use its services
          </a>
          . You can turn off personalised ads at{' '}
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
    title: 'Website cookies and browser storage',
    body: (
      <>
        <p>
          Apart from the advertising cookies Google may set for free-plan visitors (see &ldquo;Advertising
          (website)&rdquo;, with consent where required), the website uses no analytics cookies and no other
          third-party trackers (its own usage statistics are cookieless, see &ldquo;Technical data and
          logs&rdquo;). It uses only:
        </p>
        <ul>
          <li>
            your browser&rsquo;s local storage for preferences such as the light or dark theme and recent
            fonts;
          </li>
          <li>IndexedDB for the 24-hour document recovery described above;</li>
          <li>
            once website accounts open, a sign-in cookie (<code>pdfnova.session_token</code>, valid 7 days)
            that keeps you signed in.
          </li>
        </ul>
        <p>
          These are strictly necessary for the features you use and need no consent. Advertising cookies are
          covered by Google&rsquo;s consent message.
        </p>
        <p>
          <strong>Tutorial video (YouTube).</strong> The Edit PDF page can show a tutorial video hosted on
          YouTube. Nothing is loaded from YouTube until you click the video. When you click it, the player
          loads from youtube-nocookie.com, YouTube&rsquo;s privacy-enhanced mode: Google then receives your IP
          address and information about your browser, and may store data on your device to play the video,
          under Google&rsquo;s own privacy policy.
        </p>
      </>
    ),
  },
  {
    id: 'technical',
    title: 'Technical data and logs',
    body: (
      <>
        <p>
          Like any online service, our servers receive your IP address and basic request information (time,
          address requested, browser or app version, result). We use it to deliver the service, limit abuse
          (for example per-IP rate limits) and fix errors, and keep it only for a short time. We never log
          document contents, extracted text, file names, passwords or AI questions and answers. The Android
          app contains no analytics or crash-reporting SDK.
        </p>
        <p>
          <strong>Android app usage statistics.</strong> Unless you turn it off in the app (Settings &rarr;
          &ldquo;Share anonymous usage statistics&rdquo;), the Android app sends our server anonymous counts
          of which features were used (for example &ldquo;merge used 2 times&rdquo;) with the app version,
          when the app goes to the background. They contain no user, device, install or advertising
          identifier, no IP address, no document, file name or text, and cannot be linked to you. Nothing is
          sent in Offline mode.
        </p>
        <p>
          <strong>Website usage statistics.</strong> To know how many people visit pdf-nova.com and which
          tools are used, the website sends our own server a short notice when a page is opened (which page,
          without anything after its address, and, for the first page of a visit, the name of the website you
          came from, such as google.com), when a tool finishes a task (the tool&rsquo;s name and whether it
          worked) and when a request is refused because it needs a paid plan. The server also notes whether
          the device is a phone, tablet or computer, from the browser version. It contains nothing about your
          files: no names, contents, text, sizes or settings. No cookie or browser storage is used and no
          third party is involved. Each notice is also kept in a visitor log with your IP address, the country
          it belongs to (looked up on our own server in a copy of the DB-IP database, so the address is sent
          to no one), the time, the type of device, its operating system and browser (such as Android and
          Chrome), the site that sent you on the first page of a visit (such as google.com), the page or tool,
          whether the tool worked and, if you are signed in, your account and plan. We use this log for
          security, to prevent abuse and to see which countries our visitors come from; only our Super Admins
          and Admins can see it, and each entry is deleted after 30 days. The statistics we keep longer
          contain the country but never the address: for visitors without an account, the server turns the IP
          address and browser version into a random code that changes every day (the key is deleted at
          midnight); for signed-in users the statistic is linked to the account and its plan. If your browser
          sends Global Privacy Control or Do Not Track, nothing is recorded.
        </p>
        <p>
          <strong>Free Edit PDF downloads.</strong> To count the free plan&rsquo;s 3 Edit PDF downloads a day,
          our server keeps, for the current and the previous day only, the number of downloads next to the
          same kind of daily random code (or your account, if you are signed in). It contains no IP address
          and nothing about your files.
        </p>
      </>
    ),
  },
  {
    id: 'permissions',
    title: 'Android permissions',
    body: (
      <ul>
        <li>
          <strong>Camera</strong>: only for the document scanner, requested when you first use it.
        </li>
        <li>
          <strong>Internet and network state</strong>: ads, purchases, and the optional online features above.
        </li>
        <li>
          <strong>Biometrics</strong> (optional app lock): the check is done by Android; PDF NOVA never
          receives or stores biometric data.
        </li>
      </ul>
    ),
  },
  {
    id: 'providers',
    title: 'Service providers',
    body: (
      <>
        <p>We use these providers, each only for the purpose listed:</p>
        <ul>
          <li>
            <strong>Google</strong> (Firebase Authentication, AdMob, Google Play Billing): accounts, ads,
            purchases.
          </li>
          <li>
            <strong>Cloudflare</strong>: hosts the app&rsquo;s server (account data, Vault Sync, AI requests)
            and runs Cloudflare Workers AI.
          </li>
          <li>
            <strong>Groq</strong> and <strong>Anthropic</strong>: AI answers, when those engines are enabled.
          </li>
          <li>
            <strong>Adobe PDF Services</strong> and <strong>CloudConvert</strong>: some cloud conversions,
            when enabled.
          </li>
          <li>
            <strong>OVH</strong> (France): hosts pdf-nova.com and our own conversion server.
          </li>
          <li>
            <strong>YouTube</strong> (Google): the tutorial video player on the Edit PDF page, only after you
            click the video.
          </li>
          <li>
            <strong>Google, Microsoft, Dropbox</strong>: only if you connect your own cloud drive or sign in
            with them; their privacy policies apply to those accounts.
          </li>
        </ul>
        <p>
          Some providers process data outside your country, including in the United States. Where the law
          requires it, transfers rely on the providers&rsquo; standard contractual clauses or equivalent
          safeguards.
        </p>
      </>
    ),
  },
  {
    id: 'legal-bases',
    title: 'Why we use your data (legal bases)',
    body: (
      <ul>
        <li>To provide the features you ask for, your account and Pro (performance of a contract).</li>
        <li>
          To send content to cloud AI or conversion, and for personalised ads where required (your consent).
        </li>
        <li>
          For security, fraud prevention, fixing errors, aggregated website and Android app usage statistics
          and the website visitor log (our legitimate interests).
        </li>
        <li>To keep records the law requires (legal obligation).</li>
      </ul>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep data',
    body: (
      <ul>
        <li>Files on your device: until you delete them or uninstall the app.</li>
        <li>Files sent for conversion or AI: only while the request runs.</li>
        <li>
          Account data, Pro status, preferences and Vault Sync data: until you delete the account (or the
          vault).
        </li>
        <li>Rewarded-ad confirmations: as long as needed to prevent reward fraud.</li>
        <li>Server logs: a short time, for security and troubleshooting.</li>
        <li>
          Website visitor log (IP address, country, device type, operating system, browser, referring site,
          page or tool): 30 days, then deleted.
        </li>
        <li>Website usage statistics (without IP addresses): up to 13 months, then deleted.</li>
        <li>Android app usage counts: up to 3 months, then deleted.</li>
        <li>
          Support requests (website): attached files 90 days after the request is closed, the request itself 2
          years after it is closed; both at once when you delete your account.
        </li>
      </ul>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        All traffic uses HTTPS. Vault Sync is end-to-end encrypted. Cloud-drive tokens and Vault Sync keys are
        protected by the Android Keystore. Sensitive account actions ask you to sign in again. No system is
        perfectly secure; if a breach affects your data we will inform you and the authorities as the law
        requires.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>
          You can ask to access, correct, export or delete your personal data, object to or restrict its use,
          and withdraw consent at any time (this does not affect what was done before). Many of these are
          built in: delete documents and signatures in the app, delete your account, change ad choices, or
          turn cloud features off.
        </p>
        <p>
          For anything else, write to <Mail subject="Privacy request" />. We answer within 30 days. You may
          also complain to your data protection authority (in France the CNIL; elsewhere, the authority of
          your country).
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        PDF NOVA is not directed at children under 13 (or the higher minimum age in your country) and we do
        not knowingly collect their personal data. If you believe a child has created an account, contact us
        and we will delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We will update this page when the product changes, with a new &ldquo;Last updated&rdquo; date. If a
        change affects how we use data you have already given us, we will tell you in the app or on the
        website before it takes effect.
      </p>
    ),
  },
];

const doc: LegalDoc = {
  title: 'Privacy Policy',
  description:
    'How the PDF NOVA Android app and pdf-nova.com handle your files and personal data: what stays on your device, what reaches a server and when, ads, accounts, and your rights.',
  eyebrow: 'Privacy by architecture',
  intro: (
    <p>
      PDF NOVA is built so your documents stay on your device. This page explains what we process, when and
      why. See also the <Link href="/terms">Terms of Use</Link>.
    </p>
  ),
  sections,
};
export default doc;
