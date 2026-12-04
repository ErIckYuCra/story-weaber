import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdfkit lee sus archivos .afm de métricas de fuente desde disco en tiempo
  // de ejecución usando rutas relativas a su propio módulo — si Turbopack lo
  // empaqueta, esas rutas dejan de existir (ENOENT). Al marcarlo externo se
  // carga con el `require` nativo de Node, preservando su ubicación real.
  serverExternalPackages: ["pdfkit"],
};

export default nextConfig;
