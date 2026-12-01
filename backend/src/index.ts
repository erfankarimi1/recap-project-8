import './env.js';
import {app} from './app.js';
import {connectToDatabase} from './lib/db.js';

const PORT = Number(process.env.PORT ?? 3001);

await connectToDatabase();

app.listen(PORT, () =>{
    console.log(`Server is running on http://localhost:${PORT}`);
})