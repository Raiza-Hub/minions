"use client";

import { setWasmSource } from "@extend-ai/react-xlsx";

// Next.js Turbopack serves this asset more reliably from public/ than a ?url import.
setWasmSource("/duke_sheets_wasm_bg.wasm");
