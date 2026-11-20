"use client";

import { sileo } from "sileo";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/core/api/api-error";
import type { UpdateProfileInput } from "@/core/api/endpoints/users.endpoints";
import {
  ProfileInput,
  Row,
  SETTING_CONTROL,
  SettingSelect,
  SettingsCard,
} from "@/features/settings/components/settings-parts";
import { TimezonePicker } from "@/features/timezones/components/timezone-picker";
import { AvatarField } from "@/features/users/components/avatar-field";
import { useCurrentUser } from "@/features/users/hooks/use-me";
import { useUpdateProfile } from "@/features/users/hooks/use-user-mutations";
import { cn } from "@/lib/utils";
import type { UserStatus } from "@/shared/types/user";

const STATUS_ITEMS: Record<UserStatus, string> = {
  available: "Disponible",
  busy: "Occupé·e",
  away: "Absent·e",
};

export function ProfileSettings() {
  const user = useCurrentUser();
  const updateProfile = useUpdateProfile();

  if (!user) return null;

  const saveProfile = async (patch: UpdateProfileInput) => {
    try {
      await updateProfile.mutateAsync(patch);
      sileo.success({ title: "Profil mis à jour" });
    } catch (error) {
      sileo.error({
        title: "Profil non enregistré",
        description: ApiError.from(error).message,
      });
      throw error;
    }
  };

  const quiet = (patch: UpdateProfileInput) =>
    saveProfile(patch).catch(() => undefined);

  return (
    <>
      <SettingsCard title="Identité">
        <Row title="Photo" description="JPEG, PNG ou WebP, 5 Mo maximum.">
          <AvatarField user={user} />
        </Row>
        <Row title="Nom complet">
          <ProfileInput
            value={user.name}
            onCommit={(name) => saveProfile({ name: name ?? "" })}
            ariaLabel="Nom complet"
          />
        </Row>
        <Row
          title="Nom d'utilisateur"
          description="3 à 30 caractères : lettres, chiffres, points ou underscores."
        >
          <ProfileInput
            value={user.username}
            nullable
            placeholder="ex. mel.turham"
            onCommit={(username) => saveProfile({ username })}
            ariaLabel="Nom d'utilisateur"
          />
        </Row>
        <Row
          title="Email"
          description="Utilisé pour la connexion, les invitations et les rappels."
        >
          <Input
            type="email"
            value={user.email}
            readOnly
            aria-label="Email"
            className={cn(SETTING_CONTROL, "text-muted-foreground")}
          />
        </Row>
      </SettingsCard>

      <SettingsCard title="Coordonnées">
        <Row title="Téléphone">
          <ProfileInput
            type="tel"
            value={user.phone}
            nullable
            placeholder="+33 6 12 34 56 78"
            onCommit={(phone) => saveProfile({ phone })}
            ariaLabel="Téléphone"
          />
        </Row>
        <Row title="Localisation">
          <ProfileInput
            value={user.location}
            nullable
            placeholder="Paris, France"
            onCommit={(location) => saveProfile({ location })}
            ariaLabel="Localisation"
          />
        </Row>
      </SettingsCard>

      <SettingsCard title="Disponibilité">
        <Row
          title="Statut"
          description="Indique votre disponibilité à l'équipe."
        >
          <SettingSelect
            value={user.status}
            items={STATUS_ITEMS}
            onChange={(status) => quiet({ status: status as UserStatus })}
          />
        </Row>
        <Row
          title="Fuseau horaire"
          description="Les heures du calendrier sont affichées dans ce fuseau."
        >
          <TimezonePicker
            value={user.timezone}
            className={SETTING_CONTROL}
            onChange={(timezone) => quiet({ timezone })}
          />
        </Row>
      </SettingsCard>
    </>
  );
}
