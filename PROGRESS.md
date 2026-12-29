# Redstone Studio · Continuación del trabajo

Objetivo de Ángel: construir en un mundo 3D sin capas y probar mecanismos trasladables a Minecraft Java, sin componentes inventados. Trabajo autorizado en WamblingShoe/Redstone-Studio con GitHub Pages sobre main. Rama de seguridad archive/aurora-4.1, commit 5dd03df475e6b9b76cc57c0c4cd1167e2fc4e605. No sobrescribir guardados antiguos redstone.v1 ni rs.projects.v1. No publicar recursos del juego. El perfil predeterminado ahora es Java 26.4.1 (5141). No asegurar paridad sin comprobar en el juego.

## Studio 13.1 · cargas de prueba

Studio 13 publicado en fbb77f4 y probado en Chrome. El informe mostró T+669 sin pérdidas y se revisó el borrador de receta. Caudal ahora ofrece Probar otra carga en cualquier diseño con un inventario compatible. Se sustituye un único inventario en la copia de trabajo. Los cofres dobles y fabricadores quedan fuera de esta sustitución. En el ejemplo 19, probar 80, 81 o 243 pepitas de oro y 162 de hierro. Las pruebas cubren también 82 pepitas y comprueban los sobrantes. La cronología ajusta el ancho y la altura de las tarjetas. Los resultados son del simulador.

## Studio 13 · fabricación automática

Base c2231bb. Ejemplo 19 en ?build=19&java=26.4.1 y en Módulos. Abrir Caudal y ejecutar con la palanca inicial y 720 ticks. Se esperan nueve lingotes y un bloque almacenado. La tolva intermedia separa los dos fabricadores para evitar activaciones cruzadas. Último lingote T+655 y bloque T+669 en la simulación. A y B abren la cuadrícula editable. Dos fabricadores auxiliares con máscara 511 sirven de referencia de señal 9. El autoguardado se activa con los cambios estructurales. Usar Ensayar para editar de forma temporal.

sim.js incluye 59 reglas con hasta 73 tipos de objeto. Conservar los índices del inventario y los primeros 28 IDs históricos. lab.js registra ingredientes, producción y expulsiones. bench.js contiene el editor, la vista en vivo y el informe. nbt.js maneja orientación y disabled_slots. Reprobar con las cinco suites indicadas abajo y comprobar en Chrome la vista del ejemplo, las recetas y Caudal. El perfil 26.4.1 cuenta ahora con 412 tipos de taller de soporte desigual, 893 maquetas y 6 estados técnicos. Falta comparar con Java real, gestionar entidades expulsadas, variantes de recetas y más máquinas.

## Studio 12.1 · módulos y ensayos

Base publicada 24edaae. Prueba en Chrome de Caudal a 400 ticks, galería y plano. Se incorpora Ensayar con copia temporal y restauración en memoria, protección del autoguardado al accionar los ejemplos, reinicio, Módulos con nueve plantillas, resumen de destinos, plano compacto con origen real y base, tabla legible y ahorro de trabajo en reposo. Se han añadido soportes de losa y escalera, losas dobles, paneles y barras. En el perfil 26.4.1 hay 411 tipos de taller de alcance desigual, 894 maquetas y 6 entradas técnicas.

Pruebas locales con Node 24 en la raíz del proyecto. Ejecutar node check.cjs, node catalog-test.cjs, node mechanics-test.cjs, node transfer-test.cjs y node ui-test.cjs. Esta última compara 17 ejemplos paso a paso, ensayos, inserción de módulos y reposo con DOM simulado. transfer-test cubre 208 variantes de losa y escalera y tres formatos binarios. No hay verificación con un cliente Java. Mantener el límite de 32 × 24 × 32 mientras key use la codificación actual. Pendientes los modelos no simulados, mecánicas por versión y validar los diseños en Java.

## Studio 12 · integración

Punto intermedio 4160498. Caudal usa un worker sobre una copia y mide flujos por inventario, ruta y objeto. Cofres dobles con dos mitades de 27, señal compartida y rutas de tolva. Clasificador triple por defecto para perfiles compatibles sin guardado. Probar con 450 ticks y palanca accionada dentro de Caudal. Salidas previstas 8, 7, 6 y 5. transfer-test.cjs verifica los 16 estados del contador y del medidor, ciclos de puerta, conservación, archivos y cofres dobles. Límites y controles en README.

## Studio 12 · primer punto de control

bench.js añade galería con miniaturas 3D, plano persistente por coordenada, inspección sin activar, trazado con un solo deshacer, cambios entre ticks y vista de flujo. Ejemplos 15–18 para clasificador triple, contador, puerta y medidor. nbt.js añade Sponge v2/v3 (exporta v3), varias regiones de Litematica, propiedades y validación. Ejecutar node transfer-test.cjs además de las cuatro suites anteriores. Pendiente comprobar la publicación y los ejemplos reales en Java.

## Studio 11 · materiales y familias de bloques

Punto intermedio 665bc48 y cambios posteriores en Git. La caché de página es v11.1. Tras revisar los ejemplos en Chrome se ajustó el espacio del texto en el inventario y se modificaron los raíles y cofres. El paquete Cobalto contiene doce PNG originales para probar el lector en el navegador. En 26.4.1 hay 279 tipos de taller con soporte parcial, 1.026 maquetas y seis estados técnicos. Conservar coreKinds para los guardados originales y extraKind para los ID de texto. Las puertas nuevas usan n=2 y n=3 para las dos mitades. Los usuarios de puertas antiguas de una celda deben recolocarlas. El campo edges conserva la detección de flancos y el retraso de los soltadores. Los ejemplos 13 y 14 permiten comprobar el cofre, puerta, placa, compostador y raíles.

Pruebas locales superadas con Node 24. Ejecutar node mechanics-test.cjs, node ui-test.cjs, node check.cjs y node catalog-test.cjs. Incluyen pruebas del archivo ZIP con decodificador simulado, ciclos de guardado y lectura, circuitos de ejemplo, transferencias y dibujos sobre canvas simulado. No confundir con verificar las mecánicas dentro de Java. textures.js lee PNG locales del usuario sin enviar ni ejecutar el archivo. Falta probar paquetes reales, modelos con caras especiales e imágenes animadas. Faltan fluidos, entidades, dispensación física, raíles curvos, cofres dobles, recetas y otras mecánicas. Próximo paso recomendado, contrastar los ejemplos con un mundo de pruebas y añadir pruebas de cada nueva familia antes de cambiar su categoría.

## Studio 10 · catálogo Java

Checkpoint 245790b de datos en java-workbench. registry.js almacena 936 entradas del manifiesto hasta 26.4.1, 125 paletas y 1.524 ID distintos. La última versión tiene 1.311 entradas. 482 perfiles usan listas directas y 454 son reconstrucciones marcadas ≈. Fuentes, exclusiones experimentales y alcance en README. La versión cambia el catálogo y el DataVersion. La simulación sigue siendo compartida. Los 26 tipos originales conservan los índices JSON. Los nuevos guardan su identificador de texto. Los estados técnicos se consultan en el catálogo. Las maquetas carecen de mecánicas específicas y usan estados predeterminados en NBT.

Pruebas locales con Node 24. node catalog-test.cjs recorre los 936 perfiles y comprueba 18 cambios históricos, el guardado de maquetas y ejemplos por paleta. node check.cjs incluye 120 transferencias comprimidas internas. node ui-test.cjs comprueba el catálogo, búsqueda exacta, colocación, perfiles antiguos y worker. Falta contraste dentro del juego.

Siguiente tarea de datos. Sustituir perfiles aproximados por registros verificables, priorizando 1.12.2 y anteriores, variantes por metadatos, snapshots de 1.13 y versiones especiales. Conservar la marca ≈ donde falten datos. Ampliar soporte de estados, inventarios y mecanismos antes de afirmar equivalencia. Revisar la cabecera del manifiesto en cada actualización. Mantener el orden de coreKinds y comprobar la migración JSON.

## Estado · taller Java

Rama java-workbench. Puntos 478386d, efe1e19, b912837 y 8e29ac4. Los cambios posteriores están en el historial Git. El taller sustituye el editor de capas. El archivo index.html carga registry.js, catalog.js, sim.js, nbt.js, voxel.js y workbench.js. CSS en workbench.css. Versión de caché v10.

- sim.js implementa los estados, señales y eventos discretos. voxel.js proyecta y selecciona caras. nbt.js serializa e importa un subconjunto. workbench.js controla la edición 3D, historial, archivos, traducciones y ejemplos.
- Ejecutar node check.cjs y node ui-test.cjs en Redstone-Studio. Pasan pruebas internas de circuitos, caras, rebobinado, selección y doce recorridos gzip. Los escenarios están en sample(0)…sample(6).
## Verificación del 28 de diciembre de 2026

El código dcad907f01293172e86cf6fdbf26298ee130deef se publicó en main y java-workbench. GitHub Pages terminó correctamente en la ejecución 52305308567. En Chrome se vieron las señales cambiando en la escalera de 148 piezas, el elevador doble de 16 piezas y el diálogo de exportación. Las dos pruebas Node pasan. Un lector independiente en Python comparó la escalera exportada en ambos formatos, con base de piedra, 19 × 6 × 7, 281 posiciones ocupadas y 25 estados en la paleta. Falta comprobar la descarga y la carga en el juego y en Litematica.

## Segunda sesión del 28 de diciembre · v6

Base 8b158f1. La demo ?build=5 guía el ciclo de palanca y piedra lateral. sim.js distingue alimentación y extensión. Cada pistón compara sus seis vecinos y conserva un evento ordenado si debe actuar. El estado de espera se conserva en JSON. Las instantáneas de la línea temporal incluyen el orden de programación. Los diodos comparten prioridades y se reevalúan las entradas entre eventos del mismo tick. Es una aproximación. Cambios transitorios, notificaciones indirectas, orden de vecinos y colisiones aún pueden divergir.

Pasan node check.cjs y node ui-test.cjs con carga en espera, ciclos de extensión y retracción, cambios lejanos, bloqueo simultáneo en ambos órdenes y rebobinado de la demo. Falta contraste real en Java 1.20.1. Primera comparación reproducible en ?build=5 con pistón hacia el este en (0,0,0), piedra delante, piedra en (0,2,0), palanca encima. Esperar 5 ticks entre acciones. Encender, poner piedra en (0,0,1), apagar, quitar esa piedra. El simulador espera extensión 0,1,1,0 respectivamente. Registrar lo observado en el juego por separado.

## Tercera sesión · v7 · 28 de diciembre

Base 9b0cda2, primer punto 3e78613. Los perfiles de Java afectan al catálogo, las demos, el formato de los objetos y los metadatos de estructuras. La física común sigue siendo aproximada. El selector conserva los bloques y rechaza cambios incompatibles. Las versiones son 1.20.1, 1.21.11, 26.2 y 26.4.1. Los proyectos sin versión conservan 1.20.1. La versión más reciente está fijada explícitamente en sim.js, sin actualizaciones automáticas. Revisar las publicaciones de Mojang antes de añadir otro perfil.

Probar ?build=8&java=26.4.1 para tolvas y ?build=9&java=26.4.1 para la bombilla. Se simulan cantidades de piedra sin atributos, se reagrupan las pilas y solo se leen los cuatro DataVersion declarados. Pasan las pruebas de cambio de perfil, migración, transferencia, temporización, bloqueo, lectura del comparador, memoria y 20 recorridos comprimidos. La importación en Minecraft y Litematica sigue sin comprobarse. Los perfiles nuevos no implican validación de toda la física de cada versión.

## Cuarta sesión · v8 · 28 de diciembre

Base 6084750. Punto intermedio 339897d. Abrir ?build=10&java=26.4.1 y pulsar Iniciar entrada. El clasificador usa bloques normales. El filtro conserva 41 lingotes y cuatro palos. La tolva de extracción empieza y termina con un lingote. El barril recibe 12 de hierro y el descarte 5 de oro y 3 diamantes. No meter palos en la entrada. El segundo soporte sobre la antorcha de pared es cristal para evitar realimentación. El inspector permite editar 5 o 27 ranuras en un borrador, con 16 objetos apilables a 64, sin componentes personalizados. Los archivos antiguos de piedra se convierten al abrirlos. Los pistones interpolan visualmente durante dos ticks y se puede rebobinar hasta el movimiento. La ocupación lógica aún se adelanta.

Pasan node check.cjs y node ui-test.cjs con conservación por tipo cada tick, cuatro perfiles, 28 recorridos comprimidos, ranuras dispersas y movimiento. Falta comparar el clasificador exportado con un mundo real. También pasa la prueba de salida llena, desbordamiento de 25 unidades y recuperación automática. El siguiente paso es comprobar orden de transferencia en cadenas y excepciones de objetos con límites 16 y 1. Medir efectos de bloques en movimiento sobre observadores.

## Quinta sesión · v9 · Laboratorio

Base c1bce8a. Puntos 8919c28 y c911c98. Trece archivos activos. lab.js contiene cálculos y operaciones por volumen. runner.js ejecuta las pruebas aisladas. tools.js añade los seis paneles, buscador, cámara e historial de hasta 12 autoguardados anteriores. Referencia Java 26.4.1. Los 28 objetos conservan identificadores antiguos y usan tamaños de pila 64, 16 o 1. Pruebas de orden de tolvas en ambos sentidos.

Control de aceptación en ?build=11&java=26.4.1. En Pruebas, seleccionar lámpara, introducir 0001 y esperar cuatro aciertos. La tabla mide tras un intervalo fijo y no garantiza estabilidad. La respuesta a pulsos trabaja sin modificar el original. ?build=12 compara pilas. Edición 3D permite rellenar, crear contorno, sustituir y repetir con comprobación previa. No omitir los tres scripts nuevos al publicar. Ejecutar node check.cjs y node ui-test.cjs. El segundo comprueba también el worker y las operaciones en lote. Mantener todos los archivos del árbol remoto y avanzar sin forzar.

Pendiente de contrastar en el juego. Siguientes mejoras sugeridas: diferencias físicas entre versiones, inventarios con componentes personalizados, ocupación real de pistones, validación de circuitos secuenciales y ensayos guardados.

## Cómo retomar

1. Comprobar el último commit de main y java-workbench en GitHub. Trabajar desde la versión remota actualizada. La carpeta local puede contener archivos antiguos de Aurora sin seguimiento. Ignorar engine.js, studio.js, style.css, test.js y workbench.html. Ejecutar node check.cjs y node ui-test.cjs.
2. Probar primero los dos archivos exportados en Java 26.4.1 y Litematica. Comparar en un mundo creativo de Java 1.20.1 la escalera, bloqueo, comparador, torre y pistón con alimentación diagonal. Registrar el estado por tick frente al simulador. Ver README para los límites. Si no se dispone del juego, avanzar con las pruebas de pistones en movimiento y marcar la comparación como pendiente.
3. Ampliar las notificaciones indirectas y la prioridad de ticks. Mejorar la ocupación durante el movimiento y la temporización de cadenas de tolvas. Mantener el rechazo explícito de bloques no soportados.
4. Guardar avances en java-workbench y actualizar main sin forzar solo si ambas ramas contienen los cambios previos. Actualizar este documento con resultados y siguiente prueba.
