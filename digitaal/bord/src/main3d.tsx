import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { Gridhuizen, Tafel3D } from "./drie/Tafel3D.tsx";
import "./stijl.css";
import "./drie/drie.css";

createRoot(document.getElementById("root")!).render(<App weergave={{ Tafel: Tafel3D, Gridhuizen }} />);
