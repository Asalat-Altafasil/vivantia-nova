import { ReactNode } from "react";

// VIVANTIA NOVA shell (Stage 4): gold-on-dark-green tokens from the supplied
// logo (#012a1c / #ebbb66; gold-text #8a5a12 for small text on light, AA).
// Structure and props unchanged from the Open SaaS original.
export function AuthPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col justify-center bg-[#012a1c] px-4 py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-lg bg-[#f7f5ef] px-4 py-8 shadow-xl ring-1 ring-[#ebbb66]/50 sm:px-10">
          <div className="-mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
