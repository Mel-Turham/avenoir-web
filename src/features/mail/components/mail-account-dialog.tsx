"use client";

import {
  ArrowDown01Icon,
  ArrowLeft02Icon,
  LinkSquare02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { type FormEvent, type ReactNode, useState } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError } from "@/core/api/api-error";
import {
  useConnectMailProvider,
  useCreateMailAccount,
  useDiscoverMail,
  useMailAccountList,
  useUpdateMailAccount,
} from "@/features/mail/hooks/use-mail-accounts";
import { useMailStore } from "@/features/mail/store/mail-store";
import type {
  MailAccount,
  MailSecurity,
  OAuthDiscovery,
  PasswordDiscovery,
  ServerSettings,
  UpdateMailAccountInput,
} from "@/features/mail/types";
import { cn } from "@/lib/utils";

type PortOption = { port: number; security: MailSecurity };

const IMAP_PORTS: Record<string, PortOption> = {
  "993": { port: 993, security: "tls" },
  "143": { port: 143, security: "starttls" },
};

const SMTP_PORTS: Record<string, PortOption> = {
  "465": { port: 465, security: "tls" },
  "587": { port: 587, security: "starttls" },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SERVER_FIELDS = [
  "username",
  "imap.host",
  "imap.port",
  "imap.security",
  "smtp.host",
  "smtp.port",
  "smtp.security",
];

type Errors = Record<string, string>;

const portLabel = ({ port, security }: PortOption) =>
  `${port} · ${security === "tls" ? "SSL/TLS" : "STARTTLS"}`;

const emptyServer = (port: number, security: MailSecurity): ServerSettings => ({
  host: "",
  port,
  security,
});

const sameServer = (a: ServerSettings, b: ServerSettings) =>
  a.host === b.host && a.port === b.port && a.security === b.security;

function readErrors(error: unknown, fields: string[]) {
  const failure = ApiError.from(error);
  const errors: Errors = {};
  for (const detail of failure.errors) {
    if (fields.includes(detail.field)) errors[detail.field] ??= detail.message;
  }
  if (Object.keys(errors).length === 0) errors.form = failure.message;
  return errors;
}

const hasServerError = (errors: Errors) =>
  SERVER_FIELDS.some((field) => errors[field]);

export function MailAccountDialog() {
  const dialog = useMailStore((s) => s.accountDialog);
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const account = useMailAccountList().find(
    (a) => dialog?.mode === "edit" && a.id === dialog.accountId,
  );

  return (
    <Dialog
      open={Boolean(dialog)}
      onOpenChange={(open) => {
        if (!open) openAccountDialog(null);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        {dialog?.mode === "add" && <AddAccountForm />}
        {dialog?.mode === "edit" && account && (
          <EditAccountForm key={account.id} account={account} />
        )}
      </DialogContent>
    </Dialog>
  );
}

type Step =
  | { kind: "email" }
  | { kind: "oauth"; discovery: OAuthDiscovery }
  | { kind: "password"; discovery: PasswordDiscovery | null };

function AddAccountForm() {
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const discover = useDiscoverMail();
  const create = useCreateMailAccount();
  const connect = useConnectMailProvider();
  const [step, setStep] = useState<Step>({ kind: "email" });
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [imap, setImap] = useState(emptyServer(993, "tls"));
  const [smtp, setSmtp] = useState(emptyServer(465, "tls"));
  const [showServers, setShowServers] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<string | null>(null);

  function manual(message: string | null) {
    setUsername(email.trim());
    setImap(emptyServer(993, "tls"));
    setSmtp(emptyServer(465, "tls"));
    setShowServers(true);
    setNotice(message);
    setStep({ kind: "password", discovery: null });
  }

  function submitEmail(event: FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setErrors({ email: "Adresse e-mail invalide." });
      return;
    }
    setErrors({});
    discover.mutate(value, {
      onSuccess: (discovery) => {
        if (discovery.method === "oauth") {
          setStep({ kind: "oauth", discovery });
          return;
        }
        setUsername(discovery.username);
        setImap(discovery.imap);
        setSmtp(discovery.smtp);
        setShowServers(!discovery.verified);
        setNotice(null);
        setStep({ kind: "password", discovery });
      },
      onError: (error) => {
        const failure = ApiError.from(error);
        if (failure.status === 422) {
          manual(failure.message);
          return;
        }
        setErrors(readErrors(error, ["email"]));
      },
    });
  }

  function submitPassword(event: FormEvent) {
    event.preventDefault();
    if (!password) {
      setErrors({ password: "Mot de passe requis." });
      return;
    }
    if (!imap.host || !smtp.host) {
      setShowServers(true);
      setErrors({
        ...(imap.host ? {} : { "imap.host": "Serveur de réception requis." }),
        ...(smtp.host ? {} : { "smtp.host": "Serveur d’envoi requis." }),
      });
      return;
    }
    setErrors({});
    create.mutate(
      {
        email: email.trim(),
        displayName: displayName.trim() || undefined,
        username: username.trim() || undefined,
        password,
        imap,
        smtp,
      },
      {
        onSuccess: (account) => {
          openAccountDialog(null);
          sileo.success({
            title: "Boîte mail connectée",
            description: account.email,
          });
        },
        onError: (error) => {
          const next = readErrors(error, [
            "email",
            "password",
            ...SERVER_FIELDS,
          ]);
          if (hasServerError(next)) setShowServers(true);
          setErrors(next);
        },
      },
    );
  }

  if (step.kind === "oauth") {
    const { discovery } = step;
    return (
      <>
        <DialogHeader>
          <DialogTitle>Compte {discovery.providerName} détecté</DialogTitle>
          <DialogDescription>
            {discovery.email} se connecte de façon sécurisée avec votre compte{" "}
            {discovery.providerName}, sans mot de passe à saisir dans Avenoir.
          </DialogDescription>
        </DialogHeader>
        {!discovery.available && (
          <p className="text-sm text-muted-foreground">
            La connexion {discovery.providerName} n’est pas encore disponible.
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => setStep({ kind: "email" })}>
            Retour
          </Button>
          <Button
            disabled={!discovery.available}
            loading={connect.isPending}
            onClick={() => connect.mutate(discovery.provider)}
          >
            Continuer avec {discovery.providerName}
          </Button>
        </DialogFooter>
      </>
    );
  }

  if (step.kind === "password") {
    const { discovery } = step;
    return (
      <form onSubmit={submitPassword} className="contents">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Retour"
              onClick={() => {
                setErrors({});
                setStep({ kind: "email" });
              }}
              className="-ml-1.5 text-muted-foreground"
            >
              <HugeiconsIcon icon={ArrowLeft02Icon} />
            </Button>
            <span className="truncate">{email.trim()}</span>
          </DialogTitle>
          <DialogDescription>
            Avenoir teste la connexion avant d’enregistrer le compte. Votre mot
            de passe est chiffré et n’est jamais affiché.
          </DialogDescription>
        </DialogHeader>

        <DiscoveryStatus discovery={discovery} notice={notice} />

        <PasswordField
          id="mail-password"
          label={
            discovery?.appPassword
              ? "Mot de passe d’application"
              : "Mot de passe"
          }
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoFocus
          hint={
            discovery?.appPassword && (
              <AppPasswordHint
                name={discovery.providerName}
                url={discovery.appPassword.url}
              />
            )
          }
        />

        <ServerSection
          open={showServers}
          onToggle={() => setShowServers((v) => !v)}
          username={username}
          onUsernameChange={setUsername}
          imap={imap}
          onImapChange={setImap}
          smtp={smtp}
          onSmtpChange={setSmtp}
          errors={errors}
        />

        <FormError message={errors.form} />

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => openAccountDialog(null)}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            loading={create.isPending}
            className="sm:min-w-32"
          >
            Connecter
          </Button>
        </DialogFooter>
      </form>
    );
  }

  return (
    <form onSubmit={submitEmail} className="contents">
      <DialogHeader>
        <DialogTitle>Ajouter une boîte mail</DialogTitle>
        <DialogDescription>
          Saisissez votre adresse : Avenoir retrouve automatiquement les
          réglages de votre messagerie.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="mail-name">
            Nom affiché
            <span className="font-normal text-muted-foreground">
              (facultatif)
            </span>
          </FieldLabel>
          <Input
            id="mail-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Camille Martin"
            autoComplete="name"
          />
        </Field>
        <Field data-invalid={Boolean(errors.email) || undefined}>
          <FieldLabel htmlFor="mail-email">Adresse e-mail</FieldLabel>
          <Input
            id="mail-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.com"
            autoComplete="email"
            autoFocus
            aria-invalid={Boolean(errors.email) || undefined}
          />
          {errors.email && (
            <FieldError className="text-xs">{errors.email}</FieldError>
          )}
        </Field>
      </div>

      <FormError message={errors.form} />

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => openAccountDialog(null)}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          loading={discover.isPending}
          className="sm:min-w-32"
        >
          Continuer
        </Button>
      </DialogFooter>
    </form>
  );
}

function DiscoveryStatus({
  discovery,
  notice,
}: {
  discovery: PasswordDiscovery | null;
  notice: string | null;
}) {
  if (!discovery) {
    return (
      <p className="text-sm text-system-orange-text">
        {notice ??
          "Serveur introuvable. Renseignez les paramètres de votre messagerie."}
      </p>
    );
  }

  const name = discovery.providerName ?? discovery.imap.host;
  return (
    <p
      className={cn(
        "text-sm",
        discovery.verified
          ? "text-muted-foreground"
          : "text-system-orange-text",
      )}
    >
      {discovery.verified
        ? `${name} · réglages détectés automatiquement.`
        : `${name} · réglages devinés, vérifiez-les avant de continuer.`}
    </p>
  );
}

function AppPasswordHint({ name, url }: { name: string | null; url: string }) {
  return (
    <>
      {name ?? "Votre fournisseur"} n’accepte pas votre mot de passe habituel.{" "}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
      >
        Créer un mot de passe d’application
        <HugeiconsIcon icon={LinkSquare02Icon} className="size-3" />
      </a>
    </>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
  autoFocus,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type="password"
        autoComplete="current-password"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error) || undefined}
      />
      {error ? (
        <FieldError className="text-xs">{error}</FieldError>
      ) : hint ? (
        <FieldDescription className="text-xs">{hint}</FieldDescription>
      ) : null}
    </Field>
  );
}

function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}

function ServerSection({
  open,
  onToggle,
  username,
  onUsernameChange,
  imap,
  onImapChange,
  smtp,
  onSmtpChange,
  errors,
}: {
  open: boolean;
  onToggle: () => void;
  username: string;
  onUsernameChange: (value: string) => void;
  imap: ServerSettings;
  onImapChange: (value: ServerSettings) => void;
  smtp: ServerSettings;
  onSmtpChange: (value: ServerSettings) => void;
  errors: Errors;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Button
        type="button"
        variant="ghost"
        onClick={onToggle}
        aria-expanded={open}
        className="-mx-2 w-fit gap-1.5 px-2 text-muted-foreground"
      >
        Paramètres du serveur
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          className={cn(
            "transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </Button>
      {open && (
        <div className="flex flex-col gap-4">
          <Field data-invalid={Boolean(errors.username) || undefined}>
            <FieldLabel htmlFor="mail-username">Identifiant</FieldLabel>
            <Input
              id="mail-username"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              autoComplete="username"
              aria-invalid={Boolean(errors.username) || undefined}
            />
            {errors.username && (
              <FieldError className="text-xs">{errors.username}</FieldError>
            )}
          </Field>
          <ServerFields
            id="imap"
            label="Réception (IMAP)"
            value={imap}
            ports={IMAP_PORTS}
            onChange={onImapChange}
            error={
              errors["imap.host"] ??
              errors["imap.port"] ??
              errors["imap.security"]
            }
          />
          <ServerFields
            id="smtp"
            label="Envoi (SMTP)"
            value={smtp}
            ports={SMTP_PORTS}
            onChange={onSmtpChange}
            error={
              errors["smtp.host"] ??
              errors["smtp.port"] ??
              errors["smtp.security"]
            }
          />
        </div>
      )}
    </div>
  );
}

function ServerFields({
  id,
  label,
  value,
  ports,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: ServerSettings;
  ports: Record<string, PortOption>;
  onChange: (value: ServerSettings) => void;
  error?: string;
}) {
  const items = Object.fromEntries(
    Object.entries(ports).map(([key, option]) => [key, portLabel(option)]),
  );

  return (
    <fieldset
      data-invalid={Boolean(error) || undefined}
      className="flex flex-col gap-2"
    >
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-[minmax(0,1fr)_9.5rem] gap-2">
        <Input
          id={`${id}-host`}
          aria-label={`Serveur ${label}`}
          value={value.host}
          onChange={(e) => onChange({ ...value, host: e.target.value.trim() })}
          placeholder={id === "imap" ? "imap.exemple.com" : "smtp.exemple.com"}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(error) || undefined}
        />
        <Select
          items={items}
          value={String(value.port)}
          onValueChange={(key) => {
            const next = key ? ports[key] : undefined;
            if (next) onChange({ ...value, ...next });
          }}
        >
          <SelectTrigger
            aria-label={`Port ${label}`}
            className="h-10! w-full tabular-nums"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(items).map(([key, text]) => (
              <SelectItem key={key} value={key}>
                {text}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {error && <FieldError className="text-xs">{error}</FieldError>}
    </fieldset>
  );
}

function EditAccountForm({ account }: { account: MailAccount }) {
  const openAccountDialog = useMailStore((s) => s.openAccountDialog);
  const update = useUpdateMailAccount();
  const connect = useConnectMailProvider();
  const settings = account.settings;
  const [displayName, setDisplayName] = useState(account.displayName ?? "");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(settings?.username ?? "");
  const [imap, setImap] = useState(settings?.imap ?? emptyServer(993, "tls"));
  const [smtp, setSmtp] = useState(settings?.smtp ?? emptyServer(465, "tls"));
  const [showServers, setShowServers] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const imapAccount = account.provider === "imap";
  const broken = account.status !== "active";
  const appPasswordUrl = account.brand.appPasswordUrl;

  const serversChanged =
    Boolean(settings) &&
    (username !== settings?.username ||
      !sameServer(imap, settings?.imap ?? imap) ||
      !sameServer(smtp, settings?.smtp ?? smtp));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (imapAccount && (broken || serversChanged) && !password) {
      setErrors({
        password: broken
          ? "Saisissez le mot de passe pour reconnecter le compte."
          : "Saisissez le mot de passe pour enregistrer les nouveaux réglages.",
      });
      return;
    }
    const name = displayName.trim() || null;
    const input: UpdateMailAccountInput = {
      ...(name !== account.displayName ? { displayName: name } : {}),
      ...(password ? { password } : {}),
      ...(serversChanged ? { username: username.trim(), imap, smtp } : {}),
    };
    if (Object.keys(input).length === 0) {
      openAccountDialog(null);
      return;
    }
    setErrors({});
    update.mutate(
      { accountId: account.id, input },
      {
        onSuccess: () => {
          openAccountDialog(null);
          sileo.success({
            title: password ? "Compte reconnecté" : "Compte mis à jour",
            description: account.email,
          });
        },
        onError: (error) => {
          const next = readErrors(error, [
            "displayName",
            "password",
            ...SERVER_FIELDS,
          ]);
          if (hasServerError(next)) setShowServers(true);
          setErrors(next);
        },
      },
    );
  }

  return (
    <form onSubmit={submit} className="contents">
      <DialogHeader>
        <DialogTitle>
          {broken ? "Reconnecter le compte" : "Modifier le compte"}
        </DialogTitle>
        <DialogDescription>{account.email}</DialogDescription>
      </DialogHeader>

      {broken && account.lastError && (
        <p className="text-sm text-destructive">{account.lastError}</p>
      )}

      <div className="flex flex-col gap-4">
        <Field data-invalid={Boolean(errors.displayName) || undefined}>
          <FieldLabel htmlFor="edit-name">Nom affiché</FieldLabel>
          <Input
            id="edit-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder={account.email}
            aria-invalid={Boolean(errors.displayName) || undefined}
          />
          {errors.displayName ? (
            <FieldError className="text-xs">{errors.displayName}</FieldError>
          ) : (
            <FieldDescription className="text-xs">
              Visible par vos destinataires et dans la liste de vos comptes.
            </FieldDescription>
          )}
        </Field>
        {imapAccount && (
          <PasswordField
            id="edit-password"
            label={
              appPasswordUrl
                ? "Mot de passe d’application"
                : broken
                  ? "Mot de passe"
                  : "Nouveau mot de passe"
            }
            value={password}
            onChange={setPassword}
            error={errors.password}
            autoFocus={broken}
            placeholder={broken ? undefined : "Laisser vide pour le garder"}
            hint={
              appPasswordUrl && (
                <AppPasswordHint
                  name={account.brand.name}
                  url={appPasswordUrl}
                />
              )
            }
          />
        )}
      </div>

      {imapAccount && settings && (
        <ServerSection
          open={showServers}
          onToggle={() => setShowServers((v) => !v)}
          username={username}
          onUsernameChange={setUsername}
          imap={imap}
          onImapChange={setImap}
          smtp={smtp}
          onSmtpChange={setSmtp}
          errors={errors}
        />
      )}

      <FormError message={errors.form} />

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={() => openAccountDialog(null)}
        >
          Annuler
        </Button>
        {!imapAccount && broken ? (
          <Button
            type="button"
            loading={connect.isPending}
            onClick={() => {
              if (account.provider !== "imap") connect.mutate(account.provider);
            }}
          >
            Reconnecter avec {account.brand.name}
          </Button>
        ) : (
          <Button
            type="submit"
            loading={update.isPending}
            className="sm:min-w-32"
          >
            {broken ? "Reconnecter" : "Enregistrer"}
          </Button>
        )}
      </DialogFooter>
    </form>
  );
}
