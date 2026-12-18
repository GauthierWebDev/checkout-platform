import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";

const PORT = 3000;
const app = createApp(loadConfig(process.env));

app.listen(PORT, () => console.log(`checkout-api listening on port ${PORT}`));

// * Gestion du signal SIGTERM de Kubernetes (lors du remplacement d'un pod) :
// * - Termine les requêtes en cours
// * - Quitte
process.on("SIGTERM", () => app.close());
