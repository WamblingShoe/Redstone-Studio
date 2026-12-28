# Redstone Studio · Continuación del trabajo

Objetivo de Ángel: construir en un mundo 3D sin capas y probar mecanismos trasladables a Minecraft Java, sin componentes inventados. Trabajo autorizado en WamblingShoe/Redstone-Studio con GitHub Pages sobre main. Rama de seguridad archive/aurora-4.1, commit 5dd03df475e6b9b76cc57c0c4cd1167e2fc4e605. No sobrescribir guardados antiguos redstone.v1 ni rs.projects.v1. No publicar recursos del juego. Referencia elegida Java 1.20.1 (3465). No asegurar paridad sin comprobar en el juego.

## Estado · taller Java

Rama java-workbench. Puntos 478386d, efe1e19, b912837 y 8e29ac4. Los cambios posteriores están en el historial Git. El taller sustituye el editor de capas. El archivo index.html carga sim.js, nbt.js, voxel.js y workbench.js. CSS en workbench.css. Versión de caché v5.

- sim.js implementa los estados, señales y eventos discretos. voxel.js proyecta y selecciona caras. nbt.js serializa e importa un subconjunto. workbench.js controla la edición 3D, historial, archivos, traducciones y ejemplos.
- Ejecutar node check.cjs y node ui-test.cjs en Redstone-Studio. Pasan pruebas internas de circuitos, caras, rebobinado, selección y doce recorridos gzip. Los escenarios están en sample(0)…sample(6).
- Revisar Pages tras actualizar main. Probar en Chrome la escalera, los pistones verticales y las descargas. Al continuar, comprobar HEAD remoto antes de editar. Guardar avances en java-workbench y avanzar main sin forzar solo si ambas ramas contienen los cambios previos. La carpeta local puede no tener seguimiento de Git. Usar el conector de GitHub.
- Próxima prioridad: comparar con Java 1.20.1 real la escalera, bloqueo, comparador, torre y pistón con alimentación diagonal. Guardar estado y tick esperado frente al observado. Validar ambos formatos con lectores independientes, después con juego y mod. No se ha verificado la equivalencia exacta. Ver README para limitaciones.
- Tras las comparaciones: cola de notificaciones vecinales, prioridad de ticks, pistones en movimiento, inventarios y tolvas. Mantener el rechazo explícito de bloques no soportados.
