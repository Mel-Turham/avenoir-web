import Link from "next/link";
import type { ReactNode } from "react";
import { APP_ROUTES } from "@/core/config/app-routes";

const LINK =
  "font-medium text-foreground underline underline-offset-4 decoration-foreground/30 transition-colors hover:decoration-foreground";

type Block = {
  lang: "fr" | "en";
  label: string;
  title: string;
  purpose: ReactNode;
  googleTitle: string;
  google: ReactNode[];
  policy: ReactNode;
};

const BLOCKS: Block[] = [
  {
    lang: "fr",
    label: "Français",
    title: "À quoi sert Avenoir",
    purpose: (
      <>
        Avenoir est une application de planification. Elle réunit votre
        calendrier, vos tâches et la messagerie de votre équipe dans un seul
        espace, pour organiser votre semaine et savoir quoi faire ensuite.
      </>
    ),
    googleTitle: "Ce que fait Avenoir avec votre compte Google",
    google: [
      <>
        <strong className="font-medium text-foreground">
          Se connecter avec Google
        </strong>{" "}
        : votre nom, votre adresse email et votre photo servent uniquement à
        créer votre compte et à vous connecter.
      </>,
      <>
        <strong className="font-medium text-foreground">
          Google Calendar, facultatif
        </strong>{" "}
        : Avenoir lit les événements des agendas que vous choisissez pour les
        afficher dans votre calendrier Avenoir, et copie vos événements Avenoir
        dans un agenda « Avenoir » qu’il crée lui-même. Il ne modifie jamais vos
        autres agendas.
      </>,
      <>
        Les données Google ne sont ni vendues, ni utilisées pour la publicité,
        ni partagées avec des tiers. Avenoir n’utilise pas l’intelligence
        artificielle et ne génère aucune image ni aucun contenu à partir de vos
        données.
      </>,
      <>
        Vous pouvez déconnecter Google à tout moment : l’accès est révoqué et
        les données importées sont supprimées.
      </>,
    ],
    policy: (
      <>
        Tous les détails sont dans notre{" "}
        <Link href={APP_ROUTES.privacy} className={LINK}>
          politique de confidentialité
        </Link>{" "}
        et nos{" "}
        <Link href={APP_ROUTES.terms} className={LINK}>
          conditions d’utilisation
        </Link>
        .
      </>
    ),
  },
  {
    lang: "en",
    label: "English",
    title: "What Avenoir does",
    purpose: (
      <>
        Avenoir is a planning app. It brings your calendar, your tasks and your
        team’s messages into one place, so you can organize your week and
        always know what to do next.
      </>
    ),
    googleTitle: "How Avenoir uses your Google Account",
    google: [
      <>
        <strong className="font-medium text-foreground">
          Sign in with Google
        </strong>
        : your name, email address and profile picture are used only to create
        your account and sign you in.
      </>,
      <>
        <strong className="font-medium text-foreground">
          Google Calendar, optional
        </strong>
        : Avenoir reads the events of the calendars you choose to display them
        in your Avenoir calendar, and copies your Avenoir events into an
        “Avenoir” calendar it creates itself. It never modifies your other
        calendars.
      </>,
      <>
        Google user data is never sold, never used for advertising and never
        shared with third parties. Avenoir does not use artificial intelligence
        and does not generate any images or other content from your data.
      </>,
      <>
        You can disconnect Google at any time: access is revoked and imported
        data is deleted.
      </>,
    ],
    policy: (
      <>
        Read the full details in our{" "}
        <Link href={APP_ROUTES.privacyEn} className={LINK}>
          Privacy Policy
        </Link>
        .
      </>
    ),
  },
];

export function AboutSection() {
  return (
    <section id="a-propos" className="scroll-mt-16 border-t py-20 lg:py-28">
      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <h2 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
          À propos d’Avenoir
          <span className="block text-muted-foreground" lang="en">
            About Avenoir
          </span>
        </h2>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {BLOCKS.map((block) => (
            <article
              key={block.lang}
              lang={block.lang}
              className="surface-shell flex"
            >
              <div className="surface-card flex w-full flex-col gap-6 p-6 sm:p-8">
                <p className="font-mono text-xs tracking-[0.12em] text-primary uppercase">
                  {block.label}
                </p>
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.02em]">
                    {block.title}
                  </h3>
                  <p className="mt-3 text-base leading-7 text-muted-foreground">
                    {block.purpose}
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.015em]">
                    {block.googleTitle}
                  </h3>
                  <ul className="mt-3 grid list-disc gap-2 pl-5 text-base leading-7 text-muted-foreground marker:text-muted-foreground/60">
                    {block.google.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
                <p className="mt-auto text-sm leading-6 text-muted-foreground">
                  {block.policy}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
