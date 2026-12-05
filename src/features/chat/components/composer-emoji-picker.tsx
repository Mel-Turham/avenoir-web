"use client";

import type { RefObject } from "react";
import {
  EmojiPicker,
  EmojiPickerCategories,
  EmojiPickerContent,
  EmojiPickerFooter,
  EmojiPickerHeader,
  type EmojiPickerI18nOverrides,
  EmojiPickerList,
  EmojiPickerPreview,
  EmojiPickerSearch,
  EmojiPickerSkinTone,
  EmojiPickerTrigger,
} from "@/components/reui/emoji-picker";

const I18N: EmojiPickerI18nOverrides = {
  labels: {
    trigger: "Ajouter un emoji",
    panel: "Sélecteur d’emoji",
    search: "Rechercher un emoji",
    clearSearch: "Effacer la recherche",
    list: "Emoji",
    categories: "Catégories d’emoji",
    frequent: "Fréquemment utilisés",
    recent: "Récemment utilisés",
    searchResults: "Résultats",
    custom: "Personnalisés",
    smileys: "Smileys et émotions",
    people: "Personnes et corps",
    nature: "Animaux et nature",
    food: "Nourriture et boissons",
    travel: "Voyages et lieux",
    activities: "Activités",
    objects: "Objets",
    symbols: "Symboles",
    flags: "Drapeaux",
    skinTone: "Teint",
    skinTones: [
      "Par défaut",
      "Clair",
      "Moyen-clair",
      "Moyen",
      "Moyen-foncé",
      "Foncé",
    ],
    empty: "Aucun emoji trouvé",
    emptyHint: "Essayez un autre mot",
    loading: "Chargement des emoji",
    error: "Impossible de charger les emoji",
    retry: "Réessayer",
    preview: "Choisissez un emoji",
  },
  functions: {
    formatResultCount: (count) =>
      count === 1 ? "1 emoji trouvé" : `${count} emoji trouvés`,
    formatSelected: (label) => `${label} ajouté`,
  },
};

export function ComposerEmojiPicker({
  onSelect,
  returnFocus,
}: {
  onSelect: (emoji: string) => void;
  returnFocus: RefObject<HTMLTextAreaElement | null>;
}) {
  return (
    <EmojiPicker
      value={null}
      locale="fr"
      shortcodes={false}
      i18n={I18N}
      recentStorageKey="avenoir-chat-emoji-recent"
      skinToneStorageKey="avenoir-chat-emoji-skin-tone"
      onEmojiSelect={({ value }) => onSelect(value)}
    >
      <EmojiPickerTrigger
        variant="ghost"
        className="shrink-0 rounded-full text-muted-foreground"
      />
      <EmojiPickerContent side="top" align="start" returnFocus={returnFocus}>
        <EmojiPickerHeader>
          <EmojiPickerSearch />
        </EmojiPickerHeader>
        <EmojiPickerCategories />
        <EmojiPickerList />
        <EmojiPickerFooter>
          <EmojiPickerPreview />
          <EmojiPickerSkinTone />
        </EmojiPickerFooter>
      </EmojiPickerContent>
    </EmojiPicker>
  );
}
