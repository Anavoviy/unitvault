type ModelInputs = {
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