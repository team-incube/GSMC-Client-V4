export type ScoreRadarItem = {
  label: string;
  score: number;
  maxScore: number;
};

type ScoreRadarChartProps = {
  items: ScoreRadarItem[];
  // 스크린 리더가 읽을 그래프 설명
  caption: string;
  className?: string;
};

const WIDTH = 320;
const HEIGHT = 260;
const CENTER_X = WIDTH / 2;
const CENTER_Y = 130;
// 꼭짓점까지의 거리와, 그 바깥에 두는 항목 이름까지의 거리
const RADIUS = 86;
const LABEL_RADIUS = 104;
const RING_COUNT = 4;

type Point = { x: number; y: number };

// 12시 방향에서 시작해 시계 방향으로 돈다.
function pointAt(index: number, count: number, radius: number): Point {
  const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER_X + radius * Math.cos(angle), y: CENTER_Y + radius * Math.sin(angle) };
}

function toPolygon(points: Point[]): string {
  return points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

// 항목 이름이 그래프를 침범하지 않도록, 꼭짓점이 놓인 방향으로 글자를 민다.
function anchorOf(x: number): "start" | "middle" | "end" {
  if (x > CENTER_X + 1) return "start";
  if (x < CENTER_X - 1) return "end";
  return "middle";
}

export function ScoreRadarChart({ items, caption, className }: ScoreRadarChartProps) {
  // 꼭짓점이 3개는 돼야 면이 생긴다.
  if (items.length < 3) return null;

  const ratios = items.map(({ score, maxScore }) =>
    maxScore > 0 ? Math.min(1, Math.max(0, score / maxScore)) : 0,
  );
  const valuePoints = ratios.map((ratio, i) => pointAt(i, items.length, RADIUS * ratio));
  const axisPoints = items.map((_, i) => pointAt(i, items.length, RADIUS));

  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="w-full">
        {/* 배경 그물 */}
        {Array.from({ length: RING_COUNT }, (_, ring) => (
          <polygon
            key={ring}
            points={toPolygon(items.map((_, i) => pointAt(i, items.length, (RADIUS * (ring + 1)) / RING_COUNT)))}
            className="fill-none stroke-line"
            strokeWidth={1}
          />
        ))}
        {axisPoints.map((point, i) => (
          <line
            key={i}
            x1={CENTER_X}
            y1={CENTER_Y}
            x2={point.x}
            y2={point.y}
            className="stroke-line"
            strokeWidth={1}
          />
        ))}

        {/* 점수 면 */}
        <polygon points={toPolygon(valuePoints)} className="fill-brand/20 stroke-brand" strokeWidth={2} />
        {valuePoints.map((point, i) => (
          <circle key={i} cx={point.x} cy={point.y} r={2.5} className="fill-brand" />
        ))}

        {/* 항목 이름 */}
        {items.map((item, i) => {
          const point = pointAt(i, items.length, LABEL_RADIUS);
          return (
            <text
              key={item.label}
              x={point.x}
              y={point.y}
              textAnchor={anchorOf(point.x)}
              dominantBaseline="middle"
              className="fill-soft text-[10px]"
            >
              {item.label}
            </text>
          );
        })}
      </svg>

      {/* 그래프를 읽을 수 없을 때를 위해 같은 내용을 글로 둔다. */}
      <figcaption className="sr-only">
        {caption}
        <ul>
          {items.map((item) => (
            <li key={item.label}>
              {item.label} {item.score}점 / {item.maxScore}점
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
