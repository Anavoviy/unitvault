import {A, useNavigate} from "@solidjs/router";
import {openUrl} from "@tauri-apps/plugin-opener";
import {createEffect, createSignal, Match, Show, Switch} from "solid-js";
import {createStore} from "solid-js/store";
import {BusinessType, dflt, UnitModel} from "../lib/models/unitmodel.ts";
import {RequestCreateModel} from "../lib/models/create_model_data.ts";
import {invoke} from "@tauri-apps/api/core";
import Container from "../ui/container.tsx";
import numberWithSpaces from "../lib/tools/number_with_space.ts";
import {MetricKey} from "../lib/ui/types.ts";

type InputErrors = {
    cac: boolean,
    arpu: boolean,
    margin: boolean,
    churn_rate: boolean,
    aov: boolean,
    take_rate: boolean,
    purchase_frequency: boolean
}

export default function Create() {
    const navigate = useNavigate();

    const [model, setModel] = createStore<UnitModel>(dflt());
    const [type, setType] = createSignal(0);

    const [isOptional, setIsOptional] = createSignal(false);

    const [filePassword, setFilePassword] = createSignal("");

    const [inputErrors, setInputErrors] = createStore<InputErrors>({
        cac: false,
        arpu: false,
        margin: false,
        churn_rate: false,
        aov: false,
        take_rate: false,
        purchase_frequency: false
    });
    const [isValid, setIsValid] = createSignal(false);

    let selectType = (event: Event, num: number) => {
        event.preventDefault();
        setType(num);

        if (num == 0)
            setModel("business_type", BusinessType.SaaS);
        else if (num == 1)
            setModel("business_type", BusinessType.Ecommerce);
        else if (num == 2)
            setModel("business_type", BusinessType.Marketplace);
        else if (num == 3)
            setModel("business_type", BusinessType.Custom);

        reloadUIMetrics();
    }

    //Select CAC
    const [cacProgress, setCacProgress] = createSignal(Math.sqrt(model.inputs.cac / 10));
    let progressCac: HTMLDivElement | undefined;
    let inputRangeCac: HTMLInputElement | undefined;
    let changeCac = (event: InputEvent) => {
        let value = event.currentTarget.value;
        if (progressCac) {
            progressCac.style.width = `${value}%`;
            setCacProgress(value);
        }
        
        setModel("inputs", "cac", Math.trunc(value * 10 * value));
        
    }
    let inputCac = (event: InputEvent) => {
        let cac = 1;

        let rawValue = event.currentTarget.value.replace(/[^0-9.]/g, '');
        if(rawValue == "" || !rawValue){}
        else
            cac = Number(rawValue);

        if(cac < 0 || cac > 100000) {

        }
        else {
            let value = Math.sqrt(cac / 10);

            if (progressCac && inputRangeCac) {
                progressCac.style.width = `${value}%`;
                setCacProgress(value);
                inputRangeCac.value = `${value}`;
            }

            setModel("inputs", "cac", cac);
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
                inputRangeMargin.value = `${margin}`;
            }

            setModel("inputs", "margin", margin);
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
                progressPurchaseFrequency.style.width = `${(value)}%`;
                setPurchaseFrequencyProgress((value * 1.667));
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

    let validate = () => {
        let valid = true;

        setInputErrors({
            cac: false,
            arpu: false,
            margin: false,
            churn_rate: false,
            aov: false,
            take_rate: false,
            purchase_frequency: false
        });

        if(model.name == "")
            valid = false;

        switch (model.business_type){
            case BusinessType.SaaS:
                if(model.inputs.cac == 0) {
                    valid = false;
                    setInputErrors("cac", true);
                }
                if(model.inputs.arpu == 0) {
                    valid = false;
                    setInputErrors("arpu", true);
                }
                if(model.inputs.margin == 0) {
                    valid = false;
                    setInputErrors("margin", true);
                }
                if(model.inputs.churn_rate == 0) {
                    valid = false;
                    setInputErrors("churn_rate", true);
                }
                break;
            case BusinessType.Ecommerce:
                if(model.inputs.cac == 0) {
                    valid = false;
                    setInputErrors("cac", true);
                }
                if(model.inputs.arpu == 0) {
                    valid = false;
                    setInputErrors("arpu", true);
                }
                if(model.inputs.margin == 0) {
                    valid = false;
                    setInputErrors("margin", true);
                }
                if(model.inputs.churn_rate == 0) {
                    valid = false;
                    setInputErrors("churn_rate", true);
                }
                break;
            case BusinessType.Marketplace:
                if(model.inputs.cac == 0) {
                    valid = false;
                    setInputErrors("cac", true);
                }
                if(model.inputs.aov == 0) {
                    valid = false;
                    setInputErrors("aov", true);
                }
                if(model.inputs.margin == 0) {
                    valid = false;
                    setInputErrors("margin", true);
                }
                if(model.inputs.take_rate == 0) {
                    valid = false;
                    setInputErrors("take_rate", true);
                }
                if(model.inputs.purchase_frequency == 0) {
                    valid = false;
                    setInputErrors("purchase_frequency", true);
                }
                break;
        }

        setIsValid(valid)
        return valid;
    }

    createEffect(() => {
        validate()
    }, [
        model.business_type,
        model.inputs.cac,
        model.inputs.arpu,
        model.inputs.margin,
        model.inputs.churn_rate,
        model.inputs.take_rate,
        model.inputs.purchase_frequency,
        model.name
    ]);

    let createNewModel = () => {
        if(!validate())
            return;

        let new_model: RequestCreateModel = undefined;

        switch (model.business_type) {
            case BusinessType.SaaS:
                new_model = {
                    name: model.name,
                    business_type: "SaaS",
                    inputs: {
                        cac: model.inputs.cac,
                        margin: model.inputs.margin,
                        time_horizon: model.inputs.time_horizon,
                        churn_rate: model.inputs.churn_rate,
                        arpu: model.inputs.arpu,
                        fixed_cost: model.inputs.fixed_cost,
                        expansion_revenue: model.inputs.expansion_revenue,
                        discount_rate: model.inputs.discount_rate,
                        aov: 0,
                        purchase_frequency: 0,
                        take_rate: 0
                    }
                };
                break;
            case BusinessType.Ecommerce:
                new_model = {
                    name: model.name,
                    business_type: "Ecommerce",
                    inputs: {
                        cac: model.inputs.cac,
                        margin: model.inputs.margin,
                        time_horizon: model.inputs.time_horizon,
                        churn_rate: model.inputs.churn_rate,
                        arpu: model.inputs.arpu,
                        fixed_cost: model.inputs.fixed_cost,
                        expansion_revenue: 0,
                        discount_rate: 0,
                        aov: model.inputs.aov,
                        purchase_frequency: model.inputs.purchase_frequency,
                        take_rate: 0
                    }
                };
                break;
            case BusinessType.Marketplace:
                new_model = {
                    name: model.name,
                    business_type: "Marketplace",
                    inputs: {
                        cac: model.inputs.cac,
                        margin: model.inputs.margin,
                        time_horizon: model.inputs.time_horizon,
                        churn_rate: 0,
                        arpu: 0,
                        fixed_cost: model.inputs.fixed_cost,
                        expansion_revenue: model.inputs.expansion_revenue,
                        discount_rate: 0,
                        aov: model.inputs.aov,
                        purchase_frequency: model.inputs.purchase_frequency,
                        take_rate: model.inputs.take_rate
                    }
                };
                break;
            case BusinessType.Custom:
                break;
        }
        console.log(new_model.business_type);
        invoke("create_new_model", { dto: new_model })
            .then(r => {
                if(r === "success") {
                    console.log("create success!!!");
                    navigate("/main");
                }
            }).catch(e => {
            console.error(e)
        });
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
            case "aov": return [inputRangeAov, progressAov]; break;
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
        <div class="min-w-screen min-h-screen h-screen w-screen bg-primary text-txtprimary">
            <Container class="flex flex-col relative">
                <A href="/" class="group self-start flex items-center gap-1.5">
                    <div class="w-6 h-6 relative">
                        <img src="./src/assets/left_arrow.png"
                            class="absolute w-6 h-6 duration-250 opacity-100 group-hover:opacity-0"/>
                        <img src="./src/assets/accent_left_arrow.png"
                            class="absolute w-6 h-6 duration-250 opacity-0 group-hover:opacity-100"/>
                    </div>
                    <p class="duration-250 group-hover:text-accent">Назад</p>
                </A>
                <main class="flex flex-col max-w-300 h-full mx-auto justify-around">
                    <h1>✨ Новая модель</h1>

                    <form class="flex flex-col" >
                        <div class="flex justify-between flex-wrap transition-all duration-250">
                            <div class="flex flex-col w-[48%]">
                                <label class="text-h3">Название модели</label>
                                <input class="min-w-100 w-full border px-3 py-2 rounded-[10px] placeholder:text-h2 placeholder:text-white placeholder:font-semibold placeholder:text-center text-center font-semibold focus:border-accent ring-0" value={model.name} onInput={(e) => setModel("name", e.target.value)}/>
                            </div>
                            <div class="flex flex-col w-[48%] align-top">
                                <label class="text-h3">Тип модели</label>
                                <div class="flex justify-between min-w-100 gap-4">
                                    <button onClick={(e) => selectType(e, 0)}
                                     class={"duration-250 bg-secondary p-2 min-w-22 w-full border rounded-[10px] " + (type() == 0 ? "border-accent text-accent" : "  ")}>SaaS</button>
                                    <button onClick={(e) => selectType(e, 1)}
                                     class={"duration-250 bg-secondary p-2 w-full min-w-22 border rounded-[10px] " + (type() == 1 ? "border-accent text-accent" : "  ")}>E-com</button>
                                    <button onClick={(e) => selectType(e, 2)}
                                     class={"duration-250 bg-secondary p-2 w-full min-w-22 border rounded-[10px] " + (type() == 2 ? "border-accent text-accent" : "  ")}>Market</button>
                                    <button onClick={(e) => selectType(e, 3)}
                                     class={"duration-250 bg-secondary p-2 w-full min-w-22 border rounded-[10px] " + (type() == 3 ? "border-accent text-accent" : "  ")}>Custom</button>
                                </div>
                            </div>
                            <div class="w-full my-12 h-0.5 bg-white overflow-y-visible relative flex">
                                <div class="w-1/2 flex justify-end">
                                    <h4 class={"duration-250 -mt-2.5 text-center w-max bg-primary px-2 hover:text-accent-hover " + (!isOptional() ? "text-accent" : "")}
                                        onClick={() => {
                                                setIsOptional(false);
                                                reloadUIMetrics();
                                            }
                                        }>Базовые параметры</h4>
                                </div>
                                <div class="w-1/2">
                                    <h4 class={" duration-250 -mt-2.5 text-center w-max bg-primary px-2 hover:text-accent-hover " + (isOptional() ? "text-accent" : "")}
                                        onClick={() => {
                                                setIsOptional(true);
                                                reloadUIMetrics();
                                            }
                                        }>Дополнительные параметры</h4>
                                </div>
                            </div>

                            <Switch>
                                <Match when={!isOptional()}>

                                    {/*CAC */}
                                    <div class={"w-[48%] relative "}>
                                        <div class="flex justify-between">
                                            <label class="my-auto">CAC (Стоимость привлечения)</label>
                                            <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="cac-input"
                                                    maxLength={6}
                                                    class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.cac}
                                                    onInput={(e) => inputCac(e)}
                                                />
                                                <label
                                                    for="cac-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {numberWithSpaces(model.inputs.cac) + " Р"}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-2 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressCac}
                                                style={`width: calc(${cacProgress()}%)`}
                                            />
                                            <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                            <input
                                                step={0.01}
                                                type="range"
                                                ref={inputRangeCac}
                                                min="0"
                                                max="100"
                                                value="22.36"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeCac}
                                            />
                                        </div>
                                        <p class="w-full text-end">100 000</p>
                                    </div>

                                    {/*Margin */}
                                    <div class="w-[48%] relative">
                                        <div class="flex justify-between">
                                            <label class="my-auto">Margin (Маржинальность)</label>
                                            <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="margin-input"
                                                    maxLength={3}
                                                    class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.margin}
                                                    onInput={(e) => inputMargin(e)}
                                                />
                                                <label
                                                    for="arpu-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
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
                                            <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                            <input
                                                type="range"
                                                ref={inputRangeMargin}
                                                min="0"
                                                max="100"
                                                value="15"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeMargin}
                                            />
                                        </div>
                                        <p class="w-full text-end">100%</p>
                                    </div>

                                    <Switch>

                                        <Match when={type() == 0 || type() == 1}>

                                            {/*ARPU */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">ARPU (Средний доход с пользователя)</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="arpu-input"
                                                            maxLength={7}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.arpu ?? 0}
                                                            onInput={(e) => inputArpu(e)}
                                                        />
                                                        <label
                                                            for="arpu-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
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
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        step={0.01}
                                                        type="range"
                                                        ref={inputRangeArpu}
                                                        min="0"
                                                        max="100"
                                                        value="1"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeArpu}
                                                    />
                                                </div>
                                                <p class="w-full text-end">1 000 000</p>
                                            </div>


                                            {/*Churn Rate */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">Churn Rate (Отток)</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="churnrate-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.churn_rate ?? 0}
                                                            onInput={(e) => inputChurnrate(e)}
                                                        />
                                                        <label
                                                            for="churnrate-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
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
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeChurnrate}
                                                        min="0"
                                                        max="100"
                                                        value="4"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeChurnrate}
                                                    />
                                                </div>
                                                <p class="w-full text-end">100%</p>
                                            </div>
                                        </Match>
                                        <Match when={type() === 2}>
                                            {/*AOV */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">AOV (Средний доход с покупки )</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="aov-input"
                                                            maxLength={7}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.aov ?? 0}
                                                            onInput={(e) => inputAov(e)}
                                                        />
                                                        <label
                                                            for="aov-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {numberWithSpaces(model.inputs.aov ?? 0) + " Р"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressAov}
                                                        style={`width: calc(${aovProgress()}%)`}
                                                    />
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        step={0.01}
                                                        type="range"
                                                        ref={inputRangeAov}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeAov}
                                                    />
                                                </div>
                                                <p class="w-full text-end">1 000 000</p>
                                            </div>
                                            {/*Take Rate */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">Take Rate (Комиссия платформы)</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="takerate-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.take_rate ?? 0}
                                                            onInput={(e) => inputTakerate(e)}
                                                        />
                                                        <label
                                                            for="takerate-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.take_rate ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressTakerate}
                                                        style={`width: ${model.inputs.take_rate ?? 0}%`}
                                                    />
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeTakerate}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeTakerate}
                                                    />
                                                </div>
                                                <p class="w-full text-end">100%</p>
                                            </div>
                                            {/*Purchase Frequency*/}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">Частота покупок в месяц</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="purchase-frequency-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.purchase_frequency ?? 0}
                                                            onInput={(e) => inputPurchaseFrequency(e)}
                                                        />
                                                        <label
                                                            for="purchase-frequency-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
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
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        step={1}
                                                        type="range"
                                                        ref={inputRangePurchaseFrequency}
                                                        min="0"
                                                        max="100"
                                                        value="1"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changePurchaseFrequency}
                                                    />
                                                </div>
                                                <p class="w-full text-end">100</p>
                                            </div>
                                        </Match>
                                    </Switch>
                                </Match>
                                <Match when={isOptional()}>
                                    {/*Time Horizons*/}
                                    <div class="w-[48%] relative">
                                        <div class="flex justify-between">
                                            <label class="my-auto">Горизонт планирования</label>
                                            <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="time-horizons-input"
                                                    maxLength={2}
                                                    class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.time_horizon}
                                                    onInput={(e) => inputTimeHorizons(e)}
                                                />
                                                <label
                                                    for="time-horizons-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {model.inputs.time_horizon + " мес."}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-2 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressTimeHorizons}
                                                style={`width: calc(${timeHorizonsProgress()}%)`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                            <input
                                                step={1}
                                                type="range"
                                                ref={inputRangeTimeHorizons}
                                                min="0"
                                                max="60"
                                                value="24"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeTimeHorizons}
                                            />
                                        </div>
                                        <p class="w-full text-end">60</p>
                                    </div>

                                    {/*Fixed Costs*/}
                                    <div class="w-[48%] relative">
                                        <div class="flex justify-between">
                                            <label class="my-auto">Постоянные расходы</label>
                                            <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                <input
                                                    id="fixed-costs-input"
                                                    maxLength={7}
                                                    class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                    value={model.inputs.fixed_cost ?? 0}
                                                    onInput={(e) => inputFixedCost(e)}
                                                />
                                                <label
                                                    for="fixed-costs-input"
                                                    class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                >
                                                    {numberWithSpaces(model.inputs.fixed_cost ?? 0) + " Р"}
                                                </label>
                                            </div>
                                        </div>
                                        <div class="relative w-full h-2 mt-2 mb-1">
                                            <div
                                                class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                ref={progressFixedCost}
                                                style={`width: calc(${fixedCostProgress()}%)`}
                                            />
                                            <div
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                            <input
                                                step={0.01}
                                                type="range"
                                                ref={inputRangeFixedCost}
                                                min="0"
                                                max="100"
                                                value="1"
                                                class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                onInput={changeFixedCost}
                                            />
                                        </div>
                                        <p class="w-full text-end">1 000 000</p>
                                    </div>

                                    <Switch>
                                        <Match when={type() == 0}>

                                            {/*Expansion Revenue */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">

                                                    <label class="my-auto">Доп. выручка от существующих клиентов</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="exp-revenue-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.expansion_revenue ?? 0}
                                                            onInput={(e) => inputExpRevenue(e)}
                                                        />
                                                        <label
                                                            for="exp-revenue-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.expansion_revenue ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressExpRevenue}
                                                        style={`width: ${model.inputs.expansion_revenue ?? 0}%`}
                                                    />
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeExpRevenue}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeExpRevenue}
                                                    />
                                                </div>
                                                <p class="w-full text-end">100%</p>
                                            </div>

                                            {/*Discount Revenue */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">Ставка дисконтирования</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="discount-rate-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.discount_rate ?? 0}
                                                            onInput={(e) => inputDiscountRate(e)}
                                                        />
                                                        <label
                                                            for="discount-rate-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.discount_rate ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressDiscountRate}
                                                        style={`width: ${model.inputs.discount_rate ?? 0}%`}
                                                    />
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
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
                                                <p class="w-full text-end">100%</p>
                                            </div>
                                        </Match>
                                        <Match when={type() == 1}>
                                            {/*AOV */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">AOV (Средний доход с покупки )</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="aov-input"
                                                            maxLength={7}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.aov ?? 0}
                                                            onInput={(e) => inputAov(e)}
                                                        />
                                                        <label
                                                            for="aov-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {numberWithSpaces(model.inputs.aov ?? 0) + " Р"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressAov}
                                                        style={`width: calc(${aovProgress()}%)`}
                                                    />
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        step={0.01}
                                                        type="range"
                                                        ref={inputRangeAov}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeAov}
                                                    />
                                                </div>
                                                <p class="w-full text-end">1 000 000</p>
                                            </div>
                                            {/*Purchase Frequency*/}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">Частота покупок в месяц</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="purchase-frequency-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.purchase_frequency ?? 0}
                                                            onInput={(e) => inputPurchaseFrequency(e)}
                                                        />
                                                        <label
                                                            for="purchase-frequency-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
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
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        step={1}
                                                        type="range"
                                                        ref={inputRangePurchaseFrequency}
                                                        min="0"
                                                        max="100"
                                                        value="1"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changePurchaseFrequency}
                                                    />
                                                </div>
                                                <p class="w-full text-end">100</p>
                                            </div>
                                        </Match>
                                        <Match when={type() == 2}>
                                            {/*Expansion Revenue */}
                                            <div class="w-[48%] relative mt-5">
                                                <div class="flex justify-between">
                                                    <label class="my-auto">Доп. выручка от существующих клиентов</label>
                                                    <div class="w-1/3 h-9 bg-secondary rounded-[10px] text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                                                        <input
                                                            id="exp-revenue-input"
                                                            maxLength={3}
                                                            class="absolute inset-0 w-full h-full text-center bg-secondary rounded-[10px] z-0 focus:outline-none focus:ring-2 focus:ring-accent duration-250"
                                                            value={model.inputs.expansion_revenue ?? 0}
                                                            onInput={(e) => inputExpRevenue(e)}
                                                        />
                                                        <label
                                                            for="exp-revenue-input"
                                                            class="absolute inset-0 flex items-center justify-center z-10 bg-secondary rounded-[10px] pointer-events-none cursor-text duration-250"
                                                        >
                                                            {(model.inputs.expansion_revenue ?? "0") + " %"}
                                                        </label>
                                                    </div>
                                                </div>
                                                <div class="relative w-full h-2 mt-2 mb-1">
                                                    <div
                                                        class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10 "
                                                        ref={progressExpRevenue}
                                                        style={`width: ${model.inputs.expansion_revenue ?? 0}%`}
                                                    />
                                                    <div class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary z-0"/>
                                                    <input
                                                        type="range"
                                                        ref={inputRangeExpRevenue}
                                                        min="0"
                                                        max="100"
                                                        value="0"
                                                        class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                                                        onInput={changeExpRevenue}
                                                    />
                                                </div>
                                                <p class="w-full text-end">100%</p>
                                            </div>
                                        </Match>
                                    </Switch>
                                </Match>
                            </Switch>


                        </div>
                    </form>

                    <button
                        class="disabled:bg-primary disabled:border disabled:border-secondary mt-6 self-center bg-secondary py-5 px-14 rounded-[10px] text-center text-h3 duration-250 hover:bg-tertiary w-127.5"
                        disabled={!isValid()}
                        onClick={() => createNewModel()}>Создать модель
                    </button>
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
        </div>
    );
}
