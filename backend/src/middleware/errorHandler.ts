import type { ErrorRequestHandler, RequestHandler } from "express";

export const notFound: RequestHandler = (request, response) => {
  response.status(404).json({ error: "Not found" });
};

export const errorHandler: ErrorRequestHandler = (error, request, response, next) => {
  console.error(error);
  response.status(500).json({ error: "Internal server error" });
};
