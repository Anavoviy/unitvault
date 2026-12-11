export enum MetricStatus {
    Critical = 1,
    Warning = 2,
    Good = 3,
    Great = 4,
    Info = 0
}

export function statusToString(status: MetricStatus) : string {
    switch (status.toString()){
        case "Info":
            return "Информация"
            break;
        case "Critical":
            return "Критич."
            break;
        case "Warning":
            return "Внимание"
            break;
        case "Good":
            return "Хорошо"
            break;
        case "Great":
            return "Отлично"
            break;
    }
}

export type MetricWithMark = {
    value: number,
    status: MetricStatus
}

export type PointStatistic = {
    value: number,
    shift: number // month or move_percent
}

export type CalculateMetrics = {
    ltv: number,
    ltv_cac: MetricWithMark,
    payback_period: MetricWithMark,
    break_even_point: MetricWithMark,
    nrr: number | null,

    retention_curve: PointStatistic[],
    ltv_accumulation: PointStatistic[],
    sensitivity_analysis: PointStatistic[],
}

export type ResponseCalculatedMetrics = {
    id: string,
    calculated: CalculateMetrics
}