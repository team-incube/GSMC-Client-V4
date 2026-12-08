import { graphqlRequest } from "@repo/lib";
import type { Homeroom, MyHomeroom } from "../model/types";

type HomeroomPayload = { answered: boolean; grade: number | null; classNumber: number | null };

const HOMEROOM_FIELDS = "answered grade classNumber";

const MY_HOMEROOM = `
  query {
    myHomeroom { ${HOMEROOM_FIELDS} }
  }
`;

const UPDATE_MY_HOMEROOM = `
  mutation($input: UpdateMyHomeroomInput!) {
    updateMyHomeroom(input: $input) { ${HOMEROOM_FIELDS} }
  }
`;

function toMyHomeroom({ answered, grade, classNumber }: HomeroomPayload): MyHomeroom {
  return {
    homeroom: grade != null && classNumber != null ? { grade, classNumber } : null,
    prompted: answered,
  };
}

export async function fetchMyHomeroom(): Promise<MyHomeroom> {
  const { myHomeroom } = await graphqlRequest<{ myHomeroom: HomeroomPayload }>(MY_HOMEROOM);
  return toMyHomeroom(myHomeroom);
}

// 담임 학급을 저장한다. null이면 '해당 없음'이고, 서버는 건너뛰기도 같은 값으로 저장한다.
export async function saveMyHomeroom(homeroom: Homeroom | null): Promise<MyHomeroom> {
  const { updateMyHomeroom } = await graphqlRequest<{ updateMyHomeroom: HomeroomPayload }>(UPDATE_MY_HOMEROOM, {
    input: homeroom ?? {},
  });
  return toMyHomeroom(updateMyHomeroom);
}
