import { Hono } from "hono";
import { cors } from "hono/cors";
import {
    type ScenarioType,
    scenarioDescriptions,
    scenarios,
} from "./vault-scenarios";

const app = new Hono();
app.use("*", cors());

let currentScenario: ScenarioType = "netDeposit";

app.get("/", (c) => {
    return c.json({
        service: "Mock Vault API",
        version: "0.1.0",
        currentScenario,
        availableScenarios: Object.keys(scenarios),
    });
});

app.get("/vault/state", (c) => {
    console.log(`[VAULT-API] Request: GET /vault/state - Returning scenario: ${currentScenario}`);
    return c.json(scenarios[currentScenario]);
});

app.get("/scenarios", (c) => {
    return c.json({
        current: currentScenario,
        description: scenarioDescriptions[currentScenario],
        available: Object.entries(scenarioDescriptions).map(([key, desc]) => ({
            key,
            description: desc,
        })),
    });
});

app.post("/scenario/:type", (c) => {
    const scenarioType = c.req.param("type") as ScenarioType;

    if (!scenarios[scenarioType]) {
        return c.json(
            {
                error: "Invalid scenario type",
                available: Object.keys(scenarios),
            },
            400,
        );
    }

    currentScenario = scenarioType;
    return c.json({
        message: `Switched to ${scenarioType} scenario`,
        description: scenarioDescriptions[scenarioType],
        state: scenarios[currentScenario],
    });
});

const port = Number(process.env.PORT) || 3001;

export default {
    port,
    fetch: app.fetch,
};
