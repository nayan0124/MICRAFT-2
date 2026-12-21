// Browser-only entry for the standalone build. It never imports the API client.
import React from "react";
import {createRoot} from "react-dom/client";
import Preview from "./Preview";

createRoot(document.getElementById("micraft")!).render(<Preview/>);
