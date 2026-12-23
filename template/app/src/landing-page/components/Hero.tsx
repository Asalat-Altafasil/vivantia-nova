// VIVANTIA NOVA / فيفانتيا نوفا — Hero.
// Same structure as the Open SaaS Hero (badge/headline/sub/two CTAs/banner),
// with VIVANTIA NOVA names, logo and prompts. Gold on dark green (#012a1c)
// tokens come from the supplied official logo (playbook Stage 3).
// Before use: copy assets/vivantia_nova_logo_transparent.svg into
// template/app/src/client/static/ and confirm the import path compiles.
import { Button } from "../../../client/components/ui/button";
import vivantiaLogo from "../../../client/static/vivantia_nova_logo_transparent.svg";

export function Hero() {
  return (
    <div className="relative w-full bg-[#012a1c] pt-14 text-white">
      <div className="md:p-24">
        <div className="mx-auto max-w-8xl px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center lg:mb-18">
            <img src={vivantiaLogo} alt="VIVANTIA NOVA logo · شعار فيفانتيا نوفا" width={120} height={120} className="mx-auto" />
            <p className="mt-4 font-bold tracking-[0.18em] text-[#ebbb66]">
              PROGRESS. CONNECTED. · نتقدم معاً
            </p>
            <h1 className="mt-4 text-5xl font-bold sm:text-6xl">
              A United Enterprise for a{" "}
              <span className="bg-gradient-to-br from-[#ffdf92] to-[#d19841] bg-clip-text text-transparent">
                Smarter Tomorrow
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#d8e6dd]">
              VIVANTIA NOVA coordinates logistics, medical services,
              construction and contracts under one bilingual Saudi enterprise —
              planned for 2027. مؤسسة متكاملة نحو مستقبل أكثر ذكاءً.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button size="lg" variant="outline" asChild>
                <a href="#divisions">Explore Our Business · أعمالنا</a>
              </Button>
              <Button size="lg" variant="default" asChild>
                <a href="#one">
                  Discover VIVANTIA NOVA ONE <span aria-hidden="true">→</span>
                </a>
              </Button>
            </div>
            <p className="mt-6 text-sm text-[#d8e6dd]">
              VIVANTIA NOVA ONE is a planned internal platform (prototype),
              not a deployed product.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
