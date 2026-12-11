import {A, useNavigate} from "@solidjs/router";
import { openUrl } from "@tauri-apps/plugin-opener";
import {createEffect, createSignal, onMount, Show} from "solid-js";
import Container from "../ui/container.tsx";
import {invoke} from "@tauri-apps/api/core";

export default function Open() {
    const [pass, setPass] = createSignal("");
    const [filePath, setFilePath] = createSignal("");
    const navigate = useNavigate();
    const [passError, setPassError] = createSignal("Пароль не может быть пустым!");

    const [passVisible, setPassVisible] = createSignal(false);
    const fileName = () => {
        let start = filePath().lastIndexOf("/") + 1;

        return filePath().substring(start);
    }

    const openModel = async () => {
        await invoke("load_file", {
            "filepath": filePath(),
            "password": pass()
        }).then((res) => {
            //TODO: Сделать Pop-up ошибок
            navigate("/main")
        }).catch((e) => {
            if(e.toString() === "success"){
                //TODO: Pop-up с "успехом"
                navigate("/main");
            } else {
                //TODO: Сделать Pop-up ошибок
                setPassError(e as string);
                console.log(e);
            }
        });
    }

    createEffect(() => {
        if(pass() == "")
            setPassError("Пароль не может быть пустым!");
        else
            setPassError("Так лучше");
    }, pass)

    onMount(() => {
       invoke("get_open_filepath").catch((e) => {
           //TODO: Сделать Pop-up ошибок
            console.log(e);
       }).then((path) => {
           setFilePath((path as string));
       })
    });



    return (
        <div class="min-w-screen min-h-screen h-screen w-screen bg-primary text-txtprimary">
            <Container class="flex flex-col">
                <header >
                    <A href="/" class="group self-start flex items-center gap-1.5">
                        <div class="w-6 h-6 relative">
                            <img src="/left_arrow.png"
                                class="absolute w-6 h-6 duration-250 opacity-100 group-hover:opacity-0"/>
                            <img src="/accent_left_arrow.png"
                                class="absolute w-6 h-6 duration-250 opacity-0 group-hover:opacity-100"/>
                        </div>
                        <p class="duration-250 group-hover:text-accent">Назад</p>
                    </A>
                </header>
                <main class="flex flex-col gap-10 h-full">
                    <div class="h-1/4 flex flex-col justify-center">
                        <h1>🔐 Защита</h1>
                        <h3 class="mt-6 text-center">Введите пароль</h3>
                    </div>

                    <div class="flex flex-col h-3/4">
                        <h2 class="text-h2 text-center font-semibold">Файл: <span
                            class="font-normal">{fileName()}</span></h2>
                        <span class="self-center min-w-175 lg:w-3/5 flex bg-primary rounded-[10px] border mt-10 px-2">
                            <div class="w-full self-center text-center relative bg-primary">
                                <input type="password" class={"w-full px-6 py-2 bg-primary " +
                                    "rounded-[10px] placeholder:text-h2 placeholder:text-white " +
                                    "placeholder:font-semibold placeholder:text-center " +
                                    "text-center text-h2 font-semibold focus:outline-0 focus-visible:outline-none" + (passVisible() ? "-z-10" : "z-10")}
                                   placeholder="" value={pass()}
                                   onInput={(e) => setPass(e.target.value)}/>
                                <label
                                    for="pass"
                                    class={"w-full px-6 py-2 absolute inset-0 flex bg-primary items-center justify-center rounded-[10px] pointer-events-none cursor-text duration-250 " +
                                        (passVisible() ? "z-10" : "-z-10")}
                                >
                                    {pass()}
                                </label>
                            </div>
                            <button onClick={() => setPassVisible(e => !e)}>
                                <div class="text-white w-10 h-10 relative group">
                                    <div
                                        class={"group bg-primary text-white absolute w-10 h-10 duration-250 " + (passVisible() ? "opacity-100" : "opacity-0")}>
                                        <img src="/closed_eye.svg"
                                             class="absolute w-10 h-10 duration-250 opacity-100 group-hover:opacity-0"/>
                                        <img src="/accent_closed_eye.svg"
                                             class="absolute w-10 h-10 duration-250 opacity-0 group-hover:opacity-100"/>
                                    </div>
                                    <div
                                        class={"group bg-primary text-white absolute w-10 h-10 duration-250 " + (passVisible() ? "opacity-0" : "opacity-100")}>
                                        <img src="/eye.svg"
                                             class="absolute w-10 h-10 duration-250 opacity-100 group-hover:opacity-0"/>
                                        <img src="/accent_eye.svg"
                                             class="absolute w-10 h-10 duration-250 opacity-0 group-hover:opacity-100"/>
                                    </div>
                                </div>
                            </button>
                        </span>
                        <p class={((passError() != "" || pass() == "") ? "opacity-100" : "opacity-0") + " text-error text-base min-w-175 w-175 lg:w-3/5 mt-2 self-center"}>{passError()}</p>
                        <button class="self-center w-[45%] bg-secondary py-5 px-14 mt-18
                            rounded-[10px] text-center text-h3
                            duration-250 hover:bg-tertiary"
                                onClick={async () => {
                                    await openModel();
                                }}>Открыть
                        </button>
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
        </div>
    );
}