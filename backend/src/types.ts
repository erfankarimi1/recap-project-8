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

