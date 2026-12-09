import {s} from "vite/dist/node/chunks/moduleRunnerTransport";

export type MetricKey = "cac" | "arpu" | "margin" | "churn_rate" | "aov" |
    "time_horizon" | "fixed_cost" | "expansion_revenue" | "discount_rate" | "take_rate" | "purchase_frequency";

export type FileMeta = {
    path: string,
    pass: string
};