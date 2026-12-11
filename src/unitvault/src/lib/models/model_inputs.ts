export type ModelInputs = {
    cac: number,
    margin: number,
    time_horizon: number,

    churn_rate: number | null,
    arpu: number | null,
    fixed_cost: number | null,
    expansion_revenue: number | null,
    discount_rate: number | null,
    aov: number | null,
    purchase_frequency: number | null,
    take_rate: number | null,
}

export type DTOModelInputs = {
    cac: string,
    margin: string,
    time_horizon: number,

    churn_rate: string | null,
    arpu: string | null,
    fixed_cost: string | null,
    expansion_revenue: string | null,
    discount_rate: string | null,
    aov: string | null,
    purchase_frequency: string | null,
    take_rate: string | null,
}