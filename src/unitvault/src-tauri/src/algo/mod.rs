use rust_decimal::Decimal;
use rust_decimal::prelude::*;
use rust_decimal::MathematicalOps;
use rust_decimal_macros::dec;
use crate::error_handler::{Error, model_errors::ModelError};
use crate::error_handler::algo_errors::AlgoError;
use crate::models::{BusinessType, CalculateMetrics, MetricStatus, MetricWithMark, PointStatistic, UnitModel};

impl UnitModel {
    pub fn ltv(&self) -> Result<Decimal, Error> {
        let mut ltv: Decimal = dec!(0);

        if self.business_type == BusinessType::SaaS {
            let arpu = match self.inputs.arpu {
                Some(arpu) => arpu,
                None => return Err(Error::from(ModelError::ArpuNotFound))
            };
            let churn_rate = match self.inputs.churn_rate {
                Some(churn_rate) => churn_rate / dec!(100),
                None => return Err(Error::from(ModelError::ChurnRateNotFound))
            };
            ltv = (arpu * (self.inputs.margin / dec!(100)))
                / churn_rate;
        } else if self.business_type == BusinessType::Ecommerce {
            let aov = match self.inputs.aov {
                Some(aov) => aov,
                None => return Err(Error::from(ModelError::AovNotFound))
            };
            let purchase_frequency = match self.inputs.purchase_frequency {
                Some(purchase_frequency) => purchase_frequency,
                None => return Err(Error::from(ModelError::PurchaseFrequencyNotFound))
            };
            let customer_lifespan = match self.inputs.churn_rate {
                Some(churn_rate) => dec!(1) / churn_rate,
                None => return Err(Error::from(ModelError::ChurnRateNotFound))
            };

            ltv = aov * purchase_frequency * (self.inputs.margin / dec!(100)) * customer_lifespan;
        } else if self.business_type == BusinessType::Marketplace {
            let aov = match self.inputs.aov {
                Some(aov) => aov,
                None => return Err(Error::from(ModelError::AovNotFound))
            };
            let purchase_frequency = match self.inputs.purchase_frequency {
                Some(purchase_frequency) => purchase_frequency,
                None => return Err(Error::from(ModelError::PurchaseFrequencyNotFound))
            };
            let take_rate = match self.inputs.take_rate {
                Some(take_rate) => take_rate / dec!(100),
                None => return Err(Error::from(ModelError::TakeRateNotFound))
            };
            /*let customer_lifespan = match self.inputs.churn_rate {
                Some(churn_rate) => dec!(1) / churn_rate,
                None => return Err(Error::from(ModelError::ChurnRateNotFound))
            };*/
            ltv = aov *
                take_rate *
                purchase_frequency *
                self.inputs.margin;
                //customer_lifespan
        } else {
            //TODO: Сделать отработку для варианта Custom
        }

        Ok(ltv)
    }
    pub fn ltv_cac(&self) -> Result<Decimal, Error> {
        let ltv = match self.ltv() {
            Ok(ltv) => ltv,
            Err(e) => return Err(e)
        };

        let ltv_cac: Decimal = ltv / self.inputs.cac;

        Ok(ltv_cac)
    }

    pub fn payback_period(&self) -> Result<Decimal, Error> {
        let mut payback: Decimal = dec!(0);

        if self.business_type == BusinessType::SaaS{
            let arpu = match self.inputs.arpu {
                Some(arpu) => arpu,
                None => return Err(Error::from(ModelError::ArpuNotFound))
            };
            payback = self.inputs.cac / (arpu * (self.inputs.margin / dec!(100)));
        } else if self.business_type == BusinessType::Ecommerce || self.business_type == BusinessType::Marketplace {
            let aov = match self.inputs.aov {
                Some(aov) => aov,
                None => return Err(Error::from(ModelError::AovNotFound))
            };
            let purchase_frequency = match self.inputs.purchase_frequency {
                Some(purchase_frequency) => purchase_frequency,
                None => return Err(Error::from(ModelError::PurchaseFrequencyNotFound))
            };

            // Здесь учитывается, будто purchase_frequency берется за год
            //TODO: Проработать момент с purshace_frequency, чтобы он настраивался и выбирался период, за который он берется
            if(aov == dec!(0) || purchase_frequency == dec!(0)) {
                payback = dec!(100);
            } else {
                payback = self.inputs.cac / ((aov * purchase_frequency / dec!(12)) * self.inputs.margin);
            }
        } else {
            //TODO: Сделать отработку для варианта Custom
        }

        Ok(payback)
    }

    pub fn break_even_p(&self) -> Result<Decimal, Error> {
        let mut break_even: Decimal = dec!(0);

        if self.business_type == BusinessType::SaaS{
            let arpu = match self.inputs.arpu {
                Some(arpu) => arpu,
                None => return Err(Error::from(ModelError::ArpuNotFound))
            };
            let fixed_cost = match self.inputs.fixed_cost{
                Some(fixed_cost) => fixed_cost,
                None => return Err(Error::from(ModelError::FixedCostNotFound))
            };

            break_even = fixed_cost / (arpu * self.inputs.margin);
        } else if self.business_type == BusinessType::Ecommerce {
            //TODO: Сделать расчет относительно AOV
             let arpu = match self.inputs.arpu {
                Some(arpu) => arpu,
                None => return Err(Error::from(ModelError::ArpuNotFound))
            };
            let fixed_cost = match self.inputs.fixed_cost{
                Some(fixed_cost) => fixed_cost,
                None => return Err(Error::from(ModelError::FixedCostNotFound))
            };

            break_even = fixed_cost / (arpu * self.inputs.margin);
        } else if self.business_type == BusinessType::Marketplace {
            let aov = match self.inputs.aov {
                Some(aov) => aov,
                None => return Err(Error::from(ModelError::AovNotFound))
            };
            let fixed_cost = match self.inputs.fixed_cost{
                Some(fixed_cost) => fixed_cost,
                None => return Err(Error::from(ModelError::FixedCostNotFound))
            };
            let take_rate = match self.inputs.take_rate {
                Some(take_rate) => take_rate,
                None => return Err(Error::from(ModelError::TakeRateNotFound))
            };

            if(aov == dec!(0)) {
                break_even = dec!(999);
            } else {
                break_even = fixed_cost / ((aov * self.inputs.margin) - (aov * take_rate));
            }
        }

        Ok(break_even)
    }

    pub fn retention_curve(&self) -> Result<Vec<PointStatistic>, Error> {
        let capacity: usize = (self.inputs.time_horizon + 1) as usize;
        let mut retention_curve: Vec<PointStatistic> = Vec::with_capacity(capacity);

        let churn_rt = match self.inputs.churn_rate {
            Some(churn_rate) => churn_rate,
            None => return Err(Error::from(ModelError::ChurnRateNotFound))
        };

        let retention: Decimal = dec!(1) - (churn_rt / dec!(100));

        for m in (0..=self.inputs.time_horizon) {
            retention_curve.push(PointStatistic {
                shift: Decimal::new((m as i64), 0),
                value: retention.powu((m as u64))
            });
        }

        Ok(retention_curve)
    }
    fn retention(&self, month: u8) -> Result<Decimal, Error> {
        let churn_rt = match self.inputs.churn_rate {
            Some(churn_rate) => churn_rate,
            None => return Err(Error::from(ModelError::ChurnRateNotFound))
        };

        Ok((dec!(1) - (churn_rt / dec!(100))).powu((month as u64)))
    }
    pub fn ltv_accumulation(&self) -> Result<Vec<PointStatistic>, Error> {
        let capacity: usize = (self.inputs.time_horizon + 1) as usize;
        let mut ltv_accumulation: Vec<PointStatistic> = Vec::with_capacity(capacity);
        let mut ltv_sum: Decimal = dec!(0);

        let arpu = match self.inputs.arpu {
            Some(arpu) => arpu,
            None => return Err(Error::from(ModelError::ArpuNotFound))
        };

        for m in 0..=self.inputs.time_horizon {
            let ret = match self.retention(m) {
                Ok(retention) => retention,
                Err(e) => return Err(e)
            };
            ltv_sum += arpu * (self.inputs.margin / dec!(100)) * ret;
            ltv_accumulation.push(PointStatistic {
                shift: Decimal::new((m as i64), 0),
                value: ltv_sum
            });
        }

        Ok(ltv_accumulation)
    }

    pub fn sensitivity_analysis(&self) -> Result<Vec<PointStatistic>, Error> {
        /*if shift_percent < -100 || shift_percent > 100 {
            return Err(Error::from(AlgoError::BigShiftForSensivityAnalysis))
        }*/

        let churn_rt = match self.inputs.churn_rate {
            Some(churn_rate) => churn_rate,
            None => return Err(Error::from(ModelError::ChurnRateNotFound))
        };
        let arpu = match self.inputs.arpu {
            Some(arpu) => arpu,
            None => return Err(Error::from(ModelError::ArpuNotFound))
        };

        let up = arpu * self.inputs.margin;

        let capacity: usize = 11 as usize;
        let mut sensitivity_analysis: Vec<PointStatistic> = Vec::with_capacity(capacity);
        let mut shift: Decimal = dec!(-0.5);

        for s in 0..capacity {
            let new_churn_rt = churn_rt * (dec!(1) + (shift + (Decimal::from_usize(s).unwrap() * dec!(0.1))));
            sensitivity_analysis.push(PointStatistic {
                value: up / new_churn_rt,
                shift: (shift * dec!(100) + (Decimal::from_usize(s).unwrap() * dec!(10))),
            });
        }
        
        Ok(sensitivity_analysis)
    }

    pub fn calculate(&mut self) -> Result<&CalculateMetrics, Error> {
        let ltv = match self.ltv() {
            Ok(ltv) => ltv,
            Err(err) => return Err(err)
        };

        let ltv_cac = match self.ltv_cac() {
            Ok(ltv_cac) => {
                let mut ltv_cac_with_mark = MetricWithMark {
                    value: ltv_cac,
                    status: MetricStatus::Great
                };
                if ltv_cac < dec!(1) {
                    ltv_cac_with_mark.status = MetricStatus::Critical;
                } else if ltv_cac <= dec!(3) {
                    ltv_cac_with_mark.status = MetricStatus::Warning;
                } else if ltv_cac <= dec!(5) {
                    ltv_cac_with_mark.status = MetricStatus::Good;
                } else if ltv_cac <= dec!(10) {
                    ltv_cac_with_mark.status = MetricStatus::Great;
                }

                ltv_cac_with_mark
            },
            Err(err) => return Err(err)
        };

        let payback: MetricWithMark = match self.payback_period(){
            Ok(payback) => {
                let mut payback_period = MetricWithMark {
                    value: payback,
                    status: MetricStatus::Info
                };
                if payback < dec!(6) {
                    payback_period.status = MetricStatus::Great;
                } else if payback < dec!(12) {
                    payback_period.status = MetricStatus::Good;
                } else if payback < dec!(18) {
                    payback_period.status = MetricStatus::Warning;
                } else {
                    payback_period.status = MetricStatus::Critical;
                }

                payback_period
            },
            Err(err) => return Err(err)
        };

        let break_even: MetricWithMark = match self.break_even_p(){
            Ok(break_even) => {
                let mut break_ev = MetricWithMark {
                    value: break_even,
                    status: MetricStatus::Info
                };

                if break_even < dec!(100) {
                    break_ev.status = MetricStatus::Great;
                } else if break_even < dec!(1000) {
                    break_ev.status = MetricStatus::Good;
                } else if break_even < dec!(10000) {
                    break_ev.status = MetricStatus::Warning;
                } else {
                    break_ev.status = MetricStatus::Critical;
                }
                
                break_ev
            }
            ,
            Err(err) => return Err(err)
        };

        // Временное решения для отладки создания новых моделей
        //TODO: (UNV-14) Найти формулы для остальных типов моделей, кроме SaaS
        let retention_curve: Vec<PointStatistic> = match self.retention_curve(){
            Ok(retention_curve) => retention_curve,
            Err(err) => Vec::new()
        };

        let ltv_accumulation: Vec<PointStatistic> = match self.ltv_accumulation(){
            Ok(ltv_accumulation) => ltv_accumulation,
            Err(err) => Vec::new()
        };

        let sensitivity_analysis: Vec<PointStatistic> = match self.sensitivity_analysis(){
            Ok(sensitivity_analysis) => sensitivity_analysis,
            Err(err) => Vec::new()
        };

        let calc = CalculateMetrics {
            ltv,
            ltv_cac,
            payback_period: payback,
            break_even_point: break_even,
            nrr: None,

            retention_curve,
            ltv_accumulation,
            sensitivity_analysis
        };

        self.calculated = calc;

        Ok(&self.calculated)
    }
}