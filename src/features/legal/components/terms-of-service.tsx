import { APP_ROUTES, settingsRoute } from "@/core/config/app-routes";
import {
  LegalDocument,
  LegalLink,
  LegalList,
  LegalMail,
  type LegalSection,
  LegalTerm,
} from "@/features/legal/components/legal-document";
import { LEGAL } from "@/features/legal/legal.constants";

const GOOGLE_TERMS = "https://policies.google.com/terms";

const SECTIONS: LegalSection[] = [
  {
    id: "objet",
    title: "Objet",
    body: (
      <>
        <p>
          Ces conditions encadrent l’utilisation d’Avenoir, application de
          planification éditée par <LegalTerm>{LEGAL.publisher}</LegalTerm>,
          ingénieur logiciel (« nous »).
        </p>
        <p>
          En créant un compte ou en utilisant Avenoir, vous acceptez ces
          conditions ainsi que notre{" "}
          <LegalLink href={APP_ROUTES.privacy}>
            politique de confidentialité
          </LegalLink>
          . Si vous ne les acceptez pas, n’utilisez pas le service.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "Le service",
    body: (
      <>
        <p>
          Avenoir réunit dans un même espace un calendrier, des tâches, des
          catégories, une vue d’équipe et une messagerie en temps réel. Il
          permet aussi, si vous le souhaitez, de synchroniser votre calendrier
          avec Google Calendar.
        </p>
        <p>
          Avenoir est aujourd’hui proposé gratuitement. Le service évolue : des
          fonctionnalités peuvent être ajoutées, modifiées ou retirées. Si une
          offre payante est un jour introduite, elle fera l’objet de
          conditions spécifiques présentées avant toute souscription, et rien
          ne vous sera facturé sans votre accord explicite.
        </p>
      </>
    ),
  },
  {
    id: "compte",
    title: "Votre compte",
    body: (
      <LegalList>
        <li>Vous devez avoir au moins 16 ans pour créer un compte.</li>
        <li>
          Les informations que vous fournissez doivent être exactes, en
          particulier votre adresse email, qui sert à vérifier votre compte et
          à le récupérer.
        </li>
        <li>
          Un compte correspond à une personne. Vous êtes responsable de la
          confidentialité de votre mot de passe et de ce qui est fait depuis
          votre compte.
        </li>
        <li>
          Si vous pensez que votre compte a été compromis, changez votre mot
          de passe depuis{" "}
          <LegalLink href={settingsRoute("security")}>
            Paramètres › Sécurité
          </LegalLink>{" "}
          (vos autres sessions sont alors déconnectées), puis prévenez-nous.
        </li>
      </LegalList>
    ),
  },
  {
    id: "espaces",
    title: "Espaces de travail et collaboration",
    body: (
      <>
        <p>
          Chaque compte dispose d’un espace personnel. Vous pouvez créer des
          espaces d’équipe, dont vous êtes alors le propriétaire, et y inviter
          d’autres personnes en tant qu’administrateur ou membre.
        </p>
        <LegalList>
          <li>
            Ce que vous publiez dans un espace d’équipe (tâches, événements,
            messages, fichiers) est visible par tous ses membres.
          </li>
          <li>
            N’invitez que des personnes qui ont accepté de recevoir votre
            invitation par email.
          </li>
          <li>
            Le propriétaire d’un espace en contrôle les membres et le contenu.
            S’il supprime l’espace, ou s’il supprime son compte, tout le
            contenu de l’espace est supprimé, y compris celui des autres
            membres.
          </li>
        </LegalList>
      </>
    ),
  },
  {
    id: "contenu",
    title: "Votre contenu",
    body: (
      <>
        <p>
          Vous restez propriétaire de tout ce que vous créez ou importez dans
          Avenoir. Vous nous accordez seulement le droit d’héberger, de copier
          et d’afficher ce contenu dans la mesure nécessaire pour faire
          fonctionner le service pour vous et pour les membres avec qui vous le
          partagez. Ce droit prend fin quand le contenu ou votre compte est
          supprimé, sous réserve des délais décrits dans la politique de
          confidentialité.
        </p>
        <p>
          Vous êtes responsable du contenu que vous publiez et garantissez
          disposer des droits nécessaires pour le partager.
        </p>
      </>
    ),
  },
  {
    id: "usage-acceptable",
    title: "Utilisation acceptable",
    body: (
      <>
        <p>En utilisant Avenoir, vous vous engagez à ne pas :</p>
        <LegalList>
          <li>
            publier du contenu illégal, haineux, harcelant, ou qui porte
            atteinte aux droits d’autrui ;
          </li>
          <li>
            envoyer du spam, notamment par le biais des invitations ou de la
            messagerie ;
          </li>
          <li>
            partager des logiciels malveillants ou des fichiers dangereux ;
          </li>
          <li>
            tenter d’accéder aux comptes ou aux espaces d’autres personnes, ou
            de contourner les mesures de sécurité ;
          </li>
          <li>
            surcharger le service, l’automatiser de façon abusive ou en
            extraire massivement les données ;
          </li>
          <li>
            utiliser Avenoir pour développer un service concurrent en copiant
            son interface ou ses contenus.
          </li>
        </LegalList>
      </>
    ),
  },
  {
    id: "services-tiers",
    title: "Services tiers",
    body: (
      <>
        <p>
          La connexion avec Google et l’intégration Google Calendar reposent
          sur des services fournis par Google, soumis à ses propres{" "}
          <LegalLink href={GOOGLE_TERMS}>conditions d’utilisation</LegalLink>.
          Ces intégrations sont facultatives : vous pouvez utiliser Avenoir
          avec une simple adresse email et un mot de passe.
        </p>
        <p>
          Ce qu’Avenoir lit et écrit dans votre compte Google est décrit
          précisément dans la{" "}
          <LegalLink href={`${APP_ROUTES.privacy}#donnees-google`}>
            section dédiée de la politique de confidentialité
          </LegalLink>
          . Vous pouvez déconnecter Google Calendar à tout moment depuis{" "}
          <LegalLink href={settingsRoute("integrations")}>
            Paramètres › Intégrations
          </LegalLink>
          .
        </p>
        <p>
          Nous ne sommes pas responsables des interruptions ou des changements
          des services tiers, qui peuvent affecter certaines fonctionnalités.
        </p>
      </>
    ),
  },
  {
    id: "disponibilite",
    title: "Disponibilité du service",
    body: (
      <p>
        Nous faisons de notre mieux pour qu’Avenoir soit disponible et fiable,
        mais le service est fourni « en l’état », sans garantie de
        disponibilité continue. Il peut être interrompu pour maintenance,
        mise à jour ou en cas de panne d’un hébergeur. Pour les informations
        importantes, conservez vos propres copies.
      </p>
    ),
  },
  {
    id: "responsabilite",
    title: "Responsabilité",
    body: (
      <p>
        Dans les limites permises par la loi, nous ne pourrons être tenus
        responsables des dommages indirects liés à l’utilisation d’Avenoir,
        tels qu’une perte de données, de chiffre d’affaires ou d’opportunité.
        Rien dans ces conditions ne limite notre responsabilité en cas de
        faute lourde ou intentionnelle, ni les droits que vous accorde la loi
        en tant que consommateur.
      </p>
    ),
  },
  {
    id: "resiliation",
    title: "Suspension et résiliation",
    body: (
      <>
        <p>
          Vous pouvez arrêter d’utiliser Avenoir à tout moment et supprimer
          votre compte depuis{" "}
          <LegalLink href={settingsRoute("security")}>
            Paramètres › Sécurité
          </LegalLink>
          . La suppression est immédiate et définitive.
        </p>
        <p>
          Nous pouvons suspendre ou fermer un compte qui enfreint ces
          conditions, met en danger la sécurité du service ou d’autres
          utilisateurs, ou si la loi nous y oblige. Sauf urgence ou obligation
          légale, nous vous prévenons par email en expliquant la raison.
        </p>
      </>
    ),
  },
  {
    id: "propriete",
    title: "Propriété intellectuelle",
    body: (
      <p>
        Le nom Avenoir, son logo, son interface et ses contenus éditoriaux
        appartiennent à l’éditeur. Ces conditions ne vous accordent aucun droit
        sur eux en dehors de l’utilisation normale du service. Les composants
        open source utilisés par Avenoir restent soumis à leurs licences
        respectives.
      </p>
    ),
  },
  {
    id: "modifications",
    title: "Modifications des conditions",
    body: (
      <p>
        Nous pouvons faire évoluer ces conditions, par exemple pour suivre les
        évolutions du service ou de la loi. La date en haut de la page est
        alors mise à jour. En cas de changement important, nous vous
        prévenons par email ou dans l’application avant son entrée en vigueur.
        Continuer à utiliser Avenoir après cette date vaut acceptation des
        nouvelles conditions.
      </p>
    ),
  },
  {
    id: "litiges",
    title: "Litiges",
    body: (
      <p>
        En cas de désaccord, écrivez-nous d’abord : nous chercherons une
        solution amiable. Si vous êtes consommateur, vous conservez dans tous
        les cas la protection des règles impératives du pays où vous résidez
        et le droit de saisir les juridictions compétentes.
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
        <LegalMail address={LEGAL.secondaryEmail} />.
      </p>
    ),
  },
];

export function TermsOfService() {
  return (
    <LegalDocument
      current={APP_ROUTES.terms}
      title="Conditions d’utilisation"
      intro={
        <p>
          Ces conditions fixent les règles entre vous et Avenoir : ce que nous
          vous fournissons, ce que nous attendons de vous, et ce qui se passe
          si l’un de nous souhaite y mettre fin. Elles sont écrites pour être
          lues.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
