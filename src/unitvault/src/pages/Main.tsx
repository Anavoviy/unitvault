import {BusinessType, dflt, DTOUnitModel, UnitModel} from "../lib/models/unitmodel.ts";
import {createStore} from "solid-js/store";
import {createSignal, Match, onMount, Show, Switch} from "solid-js";
import {invoke} from "@tauri-apps/api/core";
import {A} from "@solidjs/router";
import {openUrl} from "@tauri-apps/plugin-opener";
import numberWithSpaces from "../lib/tools/number_with_space.ts";

import {Area, Axis, AxisCursor, AxisGrid, AxisLabel, AxisLine, AxisTooltip, Chart, Line, Point,} from 'solid-charts';
import {curveCardinal} from 'solid-charts/curves'
import Container from "../ui/container.tsx";
import {MetricStatus, ResponseCalculatedMetrics, statusToString} from "../lib/models/calculate_metrics.ts";
import {MetricKey} from "../lib/ui/types.ts";
import NumberSlider, {NumberSliderProps} from "../lib/ui/NumberSlider.tsx";
import SavePopup from "../lib/ui/SavePopup.tsx";


export default function Main() {
    const [model, setModel] = createStore<UnitModel>(dflt())

    const [isOptional, setIsOptional] = createSignal(false);
    const [showSavePopup, setShowSavePopup] = createSignal(false);

    let updateCalculate = (r: ResponseCalculatedMetrics) => {
        setModel("calculated", "ltv", Number(r.calculated.ltv));
        setModel("calculated", "ltv_cac", {
            value: Number(r.calculated.ltv_cac.value),
            status: r.calculated.ltv_cac.status ?? MetricStatus.Info
        });
        if(r.calculated.payback_period && r.calculated.payback_period.value)
            setModel("calculated", "payback_period", {
                value: Number(r.calculated.payback_period.value),
                status: r.calculated.payback_period.status ?? MetricStatus.Info
            });
        if(r.calculated.break_even_point && r.calculated.break_even_point.value)
            setModel("calculated", "break_even_point", {
                value: Number(r.calculated.break_even_point.value),
                status: r.calculated.break_even_point.status ?? MetricStatus.Info
            });
        if(r.calculated.retention_curve)
            setModel("calculated", "retention_curve", r.calculated.retention_curve.map(c => ({
                    shift: c.shift,
                    value: Number(c.value)
                })
            ));
        if(r.calculated.ltv_accumulation)
            setModel("calculated", "ltv_accumulation", r.calculated.ltv_accumulation.map(c => ({
                    shift: c.shift,
                    value: Number(c.value)
                })
            ));
        if(r.calculated.sensitivity_analysis)
            setModel("calculated", "sensitivity_analysis", r.calculated.sensitivity_analysis.map(c => ({
                    shift: c.shift,
                    value: Number(c.value)
                })
            ));

        reloadUIMetrics();
    }

    //Select CAC
    const [cacProgress, setCacProgress] = createSignal(Math.sqrt(model.inputs.cac / 10));
    let progressCac: HTMLDivElement | undefined;
    let inputRangeCac: HTMLInputElement | undefined;
    const [cacValid, setCacValid] = createSignal(true);
    let changeCac = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressCac) {
            progressCac.style.width = `${value}%`;
            setCacProgress(value);
        }

        setModel("inputs", "cac", Math.trunc(value * 10 * value));
        //TODO: create update parameters on backend
    }
    let inputCac = (event: InputEvent) => {
        let cac = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            cac = Number(rawValue);

        if (cac < 1 || cac > 100000) {
        } else {
            let value = Math.sqrt(cac / 10);

            if (progressCac && inputRangeCac) {
                progressCac.style.width = `${value}%`;
                setCacProgress(value);
                inputRangeCac.value = `${value}`;
            }

            setModel("inputs", "cac", cac);
            //TODO: create update parameters on backend
        }
    }
    let updateCac = (event: InputEvent, input: "range" | "text") => {
        let cac = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            cac = Number(rawValue);

        if(input == "range")
            cac = Math.trunc(cac * 10 * cac);

        console.log(cac);
        if(cac < 1 || cac > 100000){

        }
        else {
            invoke("update_model", {property: "cac", value: cac.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select ARPU
    const [arpuProgress, setArpuProgress] = createSignal(model.inputs.arpu ? Math.sqrt(model.inputs.arpu / 100) : 0);
    let progressArpu: HTMLDivElement | undefined;
    let inputRangeArpu: HTMLInputElement | undefined;
    let changeArpu = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressArpu) {
            progressArpu.style.width = `${value}%`;
            setArpuProgress(value);
        }

        setModel("inputs", "arpu", Math.trunc(value * 100 * value));
        //TODO: create update parameters on backend

    }
    let inputArpu = (event: InputEvent) => {
        let arpu = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            arpu = Number(rawValue);
        if(arpu < 0 || arpu > 1000000) {

        }
        else {
            let value = Math.sqrt(arpu / 100);

            if (progressArpu && inputRangeArpu) {
                progressArpu.style.width = `${value}%`;
                setArpuProgress(value);
                inputRangeArpu.value = `${value}`;
            }

            setModel("inputs", "arpu", arpu);
            //TODO: create update parameters on backend
        }
    }
    let updateArpu = (event: InputEvent, input: "range" | "text") => {
        let arpu = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            arpu = Number(rawValue);

        if(input == "range")
            arpu = Math.trunc(arpu * 100 * arpu);

        if(arpu < 1 || arpu > 1000000){

        }
        else {
            invoke("update_model", {property: "arpu", value: arpu.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Margin
    let progressMargin: HTMLDivElement | undefined;
    let inputRangeMargin: HTMLInputElement | undefined;
    let changeMargin = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressMargin) {
            progressMargin.style.width = `${value}%`;
        }

        setModel("inputs", "margin", value);
    }
    let inputMargin = (event: InputEvent) => {
        let margin = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            margin = Number(rawValue);

        if(margin < 0 || margin > 100) {

        }
        else {
            if (progressMargin && inputRangeMargin) {
                progressMargin.style.width = `${margin}%`;
                inputRangeMargin.value = margin.toString();
            }
            console.log(margin)
            setModel("inputs", "margin", margin);
        }
    }
    let updateMargin = (event: InputEvent) => {
        let margin = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            margin = Number(rawValue);

        if(margin <= 0 || margin > 100){

        }
        else {
            invoke("update_model", {property: "margin", value: margin.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Churn Rate
    let progressChurnrate: HTMLDivElement | undefined;
    let inputRangeChurnrate: HTMLInputElement | undefined;
    let changeChurnrate = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressChurnrate) {
            progressChurnrate.style.width = `${value}%`;
        }

        setModel("inputs", "churn_rate", value);

    }
    let inputChurnrate = (event: InputEvent) => {
        let churnRate = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            churnRate = Number(rawValue);

        if(churnRate < 0 || churnRate > 100) {

        }
        else {
            if (progressChurnrate && inputRangeChurnrate) {
                progressChurnrate.style.width = `${churnRate}%`;
                inputRangeChurnrate.value = `${churnRate}`;
            }

            setModel("inputs", "churn_rate", churnRate);
        }
    }
    let updateChurnRate = (event: InputEvent) => {
        let churnRate = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            churnRate = Number(rawValue);

        if(churnRate <= 0 || churnRate > 100){

        }
        else {
            invoke("update_model", {property: "churn_rate", value: churnRate.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Time Horizons
    const [timeHorizonsProgress, setTimeHorizonsProgress] = createSignal(model.inputs.time_horizon * 1.667);
    let progressTimeHorizons: HTMLDivElement | undefined;
    let inputRangeTimeHorizons: HTMLInputElement | undefined;
    let changeTimeHorizons = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressTimeHorizons) {
            progressTimeHorizons.style.width = `${(value * 1.667)}%`;
            setTimeHorizonsProgress((value * 1.667));
        }

        setModel("inputs", "time_horizon", value);

    }
    let inputTimeHorizons = (event: InputEvent) => {
        let time_horizon = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            time_horizon = Number(rawValue);

        if(time_horizon < 0 || time_horizon > 60) {

        }
        else {
            let value = time_horizon;

            if (progressTimeHorizons && inputRangeTimeHorizons) {
                progressTimeHorizons.style.width = `${(value * 1.667)}%`;
                setTimeHorizonsProgress((value * 1.667));
                inputRangeTimeHorizons.value = `${value}`;
            }

            setModel("inputs", "time_horizon", time_horizon);
        }
    }
    let updateTimeHorizons = (event: InputEvent) => {
        let timeHorizons = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            timeHorizons = Number(rawValue);

        if(timeHorizons <= 0 || timeHorizons > 60){

        }
        else {
            invoke("update_model", {property: "time_horizon", value: timeHorizons.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Fixed Cost
    const [fixedCostProgress, setFixedCostProgress] = createSignal(Math.sqrt((model.inputs.fixed_cost ?? 0) / 100));
    let progressFixedCost: HTMLDivElement | undefined;
    let inputRangeFixedCost: HTMLInputElement | undefined;
    let changeFixedCost = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressFixedCost) {
            progressFixedCost.style.width = `${value}%`;
            setFixedCostProgress(value);
        }

        setModel("inputs", "fixed_cost", Math.trunc(value * 100 * value));

    }
    let inputFixedCost = (event: InputEvent) => {
        let fixed_cost = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            fixed_cost = Number(rawValue);

        if(fixed_cost < 0 || fixed_cost > 1000000) {

        }
        else {
            let value = Math.sqrt(fixed_cost / 100);

            if (progressFixedCost && inputRangeFixedCost) {
                progressFixedCost.style.width = `${value}%`;
                setFixedCostProgress(value);
                inputRangeFixedCost.value = `${value}`;
            }

            setModel("inputs", "fixed_costs", fixed_cost);
        }
    }
    let updateFixedCost = (event: InputEvent, input: "range" | "text") => {
        let fixedCost = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            fixedCost = Number(rawValue);

        if(input == "range")
            fixedCost = Math.trunc(fixedCost * 100 * fixedCost);

        if(fixedCost < 0 || fixedCost > 1000000){

        }
        else {
            invoke("update_model", {property: "fixed_cost", value: fixedCost.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Expansion Revenue
    let progressExpRevenue: HTMLDivElement | undefined;
    let inputRangeExpRevenue: HTMLInputElement | undefined;
    let changeExpRevenue = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressExpRevenue) {
            progressExpRevenue.style.width = `${value}%`;
        }

        setModel("inputs", "expansion_revenue", value);

    }
    let inputExpRevenue = (event: InputEvent) => {
        let exp_revenue = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            exp_revenue = Number(rawValue);

        if(exp_revenue < 0 || exp_revenue > 100) {

        }
        else {
            if (progressExpRevenue && inputRangeExpRevenue) {
                progressExpRevenue.style.width = `${exp_revenue}%`;
                inputRangeExpRevenue.value = `${exp_revenue}`;
            }

            setModel("inputs", "expansion_revenue", exp_revenue);
        }
    }
    let updateExpRevenue = (event: InputEvent) => {
        let expRevenue = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            expRevenue = Number(rawValue);

        if(expRevenue <= 0 || expRevenue > 100){

        }
        else {
            invoke("update_model", {property: "expension_revenue", value: expRevenue.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Discount Rate
    let progressDiscountRate: HTMLDivElement | undefined;
    let inputRangeDiscountRate: HTMLInputElement | undefined;
    let changeDiscountRate = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressDiscountRate) {
            progressDiscountRate.style.width = `${value}%`;
        }

        setModel("inputs", "discount_rate", value);

    }
    let inputDiscountRate = (event: InputEvent) => {
        let discount_rate = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            discount_rate = Number(rawValue);

        if(discount_rate < 0 || discount_rate > 100) {

        }
        else {
            if (progressDiscountRate && inputRangeDiscountRate) {
                progressDiscountRate.style.width = `${discount_rate}%`;
                inputRangeDiscountRate.value = `${discount_rate}`;
            }

            setModel("inputs", "discount_rate", discount_rate);
        }
    }
    let updateDiscountRate = (event: InputEvent) => {
        let discountRate = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            discountRate = Number(rawValue);

        if(discountRate <= 0 || discountRate > 100){

        }
        else {
            invoke("update_model", {property: "discount_rate", value: discountRate.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select AOV
    const [aovProgress, setAovProgress] = createSignal(model.inputs.aov ? Math.sqrt(model.inputs.aov / 100) : 0);
    let progressAov: HTMLDivElement | undefined;
    let inputRangeAov: HTMLInputElement | undefined;
    let changeAov = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressAov) {
            progressAov.style.width = `${value}%`;
            setAovProgress(value);
        }

        setModel("inputs", "aov", Math.trunc(value * 100 * value));

    }
    let inputAov = (event: InputEvent) => {
        let aov = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            aov = Number(rawValue);

        if(aov < 0 || aov > 1000000) {

        }
        else {
            let value = Math.sqrt(aov / 100);

            if (progressAov && inputRangeAov) {
                progressAov.style.width = `${value}%`;
                setAovProgress(value);
                inputRangeAov.value = `${value}`;
            }

            setModel("inputs", "aov", aov);
        }
    }
    let updateAov = (event: InputEvent, input: "range" | "text") => {
        let aov = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            aov = Number(rawValue);

        if(input == "range")
            aov = Math.trunc(aov * 100 * aov);

        if(aov < 1 || aov > 1000000){

        }
        else {
            invoke("update_model", {property: "aov", value: aov.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Take Rate
    let progressTakerate: HTMLDivElement | undefined;
    let inputRangeTakerate: HTMLInputElement | undefined;
    let changeTakerate = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressTakerate) {
            progressTakerate.style.width = `${value}%`;
        }

        setModel("inputs", "take_rate", value);

    }
    let inputTakerate = (event: InputEvent) => {
        let takeRate = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            takeRate = Number(rawValue);

        if(takeRate < 0 || takeRate > 100) {

        }
        else {
            if (progressTakerate && inputRangeTakerate) {
                progressTakerate.style.width = `${takeRate}%`;
                inputRangeTakerate.value = `${takeRate}`;
            }

            setModel("inputs", "take_rate", takeRate);
        }
    }
    let updateTakerate = (event: InputEvent) => {
        let takeRate = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            takeRate = Number(rawValue);

        if(takeRate <= 0 || takeRate > 100){

        }
        else {
            invoke("update_model", {property: "take_rate", value: takeRate.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    // Select Purchase Frequency
    const [purchaseFrequencyProgress, setPurchaseFrequencyProgress] = createSignal(model.inputs.purchase_frequency);
    let progressPurchaseFrequency: HTMLDivElement | undefined;
    let inputRangePurchaseFrequency: HTMLInputElement | undefined;
    let inputPurchaseFrequency = (event: InputEvent) => {
        let purchase_frequency = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            purchase_frequency = Number(rawValue);

        if(purchase_frequency < 0 || purchase_frequency > 100) {

        }
        else {
            let value = purchase_frequency;

            if (progressPurchaseFrequency && inputRangePurchaseFrequency) {
                progressPurchaseFrequency.style.width = `${value}%`;
                setPurchaseFrequencyProgress((value));
                inputRangePurchaseFrequency.value = `${value}`;
            }

            setModel("inputs", "purchase_frequency", purchase_frequency);
        }
    }
    let changePurchaseFrequency = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressPurchaseFrequency) {
            progressPurchaseFrequency.style.width = `${value}%`;
            setPurchaseFrequencyProgress(value);
        }

        setModel("inputs", "purchase_frequency", value);

    }
    let updatePurchaseFrequency = (event: InputEvent) => {
        let purchaseFrequency = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            purchaseFrequency = Number(rawValue);

        if(purchaseFrequency <= 0 || purchaseFrequency > 100){

        }
        else {
            invoke("update_model", {property: "purchase_frequency", value: purchaseFrequency.toFixed(0)})
                .then((r: ResponseCalculatedMetrics | unknown) => {
                    if(r)
                        updateCalculate(r);

                }).catch(err => {
                    console.error(err);
                }
            );
        }
    }

    onMount(async () => {
        await invoke("get_current_model").catch(e => {
            console.log(e)
        }).then((mdl: DTOUnitModel | unknown) => {
            if(mdl) {
                setModel("id", mdl.id);
                setModel("name", mdl.name);

                switch (mdl.business_type) {
                    case "SaaS":
                        setModel("business_type", BusinessType.SaaS);
                        break;
                    case "Ecommerce":
                        setModel("business_type", BusinessType.Ecommerce);
                        break;
                    case "Marketplace":
                        setModel("business_type", BusinessType.Marketplace);
                        break;
                }

                setModel("inputs", "cac", Number(mdl.inputs.cac));
                setModel("inputs", "margin", Number(mdl.inputs.margin));
                setModel("inputs", "time_horizon", Number(mdl.inputs.time_horizon));
                if (mdl.inputs.arpu)
                    setModel("inputs", "arpu", Number(mdl.inputs.arpu));
                if (mdl.inputs.aov)
                    setModel("inputs", "aov", Number(mdl.inputs.aov));
                if (mdl.inputs.churn_rate)
                    setModel("inputs", "churn_rate", Number(mdl.inputs.churn_rate));
                if (mdl.inputs.expansion_revenue)
                    setModel("inputs", "expansion_revenue", Number(mdl.inputs.expansion_revenue));
                if (mdl.inputs.fixed_cost)
                    setModel("inputs", "fixed_cost", Number(mdl.inputs.fixed_cost));
                if (mdl.inputs.margin)
                    setModel("inputs", "margin", Number(mdl.inputs.margin));
                if (mdl.inputs.purchase_frequency)
                    setModel("inputs", "purchase_frequency", Number(mdl.inputs.purchase_frequency));
                if (mdl.inputs.take_rate)
                    setModel("inputs", "take_rate", Number(mdl.inputs.take_rate));

                setModel("calculated", "ltv", Number(mdl.calculated.ltv));
                setModel("calculated", "ltv_cac", {
                    value: Number(mdl.calculated.ltv_cac.value),
                    status: mdl.calculated.ltv_cac.status ?? MetricStatus.Info
                });
                if(mdl.calculated.payback_period && mdl.calculated.payback_period.value)
                    setModel("calculated", "payback_period", {
                        value: Number(mdl.calculated.payback_period.value),
                        status: mdl.calculated.payback_period.status ?? MetricStatus.Info
                    });
                if(mdl.calculated.break_even_point && mdl.calculated.break_even_point.value)
                    setModel("calculated", "break_even_point", {
                        value: Number(mdl.calculated.break_even_point.value),
                        status: mdl.calculated.break_even_point.status ?? MetricStatus.Info
                    });
                if(mdl.calculated.retention_curve)
                    setModel("calculated", "retention_curve", mdl.calculated.retention_curve.map(c => ({
                            shift: c.shift,
                            value: Number(c.value)
                        })
                    ));
                if(mdl.calculated.ltv_accumulation)
                    setModel("calculated", "ltv_accumulation", mdl.calculated.ltv_accumulation.map(c => ({
                            shift: c.shift,
                            value: Number(c.value)
                        })
                    ));
                if(mdl.calculated.sensitivity_analysis)
                    setModel("calculated", "sensitivity_analysis", mdl.calculated.sensitivity_analysis.map(c => ({
                            shift: c.shift,
                            value: Number(c.value)
                        })
                    ));

                console.log(model);

                reloadUIMetrics();
            }
        });

        if(model)
            reloadUIMetrics();
    });

    let statusToTextColor = (status: MetricStatus) => {
        console.log(status);
        switch (status.toString()) {
            case "Critical":
                return "text-error "
                break;
            case "Warning":
                return "text-warning "
                break;
            case "Good":
                return "text-success "
                break;
            case "Great":
                return "text-success "
                break;
            default:
                return "text-info "
                break;
        }
    }
    let statusToBgColor = (status: MetricStatus) => {
        console.log(status);
        switch (status.toString()) {
            case "Critical":
                return "bg-error "
                break;
            case "Warning":
                return "bg-warning "
                break;
            case "Good":
                return "bg-success "
                break;
            case "Great":
                return "bg-success "
                break;
            default:
                return "bg-info "
                break;
        }
    }

    let widthFromValue = (metric: MetricKey, value: number)=> {
        if(metric == "cac")
            return Math.sqrt(value / 10);
        else if (metric == "time_horizon")
            return value * 1.666;
        else if (metric == "arpu" || metric == "aov" || metric == "fixed_cost" )
            return Math.sqrt(value / 100);
        else
            return value;
    }
    let getInputAndProgressForMetric = (metric: MetricKey) => {
        switch (metric) {
            case "cac": return [inputRangeCac, progressCac]; break;
            case "arpu": return [inputRangeArpu, progressArpu]; break;
            case "margin": return [inputRangeMargin, progressMargin]; break;
            case "churn_rate": return [inputRangeChurnrate, progressChurnrate]; break;
            case "time_horizon": return [inputRangeTimeHorizons, progressTimeHorizons]; break;
            case "fixed_cost": return [inputRangeFixedCost, progressFixedCost]; break;
            case "expansion_revenue": return [inputRangeExpRevenue, progressExpRevenue]; break;
            case "discount_rate": return [inputRangeDiscountRate, progressDiscountRate]; break;
            case "aov": return [inputRangeAov, progressAov, setAovProgress]; break;
            case "take_rate": return [inputRangeTakerate, progressTakerate]; break;
            case "purchase_frequency": return [inputRangePurchaseFrequency, progressPurchaseFrequency]; break;
        }

        return undefined;
    }

    let reloadMetricUI = (metric: MetricKey, value: number) => {
        let width = widthFromValue(metric, value);
        let uiEls = getInputAndProgressForMetric(metric);

        if(uiEls) {
            if (metric == "time_horizon")
                uiEls[0].value = `${value}`;
            else
                uiEls[0].value = `${width}`;

            uiEls[1].style.width = `${width}%`;
        }

    }

    let reloadUIMetrics = () => {
        reloadMetricUI("cac", model.inputs.cac);
        reloadMetricUI("margin", model.inputs.margin);
        reloadMetricUI("arpu", model.inputs.arpu);
        reloadMetricUI("churn_rate", model.inputs.churn_rate);
        reloadMetricUI("time_horizon", model.inputs.time_horizon);
        reloadMetricUI("fixed_cost", model.inputs.fixed_cost);
        reloadMetricUI("expansion_revenue", model.inputs.expansion_revenue);
        reloadMetricUI("discount_rate", model.inputs.discount_rate);
        reloadMetricUI("aov", model.inputs.aov);
        reloadMetricUI("take_rate", model.inputs.take_rate);
        reloadMetricUI("purchase_frequency", model.inputs.purchase_frequency);
    }

    return (
        <div class="min-w-screen min-h-screen w-screen h-screen bg-primary text-txtprimary">
            <Container class="flex flex-1 flex-col gap-10 h-full">
                <header class="h-max relative">
                    <div class=" flex justify-between">
                        <A href="/" class="group flex items-center gap-1.5">
                            <div class="w-6 h-6 relative">
                                <img src="/left_arrow.png"
                                     class="absolute w-6 h-6 duration-250 opacity-100 group-hover:opacity-0"/>
                                <img src="/accent_left_arrow.png"
                                     class="absolute w-6 h-6 duration-250 opacity-0 group-hover:opacity-100"/>
                            </div>
                            <p class="duration-250 group-hover:text-accent">Выйти</p>
                        </A>

                        <button
                            class="group flex items-center gap-1.5 hover:text-accent-hover duration-250"
                            onClick={() => {setShowSavePopup(e => !e)}}>
                            <div class="w-6 h-6 relative">
                                <img src="/floppy_disk.png"
                                     class="absolute w-6 h-6 duration-250 opacity-100 group-hover:opacity-0"/>
                                <img src="/accent_floppy_disk.png"
                                     class="absolute w-6 h-6 duration-250 opacity-0 group-hover:opacity-100"/>
                            </div>
                        </button>
                    </div>
                    <div class="-mt-10">
                        <h1 class="text-h1 font-semibold text-center">{model.name}</h1>
                    </div>
                </header>
                <main class="min-h-0 flex-1">
                    <div class="h-full grid grid-cols-4 grid-rows-[auto_1fr] gap-4">
                        <h2 class="text-xl text-center font-semibold">Параметры</h2>
                        <h2 class="col-start-2 col-span-2 text-xl text-center font-semibold">Графики</h2>
                        <h2 class="col-start-4 text-xl text-center font-semibold">Ключевые метрики</h2>
                        <section class="row-start-2 flex flex-col h-full relative bg-secondary p-4 rounded-[10px]">
                            <Switch>
                                <Match when={!isOptional()}>
                                    {/*CAC */}
                                    <div class="relative">
                                        <div class="flex justify-between">
                                            <label class="my-auto font-semibold text-base">CAC</label>
                                            <div
                                                class="w-1/3 h-7 text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="cac-input"
                                                    maxLength="6"
                                                    class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.cac}
                                                    onInput={(e) => inputCac(e)}
                                                    onChange={e => updateCac(e, "text")}
                                                />
                                                <label
                                                    for="cac-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {model.inputs.cac + " ₽"}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-2 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressCac}
                                                style={`width: ${cacProgress()}%`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                            <input
                                                type="range"
                                                ref={inputRangeCac}
                                                step={0.01}
                                                min="0"
                                                max="100"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeCac}
                                                onChange={e => updateCac(e, "range")}
                                            />
                                        </div>
                                        <span class="flex justify-between">
                                            <p class="w-full text-start text-txttertiary">0</p>
                                            <p class="w-full text-end text-txttertiary">100 000</p>
                                        </span>
                                    </div>
                                    {/*Margin */}
                                    <div class="relative mt-5">
                                        <div class="flex justify-between">
                                            <label
                                                class="my-auto font-semibold text-base">Маржинальность</label>
                                            <div
                                                class="w-1/3 h-7 text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="margin-input"
                                                    maxLength="3"
                                                    class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.margin}
                                                    onInput={(e) => inputMargin(e)}
                                                    onChange={updateMargin}
                                                />
                                                <label
                                                    for="margin-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {model.inputs.margin + " %"}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-2 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressMargin}
                                                style={`width: ${model.inputs.margin}%`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                            <input
                                                type="range"
                                                ref={inputRangeMargin}
                                                min="0"
                                                max="100"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeMargin}
                                                onChange={updateMargin}
                                            />
                                        </div>
                                        <span class="flex justify-between">
                                        <p class="w-full text-start text-txttertiary">0</p>
                                        <p class="w-full text-end text-txttertiary">100%</p>
                                        </span>
                                    </div>
                                    {/*Churn Rate */}
                                    <div class="relative mt-5">
                                        <div class="flex justify-between">
                                            <label class="my-auto text-[16px] font-semibold">Отток
                                                клиентов</label>
                                            <div
                                                class="w-1/3 h-7 bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="churnrate-input"
                                                    maxLength="3"
                                                    class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.churn_rate ?? 0}
                                                    onInput={(e) => inputChurnrate(e)}
                                                    onChange={updateChurnRate}
                                                />
                                                <label
                                                    for="churnrate-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {(model.inputs.churn_rate ?? "0") + " %"}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-2 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressChurnrate}
                                                style={`width: ${model.inputs.churn_rate ?? 0}%`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                            <input
                                                type="range"
                                                ref={inputRangeChurnrate}
                                                min="0"
                                                max="100"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeChurnrate}
                                                onChange={updateChurnRate}
                                            />
                                        </div>
                                        <span class="flex justify-between">
                                                <p class="w-full text-start text-txttertiary">0</p>
                                                <p class="w-full text-end text-txttertiary">100%</p>
                                            </span>
                                    </div>
                                    <Switch>
                                        <Match
                                            when={model.business_type == 0 || model.business_type == 1}>
                                            {/*ARPU */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-base">ARPU</label>
                                                    <div
                                                        class="w-1/3 h-7 bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="arpu-input"
                                                            maxLength="7"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.arpu ?? 0}
                                                            onInput={(e) => inputArpu(e)}
                                                            onChange={e => updateArpu(e, "text")}
                                                        />
                                                        <label
                                                            for="arpu-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {numberWithSpaces(model.inputs.arpu ?? 0) + " Р"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressArpu}
                                                        style={`width: calc(${arpuProgress()}%)`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        step={0.01}
                                                        type="range"
                                                        ref={inputRangeArpu}
                                                        min="0"
                                                        max="100"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeArpu}
                                                        onChange={e => updateArpu(e, "range")}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">1 000 000</p>
                                                </span>
                                            </div>
                                        </Match>
                                        <Match when={model.business_type == 2}>
                                            {/*AOV */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-lg">AOV</label>
                                                    <div
                                                        class="w-1/2 h-7 my-auto bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="aov-input"
                                                            maxLength="7"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.aov ?? 0}
                                                            onInput={(e) => inputAov(e)}
                                                            onChange={e => updateAov(e, "text")}
                                                        />
                                                        <label
                                                            for="aov-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {numberWithSpaces(model.inputs.aov ?? 0) + " Р"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressAov}
                                                        style={`width: calc(${aovProgress()}%)`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        step={0.01}
                                                        type="range"
                                                        ref={inputRangeAov}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeAov}
                                                        onChange={e => updateAov(e, "range")}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                <p class="w-full text-start text-txttertiary">0</p>
                                                <p class="w-full text-end text-txttertiary">1 000 000</p>
                                            </span>
                                            </div>
                                            {/*Take Rate */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-base">Комиссия</label>
                                                    <div
                                                        class="w-1/3 h-7 my-auto bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="takerate-input"
                                                            maxLength="3"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.take_rate ?? 0}
                                                            onInput={(e) => inputTakerate(e)}
                                                            onChange={updateTakerate}
                                                        />
                                                        <label
                                                            for="takerate-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.take_rate ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressTakerate}
                                                        style={`width: ${model.inputs.take_rate ?? 0}%`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeTakerate}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeTakerate}
                                                        onChange={updateTakerate}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                <p class="w-full text-start text-txttertiary">0</p>
                                                <p class="w-full text-end text-txttertiary">100%</p>
                                            </span>
                                            </div>
                                            {/*Purchase Frequency*/}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto text-base font-semibold">Частота покупок</label>
                                                    <div
                                                        class="w-[45%] h-7 bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="purchase-frequency-input"
                                                            maxLength="3"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.purchase_frequency ?? 0}
                                                            onInput={(e) => inputPurchaseFrequency(e)}
                                                            onChange={updatePurchaseFrequency}
                                                        />
                                                        <label
                                                            for="purchase-frequency-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.purchase_frequency ?? "0") + " раз/мес."}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressPurchaseFrequency}
                                                        style={`width: calc(${purchaseFrequencyProgress()}%)`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        step={1}
                                                        type="range"
                                                        ref={inputRangePurchaseFrequency}
                                                        min="0"
                                                        max="100"
                                                        value="1"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changePurchaseFrequency}
                                                        onChange={updatePurchaseFrequency}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">100</p>
                                                </span>
                                            </div>
                                        </Match>
                                    </Switch>
                                </Match>
                                <Match when={isOptional()}>
                                    {/*Time Horizons*/}
                                    <div class="relative">
                                        <div class="flex justify-between">
                                            <label class="my-auto font-semibold text-base">Горизонт планирования</label>
                                            <div
                                                class="w-1/3 my-auto h-7 text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="time-horizons-input"
                                                    maxLength="2"
                                                    class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.time_horizon}
                                                    onInput={(e) => inputTimeHorizons(e)}
                                                    onChange={updateTimeHorizons}
                                                />
                                                <label
                                                    for="time-horizons-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {model.inputs.time_horizon + " мес."}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-3 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressTimeHorizons}
                                                style={`width: calc(${timeHorizonsProgress()}%)`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                            <input
                                                step={1}
                                                type="range"
                                                ref={inputRangeTimeHorizons}
                                                min="0"
                                                max="60"
                                                value={model.inputs.time_horizon}
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeTimeHorizons}
                                                onChange={updateTimeHorizons}
                                            />
                                        </div>
                                        <span class="flex justify-between">
                                            <p class="w-full text-start text-txttertiary">0</p>
                                            <p class="w-full text-end text-txttertiary">60</p>
                                        </span>
                                    </div>
                                    {/*Fixed Costs*/}
                                    <div class="relative mt-5">
                                        <div class="flex justify-between">
                                            <label class="my-auto font-semibold text-base">Постоянные расходы</label>
                                            <div
                                                class="w-1/2 h-7 my-auto bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="fixed-costs-input"
                                                    maxLength="7"
                                                    class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.fixed_cost ?? 0}
                                                    onInput={(e) => inputFixedCost(e)}
                                                    onChange={e => updateFixedCost(e, "text")}
                                                />
                                                <label
                                                    for="fixed-costs-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {numberWithSpaces(model.inputs.fixed_cost ?? 0) + " Р"}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-3 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressFixedCost}
                                                style={`width: calc(${fixedCostProgress()}%)`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                            <input
                                                step={0.01}
                                                type="range"
                                                ref={inputRangeFixedCost}
                                                min="0"
                                                max="100"
                                                value="1"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeFixedCost}
                                                onChange={e => updateFixedCost(e, "range")}
                                            />
                                        </div>
                                        <span class="flex justify-between">
                                            <p class="w-full text-start text-txttertiary">0</p>
                                            <p class="w-full text-end text-txttertiary">1 000 000</p>
                                        </span>
                                    </div>
                                    <Switch>
                                        <Match when={model.business_type == 0}>
                                            {/*Expansion Revenue */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-base">Доп. выручка</label>
                                                    <div
                                                        class="w-1/3 h-7 my-auto bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="exp-revenue-input"
                                                            maxLength="3"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.expansion_revenue ?? 0}
                                                            onInput={(e) => inputExpRevenue(e)}
                                                            onChange={updateExpRevenue}
                                                        />
                                                        <label
                                                            for="exp-revenue-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.expansion_revenue ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressExpRevenue}
                                                        style={`width: ${model.inputs.expansion_revenue ?? 0}%`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeExpRevenue}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeExpRevenue}
                                                        onChange={updateExpRevenue}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">100%</p>
                                                </span>
                                            </div>
                                            {/*Discount Revenue */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-base">Скидка</label>
                                                    <div
                                                        class="w-1/3 my-auto h-7 bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="discount-rate-input"
                                                            maxLength="3"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.discount_rate ?? 0}
                                                            onInput={(e) => inputDiscountRate(e)}
                                                        />
                                                        <label
                                                            for="discount-rate-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.discount_rate ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressDiscountRate}
                                                        style={`width: ${model.inputs.discount_rate ?? 0}%`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeDiscountRate}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeDiscountRate}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">100%</p>
                                                </span>
                                            </div>
                                        </Match>
                                        <Match when={model.business_type == 1}>
                                            {/*AOV */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-bold text-lg">AOV</label>
                                                    <div
                                                        class="w-1/2 my-auto h-7 bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="aov-input"
                                                            maxLength="7"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.aov ?? 0}
                                                            onInput={(e) => inputAov(e)}
                                                            onChange={e => updateAov(e, "text")}
                                                        />
                                                        <label
                                                            for="aov-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {numberWithSpaces(model.inputs.aov ?? 0) + " Р"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressAov}
                                                        style={`width: calc(${aovProgress()}%)`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        step={0.01}
                                                        type="range"
                                                        ref={inputRangeAov}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeAov}
                                                        onChange={e => updateAov(e, "range")}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">1 000 000</p>
                                                </span>
                                            </div>
                                            {/*Purchase Frequency*/}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-base">Частота покупок в месяц от одного клиента</label>
                                                    <div
                                                        class="w-3/8 my-auto h-7 bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="purchase-frequency-input"
                                                            maxLength="3"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.purchase_frequency ?? 0}
                                                            onInput={(e) => inputPurchaseFrequency(e)}
                                                            onChange={updatePurchaseFrequency}
                                                        />
                                                        <label
                                                            for="purchase-frequency-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.purchase_frequency ?? "0") + " раз/мес."}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressPurchaseFrequency}
                                                        style={`width: calc(${purchaseFrequencyProgress()}%)`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        step={1}
                                                        type="range"
                                                        ref={inputRangePurchaseFrequency}
                                                        min="0"
                                                        max="100"
                                                        value="1"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changePurchaseFrequency}
                                                        onChange={updatePurchaseFrequency}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">100</p>
                                                </span>
                                            </div>
                                        </Match>
                                        <Match when={model.business_type == 2}>
                                            {/*Expansion Revenue */}
                                            <div class="relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto font-semibold text-base">Доп. выручка</label>
                                                    <div
                                                        class="w-1/3 h-7 my-auto bg-primary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="exp-revenue-input"
                                                            maxLength="3"
                                                            class="absolute inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.expansion_revenue ?? 0}
                                                            onInput={(e) => inputExpRevenue(e)}
                                                            onChange={updateExpRevenue}
                                                        />
                                                        <label
                                                            for="exp-revenue-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-primary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.expansion_revenue ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-3 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressExpRevenue}
                                                        style={`width: ${model.inputs.expansion_revenue ?? 0}%`}
                                                    />
                                                    <div
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-tertiary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeExpRevenue}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeExpRevenue}
                                                        onChange={updateExpRevenue}
                                                    />
                                                </div>
                                                <span class="flex justify-between">
                                                    <p class="w-full text-start text-txttertiary">0</p>
                                                    <p class="w-full text-end text-txttertiary">100%</p>
                                                </span>
                                            </div>
                                        </Match>
                                    </Switch>
                                </Match>
                            </Switch>
                            <div class="mt-auto">
                                <Show when={!isOptional()}>
                                    <button class="mt-auto mr-auto flex gap-1 hover:text-accent-hover"
                                            onClick={c => {
                                                    setIsOptional(true);
                                                    reloadUIMetrics();
                                                }
                                            }>
                                        <img src="/dop_parameters.svg"/> {/*TODO: Найти такой же синий*/}
                                        Расширенные параметры
                                    </button>
                                </Show>
                                <Show when={isOptional()}>
                                    <button class="mt-auto mr-auto flex gap-1 hover:text-accent-hover"
                                            onClick={c => {
                                                    setIsOptional(false);
                                                    reloadUIMetrics();
                                                }
                                            }>
                                        <img src="/dop_parameters.svg"/> {/*TODO: Найти такой же синий*/}
                                        Основные параметры
                                    </button>
                                </Show>
                            </div>
                        </section>
                        <section
                            class="row-start-2 col-start-2 col-span-2 h-full rounded-[10px] grid grid-cols-2 grid-rows-2 gap-4">
                            <section class="bg-secondary rounded-[10px] p-2 block">
                            <h2 class="text-center mb-2">Кривая удержания</h2>
                                <div class="w-full h-[30vh] relative">
                                    <Show
                                        when={() => model.calculated.retention_curve && model.calculated.retention_curve.length > 0}>
                                        <Chart data={model.calculated.retention_curve} height="responsive">
                                            <Axis axis="y" position="left" tickCount={10}>
                                                <AxisLabel/>
                                                <AxisGrid class="stroke-tertiary stroke-1"/>
                                            </Axis>
                                            <Axis dataKey="shift" axis="x" position="bottom">
                                                <AxisLabel/>
                                                <AxisLine class="stroke-sc-text"/>
                                                <AxisCursor
                                                    stroke-dasharray="5,5"
                                                    stroke-width={1}
                                                    class="stroke-white/40 transition-opacity"
                                                />
                                                <AxisTooltip
                                                    class="rounded-md text-xs overflow-hidden shadow-lg border border-sc-200 bg-sc-bg">
                                                    {(props) => (
                                                        <>
                                                            <div
                                                                class="bg-sc-100 border-b border-sc-200 px-2 py-1 font-medium">
                                                                <p>{() => props.data?.shift ?? 0} мес.</p>
                                                            </div>
                                                            <div class="flex items-center px-2 py-1">
                                                                <div class="rounded-full size-2 bg-sc-400"/>
                                                                <p class="grow ml-1.5">Значение</p>
                                                                <p class="ml-3">{() => Number(props.data?.value ?? 0).toFixed(2)}</p>
                                                            </div>
                                                        </>
                                                    )}
                                                </AxisTooltip>
                                            </Axis>
                                            <Area dataKey="value" stackId="myStack" class="fill-accent/10" />
                                            <Line dataKey="value"
                                                  class="stroke-line"
                                                  stroke-width={4}
                                                  curve={curveCardinal}/>
                                            <Point
                                                dataKey="value"
                                                class="text-accent"
                                                r={3}
                                                stroke-width={2}
                                            />
                                        </Chart>
                                    </Show>
                                </div>
                            </section>
                            <section class="h-full bg-secondary rounded-[10px] col-start-2 p-2">
                                <h2 class="text-center mb-2">LTV аккумуляция</h2>
                                <div class="w-full h-[30vh] relative">
                                    <Show
                                        when={() => model.calculated.ltv_accumulation && model.calculated.ltv_accumulation.length > 0}>
                                        <Chart data={model.calculated.ltv_accumulation} height="responsive">
                                            <Axis axis="y" position="left" tickCount={10}>
                                                <AxisLabel/>
                                                <AxisGrid class="stroke-tertiary stroke-1"/>
                                            </Axis>
                                            <Axis dataKey="shift" axis="x" position="bottom">
                                                <AxisLabel/>
                                                <AxisLine class="stroke-sc-text"/>
                                                <AxisCursor
                                                    stroke-dasharray="5,5"
                                                    stroke-width={1}
                                                    class="stroke-white/40 transition-opacity"
                                                />
                                                <AxisTooltip
                                                    class="rounded-md text-xs overflow-hidden shadow-lg border border-sc-200 bg-sc-bg">
                                                    {(props) => (
                                                        <>
                                                            <div
                                                                class="bg-sc-100 border-b border-sc-200 px-2 py-1 font-medium">
                                                                <p>{() => props.data?.shift ?? 0} мес.</p>
                                                            </div>
                                                            <div class="flex items-center px-2 py-1">
                                                                <div class="rounded-full size-2 bg-sc-400"/>
                                                                <p class="grow ml-1.5">Значение</p>
                                                                <p class="ml-3">{() => Number(props.data?.value ?? 0).toFixed(2)}</p>
                                                            </div>
                                                        </>
                                                    )}
                                                </AxisTooltip>
                                            </Axis>
                                            <Area dataKey="value" stackId="myStack" class="fill-accent/10" />
                                            <Line dataKey="value"
                                                  class="stroke-line"
                                                  stroke-width={4}
                                                  curve={curveCardinal}/>
                                            <Point
                                                dataKey="value"
                                                class="text-accent"
                                                r={3}
                                                stroke-width={2}
                                            />
                                        </Chart>
                                    </Show>
                                </div>
                            </section>
                            <section class="h-full bg-secondary rounded-[10px] col-start-1 col-span-2 p-2">
                                <h2 class="text-center mb-2">Анализ чувствительности</h2>
                                <div class="w-full h-[30vh] relative">
                                    <Show
                                        when={() => model.calculated.sensitivity_analysis && model.calculated.sensitivity_analysis.length > 0}>
                                        <Chart data={model.calculated.sensitivity_analysis} height="responsive">
                                            <Axis axis="y" position="left" tickCount={11}>
                                                <AxisLabel/>
                                                <AxisGrid class="stroke-tertiary stroke-1"/>
                                            </Axis>

                                            <Axis dataKey="shift" axis="x" position="bottom" tickCount={11}>
                                                <AxisLabel/>
                                                <AxisLine class="stroke-sc-text"/>
                                                <AxisCursor
                                                    stroke-dasharray="5,5"
                                                    stroke-width={1}
                                                    class="stroke-white/40 transition-opacity"
                                                />
                                                <AxisTooltip
                                                    class="rounded-md text-xs overflow-hidden shadow-lg border border-sc-200 bg-sc-bg">
                                                    {(props) => (
                                                        <>
                                                            <div
                                                                class="bg-sc-100 border-b border-sc-200 px-2 py-1 font-medium">
                                                                <p>{() => props.data?.shift ?? 0}%</p>
                                                            </div>
                                                            <div class="flex items-center px-2 py-1">
                                                                <div class="rounded-full size-2 bg-sc-400"/>
                                                                <p class="grow ml-1.5">Значение</p>
                                                                <p class="ml-3">{() => Number(props.data?.value ?? 0).toFixed(2)}</p>
                                                            </div>
                                                        </>
                                                    )}
                                                </AxisTooltip>
                                            </Axis>
                                            <Area dataKey="value" stackId="myStack" class="fill-accent/10" />
                                            <Line dataKey="value"
                                                  class="stroke-line"
                                                  stroke-width={4}
                                                  curve={curveCardinal}/>
                                            <Point
                                                dataKey="value"
                                                class="text-accent"
                                                r={3}
                                                stroke-width={2}
                                            />
                                        </Chart>
                                    </Show>
                                </div>
                            </section>
                        </section>
                        <section class="row-start-2 col-start-4 h-full rounded-[10px]">
                            <div class="w-full h-max items-start flex flex-wrap gap-y-4">
                                <section
                                    class="w-full h-1/3 bg-secondary rounded-[10px] p-4 flex flex-col justify-between gap-8">
                                    <h2 class="font-semibold text-2xl">LTV</h2>
                                    <span class="text-4xl font-semibold">{model.calculated.ltv.toFixed(2)} ₽</span>
                                    <div class="flex gap-2 items-center">
                                        <div class="bg-success w-5 h-5 rounded-full"/>
                                        <h4 class="text-2xl font-semibold text-success">Отлично</h4>
                                    </div>
                                </section>
                                <div class="w-full flex gap-x-4">
                                    <section
                                        class="w-full h-max bg-secondary rounded-[10px] p-4 flex gap-4 flex-col justify-between font-semibold">
                                        <h2 class="text-xl">LTV/CAC</h2>
                                        <span class="text-2xl">{model.calculated.ltv_cac.value.toFixed(1)}</span>
                                        <div class="flex gap-1 items-center ">
                                            <div
                                                class={statusToBgColor(model.calculated.ltv_cac.status) + " w-3 h-3 rounded-full"}/>
                                            <h4 class={"text-lg font-semibold " + statusToTextColor(model.calculated.ltv_cac.status)}>{statusToString(model.calculated.ltv_cac.status)}</h4>
                                        </div>
                                    </section>
                                    <section
                                        class="w-full h-max bg-secondary rounded-[10px] p-4 flex gap-4 flex-col justify-between font-semibold">
                                        <h2 class="text-xl">Возврат</h2>
                                        <span
                                            class="text-2xl">{() => {
                                                if (model.calculated.payback_period.value == -1)
                                                    return '∞';
                                                if (model.calculated.payback_period.value < 100)
                                                    return model.calculated.payback_period.value.toFixed(1)
                                                return "99+"
                                            }
                                        } мес</span>
                                        <div class="flex gap-1 items-center">
                                            <div
                                                class={statusToBgColor(model.calculated.payback_period.status) + " w-3 h-3 rounded-full"}/>
                                            <h4 class={"text-lg  " + statusToTextColor(model.calculated.payback_period.status) + " text-base"}>{statusToString(model.calculated.payback_period.status)}</h4>
                                        </div>
                                    </section>
                                </div>
                                <section
                                    class="w-full bg-secondary rounded-[10px] p-4 flex gap-5 flex-col justify-between h-max">
                                    <h2 class="font-semibold text-xl">Точка безубыточности</h2>
                                    <span class="font-semibold text-3xl">
                                        {() => {
                                            let payback = Number(Math.ceil(model.calculated.break_even_point.value).toFixed(0));
                                            if(payback == 0)
                                                return '∞ клиентов';
                                            if (payback % 10 == 1)
                                                return `${payback} клиент`;
                                            else if (payback % 10 > 1 && payback % 10 < 5)
                                                return `${payback} клиента`
                                            else
                                                return `${payback} клиентов`
                                        }}
                                    </span>
                                </section>
                            </div>
                        </section>
                    </div>
                </main>
                <footer class="mt-auto w-full flex justify-center">
                    <button class="font-medium hover:text-accent duration-250"
                            onClick={
                                async () =>
                                    await openUrl("https://github.com/Anavoviy")
                            }>
                        Developed by Anavoviy
                    </button>
                </footer>
            </Container>
            <Show when={showSavePopup()}>
                <SavePopup
                    setVisiblePopup={setShowSavePopup}/>
            </Show>
        </div>
    );
}