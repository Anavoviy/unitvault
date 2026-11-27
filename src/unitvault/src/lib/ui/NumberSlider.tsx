import numberWithSpaces from "../tools/number_with_space.ts";
import {createEffect, createSignal} from "solid-js";


export interface NumberSliderProps {
    label: string;
    value: number;

    min: number;
    max: number;
    step: number | null;

    format: (v: number) => string;
    toSlider: (v: number) => number;
    fromSlider: (v: number) => number;

    onChange: (value: number) => void;        // обновление model.inputs
    onCommit: (value: number) => void;        // вызов бэкенда (invoke)

    style: "create" | "main" | null
}

export default function NumberSlider(props: NumberSliderProps) {
    // Локальные сигналы для UI
    const [rawValue, setRawValue] = createSignal(String(props.value));
    const [isValid, setIsValid] = createSignal(true);

    // Синхронизация при внешнем изменении value
    createEffect(() => {
        setRawValue(String(props.value));
        setIsValid(true);
    });

    // Позиция слайдера вычисляется реактивно
    const sliderPosition = () => props.toSlider(props.value);

    // Текстовый инпут: только UI
    const handleInput = (e: InputEvent) => {
        setRawValue(e.currentTarget.value);
    };

    // Коммит текстового инпута (blur / Enter)
    const commitInput = () => {
        const num = Number(rawValue());
        const valid = !isNaN(num) && num >= props.min && num <= props.max;

        setIsValid(valid);

        if (valid) {
            setRawValue(String(num));
            props.onChange(num);
            props.onCommit(num);
        } else {
            // Откат к последнему валидному значению
            setRawValue(String(props.value));
            setIsValid(true);
        }
    };

    // Слайдер: мгновенное обновление UI
    const handleSliderInput = (e: InputEvent) => {
        const sliderVal = Number(e.currentTarget.value);
        const newValue = props.fromSlider(sliderVal);

        setIsValid(true);
        setRawValue(String(newValue));
        props.onChange(newValue);
    };

    // Слайдер: коммит при отпускании
    const handleSliderChange = (e: InputEvent) => {
        const sliderVal = Number(e.currentTarget.value);
        const newValue = props.fromSlider(sliderVal);
        props.onCommit(newValue);
    };

    return (
        <div class="relative">
            {/* Заголовок + инпут */}
            <div class="flex justify-between items-center">
                <label class="my-auto font-semibold text-lg">{props.label}</label>

                <div class="w-1/3 h-7 text-center relative focus-within:[&>label]:z-0 focus-within:[&>input]:z-10">
                    <input
                        type={"number"}
                        class={`absolute appearance-none inset-0 w-full h-full text-center bg-primary rounded-[10px] z-0 
              focus:outline-none duration-250
              ${isValid()
                            ? 'focus:ring-2 focus:ring-accent'
                            : 'ring-2 ring-error focus:ring-error'
                        }`}
                        value={numberWithSpaces(Number(rawValue()))}
                        onInput={handleInput}
                        onBlur={commitInput}
                        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                    />
                    <label
                        class={`absolute inset-0 flex items-center justify-center z-10 bg-primary 
              rounded-[10px] pointer-events-none cursor-text duration-250
              ${!isValid() ? 'text-error' : ''}`}
                    >
                        {props.format(props.value)}
                    </label>
                </div>
            </div>

            {/* Слайдер + прогресс-бар */}
            <div class="relative w-full h-2 mt-2 mb-1">
                {/* Прогресс-бар (реактивный, без ref!) */}
                <div
                    class="absolute top-0 left-0 h-2 bg-accent rounded-l-lg z-10"
                    style={{ width: `${sliderPosition()}%` }}
                />

                {/* Фон слайдера */}
                <div class="absolute inset-0 w-full h-2 rounded-lg bg-tertiary z-0" />

                {/* Невидимый range input */}
                <input
                    type="range"
                    step={props.step ?? 0.01}
                    min="0"
                    max="100"
                    value={sliderPosition()}
                    class="absolute inset-0 w-full h-2 rounded-lg appearance-none cursor-pointer bg-transparent z-20"
                    onInput={handleSliderInput}
                    onChange={handleSliderChange}
                />
            </div>

            {/* Подписи min/max */}
            <div class="flex justify-between text-txttertiary text-sm">
                <span>{props.format(props.min)}</span>
                <span>{props.format(props.max)}</span>
            </div>
        </div>
    );
}