import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

type ThemedImageProps = Omit<ImageProps, "src"> & {
  lightSrc: ImageProps["src"];
  darkSrc: ImageProps["src"];
};

export function ThemedImage({
  lightSrc,
  darkSrc,
  alt,
  className,
  ...props
}: ThemedImageProps) {
  return (
    <>
      <Image
        src={lightSrc}
        alt={alt}
        className={cn("dark:hidden", className)}
        {...props}
      />
      <Image
        src={darkSrc}
        alt={alt}
        className={cn("hidden dark:block", className)}
        {...props}
      />
    </>
  );
}
