"use client";

import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Calendar03Icon,
  CheckListIcon,
  Clock01Icon,
  GridViewIcon,
  LeftToRightListBulletIcon,
  Search01Icon,
  Tag01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CategoryCard,
  NewCategoryCard,
} from "@/features/categories/components/category-card";
import { useCan } from "@/features/workspaces/hooks/use-permissions";
import { CategoriesBodySkeleton } from "@/features/categories/components/categories-skeleton";
import { CategoryDialog } from "@/features/categories/components/category-dialog";
import { CategoryOverview } from "@/features/categories/components/category-overview";
import {
  type CategorySort,
  type CategorySortKey,
  CategoryTable,
} from "@/features/categories/components/category-table";
import { useCategoriesQuery } from "@/features/categories/hooks/use-categories";
import { useCategoryStats } from "@/features/categories/lib/category-stats";
import { useCategoryStatsQuery } from "@/features/dashboard/hooks/use-stats";
import type { Category } from "@/features/categories/types";
import { formatDuration } from "@/lib/date";
import { useAppStore } from "@/store/app-store";

const SORT_ITEMS: Record<CategorySortKey, string> = {
  name: "Nom",
  upcoming: "Événements à venir",
  week: "Temps planifié",
  tasks: "Tâches ouvertes",
};

type Layout = "table" | "cards";

export function CategoriesView() {
  const { categories, statsOf, totalMinutes, weekDays, now } =
    useCategoryStats();
  const workspaceId = useAppStore((s) => s.activeWorkspaceId);
  const categoriesQuery = useCategoriesQuery(workspaceId);
  const statsQuery = useCategoryStatsQuery(workspaceId);
  const loading =
    categoriesQuery.isPending ||
    statsQuery.isPending ||
    (categories.length === 0 && (categoriesQuery.data?.length ?? 0) > 0);
  const [layout, setLayout] = useState<Layout>("table");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<CategorySort>({ key: "week", dir: "desc" });
  const [dialog, setDialog] = useState<{ open: boolean; category?: Category }>({
    open: false,
  });

  const search = query.trim().toLowerCase();
  const filtered = categories
    .filter(
      (category) =>
        !search ||
        category.name.toLowerCase().includes(search) ||
        category.description?.toLowerCase().includes(search),
    )
    .sort((a, b) => {
      const first = statsOf(a);
      const second = statsOf(b);
      const difference =
        sort.key === "name"
          ? a.name.localeCompare(b.name, "fr")
          : sort.key === "upcoming"
            ? first.upcoming - second.upcoming
            : sort.key === "week"
              ? first.weekMinutes - second.weekMinutes
              : first.openTasks - second.openTasks;
      return sort.dir === "asc" ? difference : -difference;
    });

  const totals = categories.reduce(
    (acc, category) => {
      const stats = statsOf(category);
      return {
        upcoming: acc.upcoming + stats.upcoming,
        openTasks: acc.openTasks + stats.openTasks,
        totalTasks: acc.totalTasks + stats.totalTasks,
        active: acc.active + (stats.weekMinutes > 0 ? 1 : 0),
      };
    },
    { upcoming: 0, openTasks: 0, totalTasks: 0, active: 0 },
  );

  function toggleSort(key: CategorySortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "name" ? "asc" : "desc" },
    );
  }

  const openEdit = (category: Category) => setDialog({ open: true, category });
  const openNew = () => setDialog({ open: true });
  const canManage = useCan()("categories:manage");

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Catégories"
        description="Les repères qui organisent vos événements et vos tâches."
        actions={
          canManage && (
            <Button onClick={openNew}>
              <HugeiconsIcon icon={Add01Icon} />
              <span className="hidden sm:inline">Nouvelle catégorie</span>
            </Button>
          )
        }
      />

      {loading ? (
        <CategoriesBodySkeleton layout={layout} />
      ) : categories.length === 0 ? (
        <main className="flex flex-1 flex-col p-4 md:p-6">
          <EmptyState
              illustration="emptyFolder"
              bordered
              className="flex-1"
              title="Aucune catégorie"
              description={
                canManage
                  ? "Les catégories colorent et regroupent vos événements et vos tâches. Créez-en une pour commencer, par exemple « Réunion » ou « Congé »."
                  : "Les catégories colorent et regroupent vos événements et vos tâches. Un administrateur de l’espace peut en créer."
              }
              action={
                canManage && (
                  <Button onClick={openNew}>Créer une catégorie</Button>
                )
              }
            />
        </main>
      ) : (
        <main className="flex flex-col gap-6 p-4 md:p-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              icon={<HugeiconsIcon icon={Tag01Icon} strokeWidth={2} />}
              accent="purple"
              label="Catégories"
              value={String(categories.length)}
              detail={`${totals.active} actives cette semaine`}
            />
            <KpiCard
              icon={<HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />}
              accent="blue"
              label="Temps planifié"
              value={formatDuration(totalMinutes)}
              detail="sur la semaine en cours"
            />
            <KpiCard
              icon={<HugeiconsIcon icon={Calendar03Icon} strokeWidth={2} />}
              accent="orange"
              label="À venir"
              value={String(totals.upcoming)}
              detail="événements planifiés"
            />
            <KpiCard
              icon={<HugeiconsIcon icon={CheckListIcon} strokeWidth={2} />}
              accent="green"
              label="Tâches ouvertes"
              value={String(totals.openTasks)}
              detail={`sur ${totals.totalTasks} tâches au total`}
            />
          </div>

          <CategoryOverview
            categories={categories}
            statsOf={statsOf}
            totalMinutes={totalMinutes}
            weekDays={weekDays}
          />

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-72">
                <HugeiconsIcon
                  icon={Search01Icon}
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Rechercher une catégorie…"
                  aria-label="Rechercher une catégorie"
                  className="h-9 bg-background pl-9 shadow-xs"
                />
              </div>

              <div className="flex items-center gap-1 sm:ml-auto">
                <Select
                  items={SORT_ITEMS}
                  value={sort.key}
                  onValueChange={(value) =>
                    value &&
                    setSort({
                      key: value as CategorySortKey,
                      dir: value === "name" ? "asc" : "desc",
                    })
                  }
                >
                  <SelectTrigger className="w-full border-border bg-background shadow-xs sm:w-56">
                    <span className="text-muted-foreground">Trier par</span>
                    <SelectValue className="flex-none font-medium" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(SORT_ITEMS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={
                    sort.dir === "asc" ? "Tri croissant" : "Tri décroissant"
                  }
                  onClick={() => toggleSort(sort.key)}
                >
                  <HugeiconsIcon
                    icon={sort.dir === "asc" ? ArrowUp01Icon : ArrowDown01Icon}
                  />
                </Button>
              </div>

              <Tabs
                value={layout}
                onValueChange={(v) => setLayout(v as Layout)}
              >
                <TabsList>
                  <TabsTrigger value="table" aria-label="Vue tableau">
                    <HugeiconsIcon icon={LeftToRightListBulletIcon} />
                    <span className="hidden md:inline">Tableau</span>
                  </TabsTrigger>
                  <TabsTrigger value="cards" aria-label="Vue cartes">
                    <HugeiconsIcon icon={GridViewIcon} />
                    <span className="hidden md:inline">Cartes</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {layout === "table" ? (
              <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
                <CategoryTable
                  categories={filtered}
                  statsOf={statsOf}
                  weekDays={weekDays}
                  now={now}
                  sort={sort}
                  onSort={toggleSort}
                  onEdit={openEdit}
                />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    stats={statsOf(category)}
                    weekDays={weekDays}
                    now={now}
                    onEdit={openEdit}
                  />
                ))}
                {canManage && <NewCategoryCard onCreate={openNew} />}
              </div>
            )}
          </section>
        </main>
      )}

      <CategoryDialog
        open={dialog.open}
        category={dialog.category}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
      />
    </div>
  );
}
