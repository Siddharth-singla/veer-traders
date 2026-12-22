import { hydrateRoot } from "react-dom/client";
import { View } from "./view";
import "../app/globals.css";
import "../app/owner/owner.css";
const state = JSON.parse(document.getElementById("data")!.textContent!);
hydrateRoot(document.getElementById("root")!, <View {...state} />);
