export type Me = {
    name: string;
    email: string;
    image: string;
    createdAt: string;
};
export type User = {
    name: string;
    image: string;
};

export type Card = {
    id: string;
    question: string;
    answer: string;
    topic: string;
    known: boolean;
};

export type NewCard = {
    question: string;
    answer: string;
    topic: string;
};
