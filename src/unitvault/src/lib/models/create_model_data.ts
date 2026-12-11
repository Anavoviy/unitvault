import {UnitModel} from "./unitmodel.ts";
import {CalculateMetrics} from "./calculate_metrics.ts";
import {ModelInputs} from "./model_inputs.ts";

export type RequestCreateModel = {
    name: string,
    business_type: string,

    inputs: ModelInputs
}

export type ResponceCreateModel = {
    model: UnitModel,
    calc: CalculateMetrics
}