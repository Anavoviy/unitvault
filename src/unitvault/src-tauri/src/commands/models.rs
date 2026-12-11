use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use crate::models::{BusinessType, CalculateMetrics, InputMetrics, UnitModel};

#[derive(Serialize, Debug)]
pub struct FileMeta {
    pub path: String,
    pub pass: String
}

#[derive(Serialize, Debug)]
pub struct ResponseUnitModel {
    pub id: String,
    pub name: String,
    pub business_type: BusinessType,

    pub inputs: InputMetrics,
    pub calculated: CalculateMetrics,
}

impl UnitModel {
    pub fn to_dto(&self) -> ResponseUnitModel {
        ResponseUnitModel {
            id: self.id.clone(),
            name: self.name.clone(),
            business_type: self.business_type.clone(),
            inputs: self.inputs.clone(),
            calculated: self.calculated.clone(),
        }
    }
}


#[derive(Deserialize, Serialize, Debug)]
pub struct RequestCreateModel {
    pub name: String,
    pub business_type: BusinessType,

    pub inputs: RequestInputMetrics,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct RequestInputMetrics {
    // Базовые метрики
    pub cac: Decimal,
    pub margin: Decimal,
    pub time_horizon: Decimal, // По умолчанию = 24 мес.

    // Опциональные метрики
    pub arpu: Decimal, // SaaS & E-commerce
    pub churn_rate: Decimal, // SaaS & E-commerce
    pub aov: Decimal, // E-commerce & Marketplace
    pub purchase_frequency: Decimal, // E-commerce & Marketplace

    pub fixed_cost: Decimal, // Universal
    pub expansion_revenue: Decimal, // SaaS & Marketplace
    pub take_rate: Decimal, // Marketplace
}

#[derive(Deserialize, Serialize, Debug)]
pub struct ResponseCalculatedMetrics {
    pub id: String,
    pub calculated: CalculateMetrics
}