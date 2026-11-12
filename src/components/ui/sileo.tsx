"use client";

import { Toaster as SileoToaster } from "sileo";

export function Toaster() {
  return (
    <SileoToaster
      position="top-center"
      options={{
        styles: {
          title: "normal-case!",
          description: "text-muted-foreground! text-center!",
        },
      }}
    />
  );
}
