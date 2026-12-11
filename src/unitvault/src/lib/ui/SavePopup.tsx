import {createEffect, createSignal, onMount} from "solid-js";
import {invoke} from "@tauri-apps/api/core";
import {FileMeta} from "./types.ts";


export interface SavePopupProps {
    setVisiblePopup: (e: boolean) => void
}
export default function SavePopup(props: SavePopupProps) {
    const [filePath, setFilePath] = createSignal("");
    const [filePassword, setFilePassword] = createSignal("");

    const [formValid, setFormValid] = createSignal(false);

    const [passVisible, setPassVisible] = createSignal(false);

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

    onMount(() => {
        invoke("get_file_metadata")
            .catch(e => {
                console.error(e);
            })
            .then(val => {
                let meta = val as FileMeta;

                setFilePath(meta.path);
                setFilePassword(meta.pass);
            })
    });

    return (
        <div class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
            <section class="bg-primary p-10 rounded-[10px] flex flex-col gap-3">
                <button class="ml-auto group flex items-center gap-1.5 hover:text-accent-hover duration-250"
                        onClick={() => props.setVisiblePopup(false)}>
                    <div class="w-6 h-6 relative">
                        <img src="/crossed.png"
                             class="absolute w-6 h-6 duration-250 opacity-100 group-hover:opacity-0"/>
                        <img src="/accent_crossed.png"
                             class="absolute w-6 h-6 duration-250 opacity-0 group-hover:opacity-100"/>
                    </div>
                </button>
                <h4 class="text-center text-h2 font-semibold ">Сохранить модель</h4>

                <label class="-mb-3 ml-2">Путь к файлу</label>
                <input class="px-4 py-1 rounded-[10px] text-center text-h3 font-semibold border-white border"
                       onClick={() => getFilePath()}
                       value={filePath()}/>

                <label class="-mb-3 ml-2">Пароль</label>
                <span class="self-center min-w-175 lg:w-3/5 flex bg-primary rounded-[10px] border pr-2 pl-10">
                    <div class="w-full self-center text-center relative bg-primary">
                        <input type="password" class={"w-full px-6 bg-primary " +
                            "rounded-[10px] placeholder:text-h3 placeholder:text-white " +
                            "placeholder:font-semibold py-1 placeholder:text-center " +
                            "text-center text-h3 font-semibold focus:outline-0 focus-visible:outline-none" + (passVisible() ? "-z-10" : "z-10")}
                               placeholder="" value={filePassword()}
                               onInput={(e) => setFilePassword(e.target.value)}/>
                        <label
                            for="pass"
                            class={"text-h3 w-full px-6 py-1 absolute inset-0 flex bg-primary items-center justify-center rounded-[10px] pointer-events-none cursor-text duration-250 " +
                                (passVisible() ? "z-10" : "-z-10")}
                        >
                            {filePassword()}
                        </label>
                    </div>
                    <button onClick={() => setPassVisible(e => !e)}>
                        <div class="text-white w-8 h-8 relative group">
                            <div
                                class={"group bg-primary text-white absolute w-8 h-8 duration-250 " + (passVisible() ? "opacity-100" : "opacity-0")}>
                                <img src="/closed_eye.svg"
                                     class="absolute w-8 h-8 duration-250 opacity-100 group-hover:opacity-0"/>
                                <img src="/accent_closed_eye.svg"
                                     class="absolute w-8 h-8 duration-250 opacity-0 group-hover:opacity-100"/>
                            </div>
                            <div
                                class={"group bg-primary text-white absolute w-8 h-8 duration-250 " + (passVisible() ? "opacity-0" : "opacity-100")}>
                                <img src="/eye.svg"
                                     class="absolute w-8 h-8 duration-250 opacity-100 group-hover:opacity-0"/>
                                <img src="/accent_eye.svg"
                                     class="absolute w-8 h-8 duration-250 opacity-0 group-hover:opacity-100"/>
                            </div>
                        </div>
                    </button>
                </span>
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