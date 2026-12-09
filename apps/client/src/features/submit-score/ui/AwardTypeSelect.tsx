import {
  AWARD_COMPETITION_TYPES,
  AWARD_COMPETITION_TYPE_LABEL,
  type AwardCompetitionType,
} from "@/entities/certification";
import { Select } from "./Select";

type AwardTypeSelectProps = {
  // 아직 고르지 않았으면 null
  value: AwardCompetitionType | null;
  onChange: (value: AwardCompetitionType) => void;
  disabled?: boolean;
};

export function AwardTypeSelect(props: AwardTypeSelectProps) {
  return (
    <Select
      label="대회 종류"
      placeholder="대회 종류를 선택해 주세요"
      options={AWARD_COMPETITION_TYPES}
      getOptionLabel={(type) => AWARD_COMPETITION_TYPE_LABEL[type]}
      {...props}
    />
  );
}
