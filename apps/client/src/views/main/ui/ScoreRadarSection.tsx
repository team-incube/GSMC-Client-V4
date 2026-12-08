import { shortCategoryName } from "@repo/lib";
import { ScoreRadarChart } from "@repo/ui";
import type { MyCertification } from "@/entities/certification";
import { SectionCard } from "./SectionCard";

type ScoreRadarSectionProps = {
  categories: MyCertification["categories"];
};

export function ScoreRadarSection({ categories }: ScoreRadarSectionProps) {
  return (
    <SectionCard title="영역별 분포">
      <div className="px-4 py-5 sm:px-6">
        <ScoreRadarChart
          className="mx-auto w-full max-w-[340px]"
          caption="영역별 인정 점수 분포"
          items={categories.map((category) => ({
            label: shortCategoryName(category.code),
            score: category.score,
            maxScore: category.maxScore,
          }))}
        />
        <p className="pt-2 text-center text-[12px] leading-[18px] text-soft">바깥쪽에 가까울수록 만점에 가까워요.</p>
      </div>
    </SectionCard>
  );
}
