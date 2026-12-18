import exp from "express"
import http from "http"
import path from "path"


import SocketSetup from "./websocket.js"
import { websocketRouter } from "./websocket.js"
import cors from "cors"
import { rateLimit } from "express-rate-limit"

import "dotenv/config"





const app = exp()
const server = http.createServer(app)
const PORT = process.env.PORT || 3000


SocketSetup(server)




const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 100 requests per window
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true, // send RateLimit headers
  legacyHeaders: false, // disable X-RateLimit headers
})


const allowedOrigins = [
    process.env.CLIENT_URL,
    "http://127.0.0.1:3000",
    "http://localhost:5173",
].filter(Boolean)

// 1. CORS
app.use(cors({
    origin: allowedOrigins,
    credentials: true
    
}));

// 2. CSRF Origin validation
app.use((req, res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
        const origin = req.get("Origin");

        if (!allowedOrigins.includes(origin)) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }
    }

    next();
});



app.use(websocketRouter)
app.use(limiter)






server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on port ${PORT}`);
});




