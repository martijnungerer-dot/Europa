import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { Begin3D } from "./drie/Begin3D.tsx";
import { isKaart, isOverzicht, kaartart, vraaghand, Voorraad } from "./drie/Kaart.tsx";
import { Gridhuizen, Tafel3D } from "./drie/Tafel3D.tsx";
import "./stijl.css";
import "./drie/drie.css";

createRoot(document.getElementById("root")!).render(<App weergave={{ Tafel: Tafel3D, Gridhuizen, Voorraad, Begin: Begin3D, isKaart, isOverzicht, kaartart, pakSchip: (blad, schip) => blad.drie!.pak(vraaghand(blad, schip)) }} />);
