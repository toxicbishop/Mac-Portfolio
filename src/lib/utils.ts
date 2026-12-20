import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Resolve a public/ asset path against Vite's configured BASE_URL. */
export function assetUrl(assetPath: string): string {
  const cleanPath = assetPath.replace(/^\/+/, '')
  return `${import.meta.env.BASE_URL}${cleanPath}`
}
