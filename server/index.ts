import { app } from "./app";

const PORT = Number(process.env.EXPRESS_PORT || process.env.PORT || 4000);

app.listen(PORT, () => {
  console.log(`✔ OrbitFlow Express API running on http://localhost:${PORT}`);
});
