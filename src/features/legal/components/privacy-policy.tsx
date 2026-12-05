import { APP_ROUTES, settingsRoute } from "@/core/config/app-routes";
import {
  LegalDocument,
  LegalLink,
  LegalList,
  LegalMail,
  type LegalSection,
  LegalSubheading,
  LegalTable,
  LegalTerm,
} from "@/features/legal/components/legal-document";
import { LEGAL } from "@/features/legal/legal.constants";

const GOOGLE_USER_DATA_POLICY =
  "https://developers.google.com/terms/api-services-user-data-policy";
const GOOGLE_PERMISSIONS = "https://myaccount.google.com/permissions";

const SECTIONS: LegalSection[] = [
  {
    id: "responsable",
    title: "Qui est responsable de vos données",
    body: (
      <>
        <p>
          Avenoir est une application de planification (tâches, calendrier,
          messagerie d’équipe) éditée par{" "}
          <LegalTerm>{LEGAL.publisher}</LegalTerm>, ingénieur logiciel, qui agit
          en tant que responsable du traitement des données décrites ici.
        </p>
        <p>
          Pour toute question sur cette politique ou sur vos données, écrivez à{" "}
          <LegalMail address={LEGAL.contactEmail} />.
        </p>
      </>
    ),
  },
  {
    id: "donnees-collectees",
    title: "Les données que nous collectons",
    body: (
      <>
        <p>
          Nous ne collectons que ce qui est nécessaire au fonctionnement
          d’Avenoir. Voici la liste complète.
        </p>
        <LegalTable
          head={["Catégorie", "Données"]}
          rows={[
            [
              "Compte",
              "Adresse email, nom, nom d’utilisateur et mot de passe. Le mot de passe est haché avec Argon2 : nous ne le connaissons jamais en clair.",
            ],
            [
              "Profil (facultatif)",
              "Photo de profil, téléphone, ville, couleur, statut, horaires de travail et fuseau horaire.",
            ],
            [
              "Préférences",
              "Couleur d’accent, réglages du calendrier (vue par défaut, début de semaine, week-ends, format de l’heure) et préférences de notification.",
            ],
            [
              "Contenu que vous créez",
              "Espaces de travail, catégories, tâches, événements, conversations, messages et pièces jointes (images, messages vocaux, fichiers).",
            ],
            [
              "Invitations",
              "L’adresse email d’une personne que vous invitez dans un espace, afin de lui envoyer l’invitation.",
            ],
            [
              "Données Google",
              "Uniquement si vous les autorisez : voir la section « Données reçues de Google ».",
            ],
            [
              "Données techniques",
              "Pour chaque session : adresse IP, emplacement approximatif déduit de cette adresse (ville, région, pays), navigateur (user agent) et dates de connexion. L’emplacement est calculé sur nos serveurs avec la base DB-IP Lite : votre adresse IP n’est transmise à aucun service tiers pour cela. Si vous activez les notifications navigateur : l’adresse d’abonnement fournie par votre navigateur. Journaux serveur des requêtes, dont sont retirés mots de passe, jetons et codes.",
            ],
          ]}
        />
        <p>
          Votre présence en ligne (connecté, en train d’écrire ou d’enregistrer
          un message vocal) est calculée en temps réel pour les membres de vos
          espaces et n’est pas enregistrée en base de données.
        </p>
        <p>
          Avenoir n’utilise <LegalTerm>aucun outil publicitaire</LegalTerm>,
          aucun outil de mesure d’audience et aucun traceur tiers.
        </p>
      </>
    ),
  },
  {
    id: "donnees-google",
    title: "Données reçues de Google",
    body: (
      <>
        <p>
          Avenoir peut accéder à votre compte Google dans deux cas, toujours à
          votre initiative et après l’écran de consentement de Google.
        </p>

        <LegalSubheading>Se connecter avec Google</LegalSubheading>
        <p>
          Avec les autorisations{" "}
          <code className="font-mono text-sm">openid</code>,{" "}
          <code className="font-mono text-sm">email</code> et{" "}
          <code className="font-mono text-sm">profile</code>, nous recevons
          votre identifiant Google, votre adresse email (vérifiée par Google),
          votre nom et votre photo de profil. Ils servent uniquement à créer
          votre compte Avenoir et à vous connecter. Nous ne recevons pas votre
          mot de passe Google.
        </p>

        <LegalSubheading>Connecter Google Calendar</LegalSubheading>
        <p>
          Cette intégration est facultative. Elle s’active depuis{" "}
          <LegalLink href={settingsRoute("integrations")}>
            Paramètres › Intégrations
          </LegalLink>{" "}
          et demande les autorisations suivantes :
        </p>
        <LegalTable
          head={["Autorisation", "Pourquoi nous la demandons"]}
          rows={[
            [
              <code key="s" className="font-mono text-xs">
                openid, email
              </code>,
              "Identifier le compte Google connecté et afficher son adresse dans vos paramètres.",
            ],
            [
              <code key="s" className="font-mono text-xs break-all">
                calendar.calendarlist.readonly
              </code>,
              "Lister vos agendas (nom, couleur, agenda principal) pour que vous choisissiez lesquels importer.",
            ],
            [
              <code key="s" className="font-mono text-xs break-all">
                calendar.events.readonly
              </code>,
              "Lire les événements des agendas que vous avez choisis, pour les afficher dans votre calendrier Avenoir. Lecture seule : Avenoir ne peut ni modifier ni supprimer ces événements.",
            ],
            [
              <code key="s" className="font-mono text-xs break-all">
                calendar.app.created
              </code>,
              "Créer un agenda secondaire nommé « Avenoir » dans votre compte et y copier vos événements Avenoir. Cette autorisation est limitée aux agendas créés par Avenoir : vos autres agendas restent hors d’atteinte en écriture.",
            ],
          ]}
        />
        <p>Concrètement, voici ce que nous faisons de ces données :</p>
        <LegalList>
          <li>
            <LegalTerm>Ce que nous lisons.</LegalTerm> Pour les agendas que vous
            sélectionnez, et sur une période allant de 90 jours en arrière à 365
            jours en avant : titre, description, lieu, dates, statut et lien de
            chaque événement. Nous lisons aussi votre propre réponse à
            l’invitation afin de ne pas importer les événements que vous avez
            refusés. Nous ne conservons pas la liste des autres participants.
          </li>
          <li>
            <LegalTerm>Ce que nous écrivons.</LegalTerm> Uniquement dans
            l’agenda « Avenoir » créé par l’application : les événements Avenoir
            auxquels vous participez (titre, description accompagnée du nom de
            l’espace, lieu, dates, statut et rappel), de 30 jours en arrière à
            365 jours en avant.
          </li>
          <li>
            <LegalTerm>Où ces données sont visibles.</LegalTerm> Les événements
            importés sont rangés dans votre espace personnel, que vous êtes seul
            à voir. Ils ne sont partagés ni avec les membres de vos espaces
            d’équipe, ni avec qui que ce soit d’autre.
          </li>
          <li>
            <LegalTerm>Comment elles sont protégées.</LegalTerm> Les jetons
            d’accès fournis par Google sont chiffrés en AES-256-GCM avant d’être
            enregistrés. La connexion utilise OAuth 2.0 avec PKCE.
          </li>
          <li>
            <LegalTerm>Combien de temps elles sont gardées.</LegalTerm> La
            synchronisation tourne en arrière-plan tant que l’intégration est
            active. Un événement supprimé dans Google, ou sorti de la période
            ci-dessus, est retiré d’Avenoir à la synchronisation suivante.
          </li>
          <li>
            <LegalTerm>Comment tout arrêter.</LegalTerm> Le bouton « Déconnecter
            » révoque l’accès auprès de Google et supprime de nos serveurs les
            jetons, la liste de vos agendas et tous les événements importés.
            Vous pouvez aussi demander la suppression de l’agenda « Avenoir »
            dans votre compte Google. Vous pouvez enfin retirer l’accès à tout
            moment depuis{" "}
            <LegalLink href={GOOGLE_PERMISSIONS}>
              la page des autorisations de votre compte Google
            </LegalLink>
            .
          </li>
        </LegalList>

        <LegalSubheading>Usage limité</LegalSubheading>
        <p>
          L’utilisation et le transfert vers toute autre application des
          informations reçues des API Google par Avenoir respectent les{" "}
          <LegalLink href={GOOGLE_USER_DATA_POLICY}>
            règles de Google relatives aux données utilisateur des services API
          </LegalLink>{" "}
          (Google API Services User Data Policy), y compris les exigences
          d’usage limité (Limited Use).
        </p>
        <blockquote className="border-l-2 pl-4 text-sm italic">
          Avenoir’s use and transfer to any other app of information received
          from Google APIs will adhere to the Google API Services User Data
          Policy, including the Limited Use requirements.
        </blockquote>
        <p>En particulier :</p>
        <LegalList>
          <li>
            les données Google servent uniquement à afficher et synchroniser
            votre calendrier dans Avenoir, fonctionnalité que vous voyez et
            contrôlez ;
          </li>
          <li>
            elles ne sont ni vendues, ni utilisées pour de la publicité, ni pour
            établir un profil, ni pour évaluer une solvabilité ;
          </li>
          <li>
            elles ne servent pas à développer, améliorer ou entraîner des
            modèles d’intelligence artificielle ou d’apprentissage automatique,
            qu’ils soient généralistes ou non, et Avenoir ne génère aucune image
            ni aucun autre contenu par intelligence artificielle ;
          </li>
          <li>
            elles ne sont transmises à aucun tiers, en dehors des hébergeurs qui
            font fonctionner le service (voir plus bas) ou d’une obligation
            légale ;
          </li>
          <li>
            personne ne les consulte manuellement, sauf si vous nous le demandez
            expressément (par exemple pour un support), pour des raisons de
            sécurité, ou pour respecter la loi.
          </li>
        </LegalList>
      </>
    ),
  },
  {
    id: "utilisation",
    title: "Comment nous utilisons vos données",
    body: (
      <>
        <LegalList>
          <li>
            <LegalTerm>Faire fonctionner Avenoir :</LegalTerm> afficher vos
            tâches, votre calendrier, vos espaces et vos conversations, et les
            partager avec les membres que vous avez choisis.
          </li>
          <li>
            <LegalTerm>Vous connecter en sécurité :</LegalTerm> gérer vos
            sessions, détecter les abus et limiter le nombre de requêtes.
          </li>
          <li>
            <LegalTerm>Vous écrire :</LegalTerm> vérification de votre adresse,
            code de réinitialisation, confirmation de changement de mot de
            passe, invitations et résumé quotidien de votre journée. Le résumé
            quotidien se désactive dans{" "}
            <LegalLink href={settingsRoute("notifications")}>
              Paramètres › Notifications
            </LegalLink>
            .
          </li>
          <li>
            <LegalTerm>Vous notifier :</LegalTerm> rappels de tâches,
            invitations, nouveaux messages et assignations, dans l’application
            et, si vous les activez, dans votre navigateur.
          </li>
        </LegalList>
        <p>
          Si vous résidez dans l’Union européenne, ces traitements reposent sur
          l’exécution du service que vous avez demandé (votre compte et son
          contenu), sur votre consentement (Google Calendar, notifications du
          navigateur), que vous pouvez retirer à tout moment, et sur notre
          intérêt légitime à sécuriser le service (sessions, journaux,
          limitation des abus).
        </p>
      </>
    ),
  },
  {
    id: "partage",
    title: "Avec qui vos données sont partagées",
    body: (
      <>
        <p>
          <LegalTerm>Avec les membres de vos espaces.</LegalTerm> Quand vous
          rejoignez un espace d’équipe, ses membres voient votre nom, votre
          photo, votre email, les informations de profil que vous avez
          renseignées, votre disponibilité (calculée à partir des événements de
          cet espace), ainsi que les tâches, événements et messages partagés
          dans cet espace.
        </p>
        <p>
          <LegalTerm>Avec nos prestataires techniques</LegalTerm>, uniquement
          pour faire fonctionner le service :
        </p>
        <LegalTable
          head={["Prestataire", "Rôle"]}
          rows={[
            ["Vercel", "Hébergement de l’application web."],
            ["Render", "Hébergement de l’API et du serveur temps réel."],
            ["Neon", "Hébergement de la base de données PostgreSQL."],
            [
              "Cloudinary",
              "Stockage des photos de profil, des images d’espace et des pièces jointes de la messagerie.",
            ],
            ["Resend", "Envoi des emails."],
            [
              "Google",
              "Connexion avec Google et Google Calendar, si vous les utilisez.",
            ],
            [
              "Service push de votre navigateur",
              "Acheminement des notifications du navigateur, si vous les activez. Le contenu est chiffré de bout en bout entre notre serveur et votre navigateur.",
            ],
          ]}
        />
        <p>
          Nous ne vendons pas vos données et ne les louons pas. Nous ne les
          communiquerions à une autorité que si la loi nous y oblige.
        </p>
        <p>
          Ces prestataires peuvent traiter les données hors de votre pays,
          notamment aux États-Unis. Ces transferts sont encadrés par les
          garanties contractuelles que proposent ces prestataires, comme les
          clauses contractuelles types de la Commission européenne.
        </p>
      </>
    ),
  },
  {
    id: "conservation",
    title: "Combien de temps nous gardons vos données",
    body: (
      <LegalList>
        <li>
          <LegalTerm>Compte et contenu :</LegalTerm> tant que votre compte
          existe.
        </li>
        <li>
          <LegalTerm>Sessions :</LegalTerm> 30 jours au plus, puis il faut se
          reconnecter.
        </li>
        <li>
          <LegalTerm>Codes de vérification et de réinitialisation :</LegalTerm>{" "}
          valables 10 minutes et utilisables une seule fois.
        </li>
        <li>
          <LegalTerm>Notifications :</LegalTerm> les notifications lues ou
          archivées sont supprimées automatiquement après 90 jours.
        </li>
        <li>
          <LegalTerm>Données Google Calendar :</LegalTerm> jusqu’à la
          déconnexion de l’intégration ou la suppression de votre compte.
        </li>
        <li>
          <LegalTerm>Sauvegardes et journaux :</LegalTerm> les sauvegardes de la
          base de données et les journaux de nos hébergeurs conservent des
          copies pendant une durée limitée, puis sont écrasés.
        </li>
      </LegalList>
    ),
  },
  {
    id: "suppression",
    title: "Supprimer votre compte",
    body: (
      <>
        <p>
          Vous pouvez supprimer votre compte vous-même depuis{" "}
          <LegalLink href={settingsRoute("security")}>
            Paramètres › Sécurité
          </LegalLink>
          . La suppression est immédiate et définitive :
        </p>
        <LegalList>
          <li>
            votre profil, vos préférences, vos sessions et votre photo sont
            supprimés ;
          </li>
          <li>
            les espaces dont vous êtes propriétaire sont supprimés avec tout
            leur contenu (tâches, événements, conversations, images) ;
          </li>
          <li>
            l’intégration Google Calendar et toutes les données importées sont
            supprimées ;
          </li>
          <li>
            les messages, tâches et événements que vous avez créés dans des
            espaces appartenant à d’autres personnes restent visibles par leurs
            membres, mais ne sont plus rattachés à votre compte.
          </li>
        </LegalList>
        <p>
          Si vous ne pouvez plus accéder à votre compte, écrivez-nous à{" "}
          <LegalMail address={LEGAL.contactEmail} /> depuis l’adresse du compte
          concerné et nous le supprimerons pour vous.
        </p>
      </>
    ),
  },
  {
    id: "securite",
    title: "Sécurité",
    body: (
      <>
        <LegalList>
          <li>Toutes les communications passent par HTTPS.</li>
          <li>Les mots de passe sont hachés avec Argon2.</li>
          <li>Les jetons Google sont chiffrés en AES-256-GCM.</li>
          <li>
            Le jeton de session est stocké dans un cookie inaccessible au
            JavaScript de la page (HttpOnly).
          </li>
          <li>
            Les connexions OAuth utilisent PKCE, et le nombre de requêtes est
            limité pour freiner les abus.
          </li>
        </LegalList>
        <p>
          Aucun système n’est infaillible. En cas de violation de données
          susceptible de vous affecter, nous vous en informerons dans les
          meilleurs délais.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies et stockage local",
    body: (
      <>
        <p>
          Avenoir n’utilise que des cookies et des données locales
          indispensables au service. C’est pourquoi aucun bandeau de
          consentement ne s’affiche.
        </p>
        <LegalTable
          head={["Élément", "Utilité"]}
          rows={[
            [
              "Cookie de session",
              "Garde votre connexion active (HttpOnly, 30 jours).",
            ],
            [
              "Cookie avenoir_session",
              "Indique à l’application que vous êtes connecté, pour vous diriger vers la bonne page (30 jours, ne contient aucune donnée personnelle).",
            ],
            [
              "Cookie de connexion Google",
              "Sécurise l’aller-retour avec Google pendant la connexion, puis expire.",
            ],
            [
              "Stockage local du navigateur",
              "Mémorise le thème, l’espace actif, les emojis récents et l’étape en cours d’une réinitialisation de mot de passe.",
            ],
          ]}
        />
      </>
    ),
  },
  {
    id: "droits",
    title: "Vos droits",
    body: (
      <>
        <p>Vous pouvez à tout moment :</p>
        <LegalList>
          <li>
            consulter et corriger vos informations dans{" "}
            <LegalLink href={settingsRoute("profile")}>
              Paramètres › Profil
            </LegalLink>{" "}
            ;
          </li>
          <li>supprimer votre compte et vos données ;</li>
          <li>
            demander une copie de vos données dans un format lisible par machine
            ;
          </li>
          <li>vous opposer à un traitement ou en demander la limitation ;</li>
          <li>
            retirer votre consentement en déconnectant Google Calendar ou en
            désactivant les notifications.
          </li>
        </LegalList>
        <p>
          Pour les demandes qui ne se font pas depuis l’application, écrivez à{" "}
          <LegalMail address={LEGAL.contactEmail} />. Nous répondons dans un
          délai d’un mois. Si vous estimez que vos droits ne sont pas respectés,
          vous pouvez saisir l’autorité de protection des données de votre pays
          (en France, la CNIL).
        </p>
      </>
    ),
  },
  {
    id: "mineurs",
    title: "Mineurs",
    body: (
      <p>
        Avenoir s’adresse aux personnes âgées d’au moins 16 ans. Nous ne
        collectons pas sciemment de données concernant des enfants plus jeunes.
        Si vous pensez que c’est le cas, contactez-nous et nous supprimerons le
        compte concerné.
      </p>
    ),
  },
  {
    id: "modifications",
    title: "Modifications de cette politique",
    body: (
      <p>
        Si nous modifions cette politique, la date en haut de la page sera mise
        à jour. En cas de changement important, notamment sur l’usage des
        données Google, nous vous préviendrons par email ou dans l’application
        avant son entrée en vigueur.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Nous contacter",
    body: (
      <p>
        {LEGAL.publisher}, éditeur d’Avenoir :{" "}
        <LegalMail address={LEGAL.contactEmail} /> ou{" "}
        <LegalMail address={LEGAL.secondaryEmail} />. Voir aussi nos{" "}
        <LegalLink href={APP_ROUTES.terms}>conditions d’utilisation</LegalLink>.
      </p>
    ),
  },
];

export function PrivacyPolicy() {
  return (
    <LegalDocument
      current={APP_ROUTES.privacy}
      title="Politique de confidentialité"
      intro={
        <>
          <p>
            Cette politique explique quelles données Avenoir collecte, pourquoi,
            avec qui elles sont partagées et comment vous gardez la main dessus.
            Elle décrit le fonctionnement réel de l’application, sans formule
            générique.
          </p>
          <p lang="en">
            An English version of this policy is available:{" "}
            <LegalLink href={APP_ROUTES.privacyEn}>
              Privacy Policy (English)
            </LegalLink>
            .
          </p>
        </>
      }
      summary={
        <LegalList>
          <li>
            Nous collectons ce qu’il faut pour faire fonctionner Avenoir, rien
            de plus.
          </li>
          <li>
            Pas de publicité, pas de mesure d’audience, pas de revente de
            données.
          </li>
          <li>
            L’accès à Google Calendar est facultatif, limité au strict
            nécessaire et révocable en un clic.
          </li>
          <li>
            Les données Google ne servent jamais à l’IA ni à générer des images
            ou d’autres contenus.
          </li>
          <li>Vous pouvez supprimer votre compte vous-même, à tout moment.</li>
        </LegalList>
      }
      sections={SECTIONS}
    />
  );
}
