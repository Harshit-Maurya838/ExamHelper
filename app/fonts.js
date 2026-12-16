import { Archivo, Kalam, Tinos } from "next/font/google";

// next/font downloads these at build time and serves them from this app, so pages keep working offline.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-display" });
const tinos = Tinos({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-print" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-pen" });

export const fontVars = `${archivo.variable} ${tinos.variable} ${kalam.variable}`;
