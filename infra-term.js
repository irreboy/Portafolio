export default [
 [
  "$ git commit -m \"feat: exportación de informes\"",
  "$ npm test",
  "  ✓ 400+ pruebas en verde",
  "$ npm run test:migrations",
  "  ✓ base temporal creada y migrada"
 ],
 [
  "$ docker build -t informes:1.8 .",
  "  ✓ imagen lista · 182 MB",
  "$ cat compose.production.yml",
  "  services: app · db · volumes"
 ],
 [
  "vcenter › cluster › esxi-02",
  "  vm: app-informes · Ubuntu 22.04",
  "  4 vCPU · 8 GB · 60 GB",
  "$ ssh -t deploy@vm  (vía VPN)"
 ],
 [
  "$ docker compose -f compose.production.yml up -d",
  "  ✓ db   healthy",
  "  ✓ app  started",
  "$ npm run migrate",
  "  ✓ 2 migraciones aplicadas"
 ],
 [
  "nginx › https://informes.empresa.cl",
  "  TLS ✓  · HSTS ✓",
  "$ curl -I https://informes…/health",
  "  HTTP/2 200"
 ],
 [
  "veeam › job: app-informes",
  "  ✓ backup incremental · 3 min",
  "$ pg_dump -Fc informes > informes.dump",
  "  ✓ dump verificado"
 ],
 [
  "$ pg_restore -d replica informes.dump",
  "  ✓ réplica aislada en :8086",
  "  correo saliente: desactivado",
  "  → listo para validar el cambio"
 ]
];
