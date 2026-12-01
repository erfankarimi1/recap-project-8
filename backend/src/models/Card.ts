import { Schema, model } from "mongoose";

const cardSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 200 },
    answer: { type: String, required: true, trim: true, maxlength: 500 },
    topic: { type: String, default: "", trim: true, maxlength: 40 },
    known: { type: Boolean, default: false },
    userId: { type: String, required: true, index: true },
  },
  { timestamps: true },
);

export const CardModel = model("Card", cardSchema);
