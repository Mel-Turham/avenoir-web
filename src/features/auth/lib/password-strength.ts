export type PasswordLevel = "weak" | "medium" | "strong";

export const PASSWORD_LEVELS: PasswordLevel[] = ["weak", "medium", "strong"];

export const PASSWORD_HINT = "8 caractères avec majuscule, chiffre et symbole.";

const RULES = [
  {
    test: (v: string) => v.length >= 8,
    tip: "Utilisez au moins 8 caractères.",
  },
  {
    test: (v: string) => /\p{Ll}/u.test(v) && /\p{Lu}/u.test(v),
    tip: "Mélangez majuscules et minuscules.",
  },
  { test: (v: string) => /\d/.test(v), tip: "Ajoutez un chiffre." },
  {
    test: (v: string) => /[^\p{L}\d\s]/u.test(v),
    tip: "Ajoutez un symbole.",
  },
];

export function getPasswordStrength(value: string) {
  const missing = RULES.filter((rule) => !rule.test(value));
  const level: PasswordLevel =
    missing.length === 0
      ? "strong"
      : missing.length === 1 && value.length >= 8
        ? "medium"
        : "weak";

  return { level, tip: missing[0]?.tip ?? "Mot de passe solide." };
}
