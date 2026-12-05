import {createEffect, createSignal} from "solid-js";
import {invoke} from "@tauri-apps/api/core";


export interface SavePopupProps {
    setVisiblePopup: (e: boolean) => void
}
export default function SavePopup(props: SavePopupProps) {
    const [filePath, setFilePath] = createSignal("");
    const [filePassword, setFilePassword] = createSignal("");

    const [formValid, setFormValid] = createSignal(false);

    let getFilePath = () => {
        invoke("get_save_filepath").catch((e) => {
            //TODO: Сделать Pop-up ошибок
            console.log(e);
        }).then((path) => {
            let raw = path as string;
            if(raw.lastIndexOf(".uvault") == -1)
                raw += ".uvault"
            setFilePath(raw);
        })
    }

    let save = () => {
        invoke("save_file", {filepath: filePath(), password: filePassword()})
            .catch(e => {
                console.error(e)
            }).then(res => {
                console.log(res);
                props.setVisiblePopup(false)
            })
    }

    createEffect(() => {
        let isValid = true;

        if(filePassword() == "")
            isValid = false;
        if(filePath() == "")
            isValid = false;

        setFormValid(isValid);
    }, [filePath, filePassword]);

    return (
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
            <section class="bg-primary p-10 rounded-[10px] flex flex-col gap-6">
                <button class="ml-auto group flex items-center gap-1.5 hover:text-accent-hover duration-250"
                        onClick={() => props.setVisiblePopup(false)}>
                    <div class="w-6 h-6 relative">
                        <img src="./src/assets/crossed.png"
                             class="absolute w-6 h-6 duration-250 opacity-100 group-hover:opacity-0"/>
                        <img src="./src/assets/accent_crossed.png"
                             class="absolute w-6 h-6 duration-250 opacity-0 group-hover:opacity-100"/>
                    </div>
                </button>
                <h4 class="text-center text-h2 font-semibold -mt-6">Сохранить модель</h4>

                <label class="-mb-5 ml-2">Путь к файлу</label>
                <input class="px-4 py-1 rounded-[10px] text-center text-h3 font-semibold border-white border"
                    onClick={() => getFilePath()}
                    value={filePath()}/>

                <label class="-mb-5 ml-2">Пароль</label>
                <input type="password" class="min-w-175 lg:w-4/5 self-center border px-4 py-1
                            rounded-[10px] placeholder:text-h3 placeholder:text-white
                            placeholder:font-semibold placeholder:text-center
                            text-center text-h3 font-semibold"
                       value={filePassword()}
                       onInput={(e) => setFilePassword(e.target.value)}/>
                <button
                    disabled={!formValid()}
                    class="self-center w-[45%] bg-secondary py-5 px-14
                            rounded-[10px] text-center text-h3
                            duration-250 hover:bg-tertiary disabled:bg-primary"
                    onClick={() => {
                        save()
                    }}>
                    Сохранить
                </button>
            </section>
        </div>
    );
}