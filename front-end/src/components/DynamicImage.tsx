"use client";

/* eslint-disable @next/next/no-img-element */

import Image from "next/image";

type DynamicImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
};

function isRemoteImage(src: string) {
  return /^https?:\/\//i.test(src);
}

export default function DynamicImage({
  src,
  alt,
  width,
  height,
  priority = false,
  className,
}: DynamicImageProps) {
  if (isRemoteImage(src)) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = "/figma/catalogo/review-1.png";
        }}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
    />
  );
}
