type CurrentFileProps = {
  fileNames: string[];
  // 새 파일을 골랐으면 기존 파일을 지운 것처럼 보여 준다.
  replaced: boolean;
};

export function CurrentFile({ fileNames, replaced }: CurrentFileProps) {
  if (fileNames.length === 0) return null;
  return (
    <div className="text-[12px] leading-[18px] text-soft">
      현재 파일
      <ul className={replaced ? "text-faint line-through" : "text-body"}>
        {fileNames.map((name, index) => (
          <li key={`${name}-${index}`} className="break-all">
            {name}
          </li>
        ))}
      </ul>
      {replaced && <p className="text-soft">새로 올린 파일로 기존 파일이 모두 교체됩니다.</p>}
    </div>
  );
}
