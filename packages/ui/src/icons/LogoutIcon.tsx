import type { SVGProps } from "react";

// Figma 원본이 좌우로 뒤집혀 쓰이므로(화살표가 문 밖을 향함) 아이콘 안에서 미리 뒤집어 둔다.
export function LogoutIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 19.65 19.65" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g
        transform="matrix(-1 0 0 1 19.65 0)"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      >
        <path d="M0.825 9.82615H12.0043" />
        <path strokeLinejoin="round" d="M5.81279 4.21395L0.825 9.82395L5.81279 15.4361" />
        <path d="M10.0104 5.21563V3.3989C10.0104 2.71682 10.2516 2.06154 10.6805 1.57893C11.1094 1.09633 11.6909 0.825 12.298 0.825H16.5375C17.1437 0.825 17.7261 1.09633 18.155 1.57893C18.5839 2.06154 18.825 2.71682 18.825 3.3989V16.2522C18.825 16.9343 18.5839 17.5895 18.155 18.0721C17.7261 18.5536 17.1437 18.825 16.5375 18.825H12.298C11.6909 18.825 11.1094 18.5537 10.6805 18.0711C10.2516 17.5885 10.0104 16.9342 10.0104 16.2511V14.4387" />
      </g>
    </svg>
  );
}
