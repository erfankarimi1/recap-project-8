import express from 'express';
import {notFound, errorHandler} from './middleware/errorHandler.js';
import {cards} from './routes/cards.js';
import {requireAuth} from './middleware/requireAuth.js';
import health from "./routes/health.js";
import { toNodeHandler,fromNodeHeaders } from 'better-auth/node';
import  {auth , db} from "./lib/auth.js";

const app = express();

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());


app.get("/api/me", async (request, response) => {
    const session = await auth.api.getSession({
        headers: fromNodeHeaders(request.headers)
    });
    if(!session){
        response.status(401).json({error: "Not logged in"});
        return;
    }

    const user = await db.collection("user").findOne({email: session.user.email});

    if(!user){
        response.status(404).json({error: "User Not Found"});
        return;
    }

    response.json({
        name: user.name,
        email: user.email,
        image: user.image,
        createdAt: user.createdAt,
    });
});

app.use("/api/health", health);
app.use("/api/cards", requireAuth, cards);
// it is a middleware that allows us to use the router that we created in the flashcards file
app.use(notFound);
app.use(errorHandler);

export {app};