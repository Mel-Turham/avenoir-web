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

const scope = (value: string) => (
  <code key={value} className="font-mono text-xs break-all">
    {value}
  </code>
);

const SECTIONS: LegalSection[] = [
  {
    id: "controller",
    title: "Who is responsible for your data",
    body: (
      <>
        <p>
          Avenoir is a planning application (tasks, calendar and team
          messaging) published by <LegalTerm>{LEGAL.publisher}</LegalTerm>, a
          software engineer, who acts as the data controller for the data
          described in this policy.
        </p>
        <p>
          For any question about this policy or your data, write to{" "}
          <LegalMail address={LEGAL.contactEmail} />.
        </p>
      </>
    ),
  },
  {
    id: "data-collected",
    title: "The data we collect",
    body: (
      <>
        <p>
          We only collect what Avenoir needs to work. Here is the complete
          list.
        </p>
        <LegalTable
          head={["Category", "Data"]}
          rows={[
            [
              "Account",
              "Email address, name, username and password. The password is hashed with Argon2: we never know it in plain text.",
            ],
            [
              "Profile (optional)",
              "Profile picture, phone number, city, color, status, working hours and time zone.",
            ],
            [
              "Preferences",
              "Accent color, calendar settings (default view, first day of the week, weekends, time format) and notification preferences.",
            ],
            [
              "Content you create",
              "Workspaces, categories, tasks, events, conversations, messages and attachments (images, voice messages, files).",
            ],
            [
              "Invitations",
              "The email address of a person you invite to a workspace, in order to send them the invitation.",
            ],
            [
              "Google data",
              "Only if you authorize it: see the section “Data received from Google”.",
            ],
            [
              "Technical data",
              "For each session: IP address, approximate location derived from it (city, region, country), browser (user agent) and sign-in dates. The location is computed on our servers with the DB-IP Lite database: your IP address is not sent to any third-party service for this. If you enable browser notifications: the subscription endpoint provided by your browser. Server request logs, from which passwords, tokens and codes are removed.",
            ],
          ]}
        />
        <p>
          Your online presence (online, typing or recording a voice message) is
          computed in real time for the members of your workspaces and is not
          stored in the database.
        </p>
        <p>
          Avenoir uses <LegalTerm>no advertising tools</LegalTerm>, no
          analytics tools and no third-party trackers.
        </p>
      </>
    ),
  },
  {
    id: "google-data",
    title: "Data received from Google",
    body: (
      <>
        <p>
          Avenoir can access your Google Account in two cases, always at your
          request and only after Google’s consent screen.
        </p>

        <LegalSubheading>Sign in with Google</LegalSubheading>
        <p>
          With the <code className="font-mono text-sm">openid</code>,{" "}
          <code className="font-mono text-sm">email</code> and{" "}
          <code className="font-mono text-sm">profile</code> scopes, we receive
          your Google account ID, your email address (verified by Google), your
          name and your profile picture. They are used only to create your
          Avenoir account and sign you in. We never receive your Google
          password.
        </p>

        <LegalSubheading>Connect Google Calendar</LegalSubheading>
        <p>
          This integration is optional. You turn it on from{" "}
          <LegalLink href={settingsRoute("integrations")}>
            Settings › Integrations
          </LegalLink>{" "}
          and it requests the following scopes:
        </p>
        <LegalTable
          head={["Scope", "Why we request it"]}
          rows={[
            [
              scope("openid, email"),
              "Identify the connected Google account and show its address in your settings.",
            ],
            [
              scope("calendar.calendarlist.readonly"),
              "List your calendars (name, color, primary calendar) so you can choose which ones to import.",
            ],
            [
              scope("calendar.events.readonly"),
              "Read the events of the calendars you selected, to display them in your Avenoir calendar. Read-only: Avenoir can neither modify nor delete these events.",
            ],
            [
              scope("calendar.app.created"),
              "Create a secondary calendar named “Avenoir” in your account and copy your Avenoir events into it. This scope is limited to calendars created by Avenoir: your other calendars are never writable by the app.",
            ],
          ]}
        />
        <p>In practice, this is what we do with this data:</p>
        <LegalList>
          <li>
            <LegalTerm>What we read.</LegalTerm> For the calendars you select,
            over a window from 90 days in the past to 365 days ahead: the
            title, description, location, dates, status and link of each
            event. We also read your own response to the invitation so that
            events you declined are not imported. We do not store the list of
            other attendees.
          </li>
          <li>
            <LegalTerm>What we write.</LegalTerm> Only in the “Avenoir”
            calendar created by the app: the Avenoir events you take part in
            (title, description with the workspace name, location, dates,
            status and reminder), from 30 days in the past to 365 days ahead.
          </li>
          <li>
            <LegalTerm>Who can see it.</LegalTerm> Imported events are stored
            in your personal workspace, which only you can see. They are not
            shared with the members of your team workspaces or with anyone
            else.
          </li>
          <li>
            <LegalTerm>How it is protected.</LegalTerm> The access tokens
            issued by Google are encrypted with AES-256-GCM before being
            stored. The connection uses OAuth 2.0 with PKCE.
          </li>
          <li>
            <LegalTerm>How long it is kept.</LegalTerm> Synchronization runs in
            the background while the integration is active. An event deleted in
            Google, or that falls outside the window above, is removed from
            Avenoir at the next synchronization.
          </li>
          <li>
            <LegalTerm>How to stop everything.</LegalTerm> The “Disconnect”
            button revokes access with Google and deletes from our servers the
            tokens, your calendar list and all imported events. You can also
            ask for the “Avenoir” calendar to be removed from your Google
            Account. Finally, you can remove access at any time from{" "}
            <LegalLink href={GOOGLE_PERMISSIONS}>
              your Google Account permissions page
            </LegalLink>
            .
          </li>
        </LegalList>

        <LegalSubheading>Limited Use</LegalSubheading>
        <p>
          Avenoir’s use and transfer to any other app of information received
          from Google APIs will adhere to the{" "}
          <LegalLink href={GOOGLE_USER_DATA_POLICY}>
            Google API Services User Data Policy
          </LegalLink>
          , including the Limited Use requirements.
        </p>
        <p>In particular:</p>
        <LegalList>
          <li>
            Google user data is used only to display and synchronize your
            calendar in Avenoir, a feature you can see and control;
          </li>
          <li>
            it is never sold, and never used for advertising, profiling or
            credit assessment;
          </li>
          <li>
            it is never used to develop, improve or train artificial
            intelligence or machine learning models, whether generalized or
            not, and Avenoir does not generate any images or other content with
            artificial intelligence;
          </li>
          <li>
            it is not transferred to any third party, except the hosting
            providers that run the service (see below) or where required by
            law;
          </li>
          <li>
            no human reads it, unless you explicitly ask us to (for example for
            support), for security purposes, or to comply with the law.
          </li>
        </LegalList>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your data",
    body: (
      <>
        <LegalList>
          <li>
            <LegalTerm>To run Avenoir:</LegalTerm> display your tasks,
            calendar, workspaces and conversations, and share them with the
            members you chose.
          </li>
          <li>
            <LegalTerm>To keep your account secure:</LegalTerm> manage your
            sessions, detect abuse and rate-limit requests.
          </li>
          <li>
            <LegalTerm>To email you:</LegalTerm> address verification,
            password reset codes, password change confirmations, invitations
            and a daily summary of your day. The daily summary can be turned
            off in{" "}
            <LegalLink href={settingsRoute("notifications")}>
              Settings › Notifications
            </LegalLink>
            .
          </li>
          <li>
            <LegalTerm>To notify you:</LegalTerm> task reminders, invitations,
            new messages and assignments, in the app and, if you enable them,
            in your browser.
          </li>
        </LegalList>
        <p>
          If you live in the European Union, this processing is based on the
          performance of the service you asked for (your account and its
          content), on your consent (Google Calendar, browser notifications),
          which you can withdraw at any time, and on our legitimate interest in
          securing the service (sessions, logs, abuse prevention).
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share your data with",
    body: (
      <>
        <p>
          <LegalTerm>With the members of your workspaces.</LegalTerm> When you
          join a team workspace, its members see your name, photo, email, the
          profile information you filled in, your availability (computed from
          that workspace’s events), and the tasks, events and messages shared
          in that workspace.
        </p>
        <p>
          <LegalTerm>With our technical providers</LegalTerm>, only to run the
          service:
        </p>
        <LegalTable
          head={["Provider", "Role"]}
          rows={[
            ["Vercel", "Hosting of the web application."],
            ["Render", "Hosting of the API and the real-time server."],
            ["Neon", "Hosting of the PostgreSQL database."],
            [
              "Cloudinary",
              "Storage of profile pictures, workspace images and chat attachments.",
            ],
            ["Resend", "Sending emails."],
            [
              "Google",
              "Sign in with Google and Google Calendar, if you use them.",
            ],
            [
              "Your browser’s push service",
              "Delivery of browser notifications, if you enable them. The content is end-to-end encrypted between our server and your browser.",
            ],
          ]}
        />
        <p>
          We do not sell or rent your data. We would only disclose it to an
          authority if the law requires us to.
        </p>
        <p>
          These providers may process data outside your country, including in
          the United States. These transfers are covered by the contractual
          safeguards offered by these providers, such as the European
          Commission’s Standard Contractual Clauses.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep your data",
    body: (
      <LegalList>
        <li>
          <LegalTerm>Account and content:</LegalTerm> as long as your account
          exists.
        </li>
        <li>
          <LegalTerm>Sessions:</LegalTerm> 30 days at most, after which you
          need to sign in again.
        </li>
        <li>
          <LegalTerm>Verification and reset codes:</LegalTerm> valid for 10
          minutes and single-use.
        </li>
        <li>
          <LegalTerm>Notifications:</LegalTerm> read or archived notifications
          are deleted automatically after 90 days.
        </li>
        <li>
          <LegalTerm>Google Calendar data:</LegalTerm> until you disconnect the
          integration or delete your account.
        </li>
        <li>
          <LegalTerm>Backups and logs:</LegalTerm> database backups and our
          hosts’ logs keep copies for a limited time, after which they are
          overwritten.
        </li>
      </LegalList>
    ),
  },
  {
    id: "deletion",
    title: "Deleting your account",
    body: (
      <>
        <p>
          You can delete your account yourself from{" "}
          <LegalLink href={settingsRoute("security")}>
            Settings › Security
          </LegalLink>
          . Deletion is immediate and permanent:
        </p>
        <LegalList>
          <li>your profile, preferences, sessions and photo are deleted;</li>
          <li>
            the workspaces you own are deleted with all their content (tasks,
            events, conversations, images);
          </li>
          <li>
            the Google Calendar integration and all imported data are deleted;
          </li>
          <li>
            messages, tasks and events you created in workspaces owned by
            other people remain visible to their members, but are no longer
            linked to your account.
          </li>
        </LegalList>
        <p>
          If you can no longer access your account, email us at{" "}
          <LegalMail address={LEGAL.contactEmail} /> from the account’s address
          and we will delete it for you.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <>
        <LegalList>
          <li>All traffic goes through HTTPS.</li>
          <li>Passwords are hashed with Argon2.</li>
          <li>Google tokens are encrypted with AES-256-GCM.</li>
          <li>
            The session token is stored in a cookie that page JavaScript cannot
            read (HttpOnly).
          </li>
          <li>
            OAuth connections use PKCE, and requests are rate-limited to curb
            abuse.
          </li>
        </LegalList>
        <p>
          No system is infallible. If a data breach is likely to affect you, we
          will inform you as soon as possible.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <>
        <p>
          Avenoir only uses cookies and local data that are essential to the
          service. That is why no consent banner is shown.
        </p>
        <LegalTable
          head={["Item", "Purpose"]}
          rows={[
            [
              "Session cookie",
              "Keeps you signed in (HttpOnly, 30 days).",
            ],
            [
              "avenoir_session cookie",
              "Tells the app you are signed in so it can send you to the right page (30 days, contains no personal data).",
            ],
            [
              "Google sign-in cookie",
              "Secures the round trip with Google during sign-in, then expires.",
            ],
            [
              "Browser local storage",
              "Remembers the theme, the active workspace, recent emojis and the current step of a password reset.",
            ],
          ]}
        />
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>At any time, you can:</p>
        <LegalList>
          <li>
            view and correct your information in{" "}
            <LegalLink href={settingsRoute("profile")}>
              Settings › Profile
            </LegalLink>
            ;
          </li>
          <li>delete your account and your data;</li>
          <li>request a copy of your data in a machine-readable format;</li>
          <li>object to processing or ask for it to be restricted;</li>
          <li>
            withdraw your consent by disconnecting Google Calendar or turning
            off notifications.
          </li>
        </LegalList>
        <p>
          For requests that cannot be made from the app, write to{" "}
          <LegalMail address={LEGAL.contactEmail} />. We reply within one
          month. If you believe your rights are not respected, you can contact
          the data protection authority of your country (in France, the CNIL).
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Avenoir is intended for people aged 16 and over. We do not knowingly
        collect data about younger children. If you think we have, contact us
        and we will delete the account concerned.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change this policy, the date at the top of the page will be
        updated. For any significant change, especially regarding the use of
        Google data, we will notify you by email or in the app before it takes
        effect.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        {LEGAL.publisher}, publisher of Avenoir:{" "}
        <LegalMail address={LEGAL.contactEmail} /> or{" "}
        <LegalMail address={LEGAL.secondaryEmail} />. See also our{" "}
        <LegalLink href={APP_ROUTES.terms}>terms of service</LegalLink> (in
        French).
      </p>
    ),
  },
];

export function PrivacyPolicyEn() {
  return (
    <LegalDocument
      lang="en"
      updatedAt={LEGAL.updatedAtEn}
      current={APP_ROUTES.privacyEn}
      title="Privacy Policy"
      intro={
        <>
          <p>
            Avenoir is a planning app that brings your calendar, your tasks and
            your team’s messages into one place. This policy explains what data
            Avenoir collects, why, who it is shared with and how you stay in
            control of it, including the data Avenoir receives from Google
            APIs when you sign in with Google or connect Google Calendar.
          </p>
          <p>
            This is the English version of our{" "}
            <LegalLink href={APP_ROUTES.privacy}>
              politique de confidentialité
            </LegalLink>
            . Both versions have the same content.
          </p>
        </>
      }
      summary={
        <LegalList>
          <li>We collect what Avenoir needs to work, nothing more.</li>
          <li>No advertising, no analytics, no sale of data.</li>
          <li>
            Google Calendar access is optional, limited to what is strictly
            needed and revocable in one click.
          </li>
          <li>
            Google user data is never used for AI or to generate images or
            other content.
          </li>
          <li>You can delete your account yourself, at any time.</li>
        </LegalList>
      }
      sections={SECTIONS}
    />
  );
}
