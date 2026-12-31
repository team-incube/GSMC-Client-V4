import type { ReactNode } from "react";
import { EyeIcon, FileTextIcon } from "@repo/ui";
import type { PendingScore } from "@/entities/score";
import { type SubmissionFields, toSubmissionRows } from "../lib/submissionRows";
import { ProjectDetail } from "./ProjectDetail";

const formatClassInfo = ({ grade, classNumber, number }: PendingScore["student"]) =>
  grade == null || classNumber == null || number == null ? "" : `${grade}학년 ${classNumber}반 ${number}번`;

export function SubmissionDetail({ score }: { score: PendingScore }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-wash px-4 py-3">
        <span className="truncate text-[14px] leading-[21px] font-semibold text-strong">{score.student.name}</span>
        <span className="shrink-0 text-[12px] leading-[18px] tracking-[0.08em] text-soft">
          {formatClassInfo(score.student)}
        </span>
      </div>

      {score.evidence && <EvidenceText evidence={score.evidence} dgProjectId={score.dgProjectId} />}

      <SubmissionRows label="제출 내용" submission={score} />

      {score.files.length > 0 && (
        <Section label="증빙서류">
          <ul className="flex flex-col gap-2">
            {score.files.map((file, index) => (
              <li key={file.uri}>
                <FileLink
                  name={`${score.files.length > 1 ? `${index + 1}. ` : ""}${file.displayName}`}
                  uri={file.uri}
                />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

export function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="pt-5">
      <h3 className="pb-2 text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft">{label}</h3>
      {children}
    </section>
  );
}

type EvidenceTextProps = { evidence: { title: string; content: string }; dgProjectId?: string | null };

export function EvidenceText({ evidence, dgProjectId }: EvidenceTextProps) {
  return (
    <>
      <Section label="프로젝트">
        {dgProjectId ? (
          <ProjectDetail dgProjectId={dgProjectId} title={evidence.title} />
        ) : (
          <p className="rounded-lg bg-wash px-4 py-3 text-[13px] leading-[19.5px] font-medium text-strong">
            {evidence.title}
          </p>
        )}
      </Section>
      <Section label="활동 내용">
        <p className="rounded-lg bg-wash px-4 py-3 text-[13px] leading-[22px] whitespace-pre-wrap text-body">
          {evidence.content}
        </p>
      </Section>
    </>
  );
}

export function SubmissionRows({ label, submission }: { label: string; submission: SubmissionFields }) {
  const rows = toSubmissionRows(submission);
  if (rows.length === 0) return null;

  return (
    <Section label={label}>
      <dl className="rounded-lg bg-wash px-4 py-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4 border-b border-line/60 py-1.5 last:border-b-0"
          >
            <dt className="shrink-0 text-[11px] leading-[16.5px] tracking-[0.08em] text-faint">{row.label}</dt>
            <dd className="text-right text-[13px] leading-[19.5px] break-keep text-body">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function FileLink({ name, uri }: { name: string; uri: string }) {
  return (
    <a
      href={uri}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} 새 창에서 보기`}
      className="flex items-center gap-3 rounded-lg border border-line bg-wash px-[17px] py-[13px] transition-colors hover:border-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
    >
      <FileTextIcon aria-hidden className="size-[15px] shrink-0 text-soft" />
      <span className="min-w-0 flex-1 truncate text-[13px] leading-[19.5px] text-body">{name}</span>
      <EyeIcon aria-hidden className="size-[13px] shrink-0 text-faint" />
    </a>
  );
}
