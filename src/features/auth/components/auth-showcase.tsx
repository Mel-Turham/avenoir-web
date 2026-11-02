"use client";

import { usePathname } from "next/navigation";
import { ThemedImage } from "@/components/themed-image";
import { cn } from "@/lib/utils";

const DEFAULT_SHOWCASE = {
  lines: ["Une tête plus légère.", "Des journées mieux pensées."],
  image: "calendar",
  alt: "Aperçu du calendrier Avenoir",
};

const SIGNUP_SHOWCASE = {
  lines: ["Créez votre espace.", "Avancez sur ce qui compte."],
  image: "tasks",
  alt: "Aperçu du tableau des tâches Avenoir",
};

export function AuthShowcase() {
  const signup = usePathname() === "/signup";
  const { lines, image, alt } = signup ? SIGNUP_SHOWCASE : DEFAULT_SHOWCASE;

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-svh p-3 lg:block",
        signup && "lg:order-first",
      )}
    >
      <div className="auth-backdrop relative h-full overflow-hidden rounded-xl">
        <div className="absolute top-[7%] left-[9%] max-w-md pr-6 text-foreground">
          <p className="font-heading text-xl leading-snug font-semibold tracking-tight xl:text-2xl">
            {lines[0]}
            <br />
            {lines[1]}
          </p>
        </div>
        <ThemedImage
          lightSrc={`/auth/${image}-light.webp`}
          darkSrc={`/auth/${image}-dark.webp`}
          alt={alt}
          width={2560}
          height={1600}
          sizes="1500px"
          className="absolute top-[20%] left-[9%] h-[92%] w-auto max-w-none rounded-2xl border shadow-float [mask-image:linear-gradient(to_bottom,black_45%,transparent_85%)]"
        />
      </div>
    </aside>
  );
}
