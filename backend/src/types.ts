export type Card = {
  id: string;
  question: string;
  answer: string;
  topic: string;
  known: boolean;
};

export type ValidCard = {
    question: string; 
    answer: string;
    topic: string;
}
export type Result =  {ok: true; card: ValidCard;} | { ok: false; error: string}

export type ValidCardUpdate = ValidCard & { known: boolean };
export type UpdateResult = { ok: true; card: ValidCardUpdate } | { ok: false; error: string };

