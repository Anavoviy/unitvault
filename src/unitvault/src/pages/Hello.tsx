import { A } from "@solidjs/router";
import { openUrl } from "@tauri-apps/plugin-opener";
import Container from "../ui/container.tsx";
import {onMount} from "solid-js";
import {invoke} from "@tauri-apps/api/core";

export default function Hello() {

  onMount(() => {
    invoke("clear");
  })

  return (
    <div class="flex flex-col min-w-screen w-screen min-h-screen h-screen bg-primary text-txtprimary">
      <Container class="flex flex-col">
        <header class="h-1/4 flex flex-col justify-center"> {/*Возможно и не стоит делать относительно... пойдет и жесткие отступы*/}
          <h1 class="flex justify-center items-center">
            <svg class="mr-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="60" height="60" role="img" aria-label="UnitVault — Shield Candles"><path d="M50 14 L82 26 V52 C82 72 66 82 50 88 C34 82 18 72 18 52 V26 Z" fill="#3b82f6" fill-opacity="0.07" stroke="#3b82f6" stroke-width="2.5" stroke-opacity="1" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <line x1="35" y1="53" x2="35" y2="71" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="31" y="56" width="8" height="12" rx="1.5" fill="#ffffff" fill-opacity="0.35"/>
            <line x1="48" y1="45" x2="48" y2="71" stroke="#10b981" stroke-width="1.5" stroke-opacity="0.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="44" y="49" width="8" height="18" rx="1.5" fill="#10b981" fill-opacity="0.7"/>
            <line x1="61" y1="37" x2="61" y2="71" stroke="#10b981" stroke-width="1.5" stroke-opacity="1" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="57" y="41" width="8" height="26" rx="1.5" fill="#10b981" fill-opacity="1"/></svg>
            Unit<span class="text-accent">Vault</span>
          </h1>
          <p class="mt-6 text-h3 text-center">
            Локальное моделирование юнит-экономики
          </p>
        </header>
        <main class="h-1/2 flex flex-col justify-between"> {/*Возможно и не стоит делать относительно... пойдет и жесткие отступы*/}
          <div class="mt-14 w-full flex justify-between">
            <A href="/open"
             class="w-[45%] bg-secondary py-5 px-14 rounded-[10px] text-center text-h3 duration-250 hover:bg-tertiary">
              📁 Открыть модель
              <p class="text-body text-center">Загрузить существующую модель</p>
            </A>
            <A href="/create"
             class="w-[45%] bg-secondary py-5 px-14 rounded-[10px] text-center text-h3 duration-250 hover:bg-tertiary">
              ✨ Создать новую модель
              <p class="text-body text-center">Начать с чистого листа</p>
            </A>
          </div>

          <div class="mt-10 mx-30">
            <h3 class="text-center">Недавние модели:</h3>
            <div class="rounded-[10px] bg-secondary mt-5 p-4 flex justify-center gap-5">
              <A href="/create"
                class="bg-tertiary rounded-lg py-6 px-6 min-w-40 duration-250 hover:bg-elevated">
                <h4 class="text-center text-h3 font-medium">Создать</h4>
                <img src="/plus.png" class="w-7 h-7 mx-auto mt-2.5"/>
              </A>
            </div>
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