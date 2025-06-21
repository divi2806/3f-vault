import type { LoanBookState } from "@3f-vault/shared";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { type ConditionType, marketConditions } from "./market-conditions";

const app = new Hono();
app.use("*", cors());

let callCount = 0;
let currentCondition: ConditionType = "normal";

function getInterpolatedValue(
    initial: number,
    final: number,
    progress: number,
): number {
    return initial + (final - initial) * Math.min(progress, 1);
}

app.get("/", (c) => {
    return c.json({
        service: "Mock Loan Book API",
        version: "0.1.0",
        currentCondition,
        availableConditions: Object.keys(marketConditions),
        callCount,
    });
});

app.get("/book/state", (c) => {
    callCount++;
    const condition = marketConditions[currentCondition];
    const progress = callCount / condition.convergenceTime;

    const loanBookState: LoanBookState = {
        availableLiquidity: getInterpolatedValue(
            condition.initialLiquidity,
            condition.finalLiquidity,
            progress,
        ),
        currentYield: getInterpolatedValue(
            condition.initialYield,
            condition.finalYield,
            progress,
        ),
    };

    console.log(`[LOAN-API] Request: GET /book/state (call ${callCount}) - Liquidity: $${loanBookState.availableLiquidity.toFixed(0)}, Yield: ${(loanBookState.currentYield * 100).toFixed(1)}%`);
    return c.json(loanBookState);
});

app.get("/conditions", (c) => {
    return c.json({
        current: currentCondition,
        description: marketConditions[currentCondition].description,
        callCount,
        available: Object.entries(marketConditions).map(([key, condition]) => ({
            key,
            name: condition.name,
            description: condition.description,
        })),
    });
});

app.post("/condition/:type", (c) => {
    const conditionType = c.req.param("type") as ConditionType;

    if (!marketConditions[conditionType]) {
        return c.json(
            {
                error: "Invalid market condition",
                available: Object.keys(marketConditions),
            },
            400,
        );
    }

    currentCondition = conditionType;
    callCount = 0; // Reset when changing conditions

    return c.json({
        message: `Switched to ${conditionType} market condition`,
        condition: marketConditions[currentCondition],
        callCount,
    });
});

app.post("/reset", (c) => {
    callCount = 0;
    return c.json({
        message: "Call count reset",
        condition: currentCondition,
        callCount,
    });
});

const port = Number(process.env.PORT) || 3002;

export default {
    port,
    fetch: app.fetch,
};
