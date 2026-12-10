export type Homeroom = { grade: number; classNumber: number };

export type MyHomeroom = {
  // 담임 학급. 담임이 아니거나 입력하지 않았으면 null.
  homeroom: Homeroom | null;
  // 담임 학급 입력 화면을 이미 봤는지. false면 한 번 보여 준다.
  prompted: boolean;
};
