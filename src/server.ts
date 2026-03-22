import { buildApp } from "./app.js";
import dotenv from "dotenv";

dotenv.config();

const app = buildApp();
const PORT = Number(process.env.PORT);

app.listen({ port: PORT }, () => {
  console.log(`Server running on ${PORT}`);
});
