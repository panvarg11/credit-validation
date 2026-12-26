# Checklist de grabación y publicación

## Preparación

- [ ] Confirmar que la aplicación desplegada responde y que hay tiempo suficiente para grabar.
- [ ] Confirmar participación en cámara del único integrante: Mario Pantoja Vargas.
- [ ] Cerrar correo, consola de contraseñas, chats, notificaciones y ventanas no relacionadas.
- [ ] Elegir una resolución legible y ocultar marcadores/ventanas con información privada.
- [ ] Revisar que el navegador no tenga nombres, documentos ni registros reales.
- [ ] Preparar datos ficticios del guion y confirmar que el documento no esté duplicado; usar otro número sintético si hace falta.
- [ ] Revisar micrófono, nivel de entrada, ruido y encuadre; hacer una prueba de audio de 10 segundos.
- [ ] Abrir las pestañas necesarias: aplicación, Swagger y resumen de evidencias.

## AWS y aplicación

- [ ] Comprobar con el procedimiento autorizado que EC2 está encendida y los servicios Nginx, `credit-validation` y MySQL están disponibles.
- [ ] Abrir el túnel SSH desde el equipo local hacia `127.0.0.1:18080`; verificar que la terminal no muestre una ruta de clave privada.
- [ ] Abrir la aplicación en `http://127.0.0.1:18080` y comprobar Inicio, Registro, Listado y Detalle.
- [ ] Confirmar la carga de catálogos y que no haya errores visibles.
- [ ] Preparar una validación incorrecta (menor de edad) y una creación/edición CRUD exitosa con datos ficticios.
- [ ] Tener Swagger listo en el mismo túnel, sin enviar cambios de producción durante la narración.
- [ ] Tener a mano capturas/artefactos de servicios, puertos y persistencia con información de infraestructura omitida.
- [ ] Si se muestra la consola AWS, usar solo una captura previamente anonimizadora; ocultar cuenta, IDs, IP, correo, método de pago y nombres de recursos.

## Grabación

- [ ] Seguir [VIDEO_SCRIPT.md](VIDEO_SCRIPT.md) con marcas de tiempo.
- [ ] Mostrar el estado inválido sin guardar ese registro.
- [ ] Mostrar alta y edición real; verificar que la actualización se refleja tras volver a consultar.
- [ ] Mostrar evidencia real de ejecución AWS y explicar el acceso por túnel.
- [ ] Resumir conteos sin sumar ejecuciones repetidas como casos adicionales.
- [ ] No mostrar credenciales, clave SSH, secretos, datos personales, direcciones públicas ni consola de billing sin anonimizar.
- [ ] Mantener duración total en cinco minutos o menos.
- [ ] Escuchar la grabación completa y revisar legibilidad de texto, audio, cortes y que no aparezcan datos sensibles.
- [ ] Al terminar, retirar datos sintéticos creados si el entorno de demostración queda activo.

## Publicación y verificación

- [ ] Publicar el video en YouTube como público o no listado según instrucción académica.
- [ ] No publicar el video automáticamente desde este repositorio.
- [ ] Copiar la URL después de publicar y abrirla en una ventana privada para confirmar acceso.
- [ ] Compartir la URL con el canal de entrega del curso.
- [ ] Registrar en la documentación de seguimiento la URL y fecha solo después de verificarla.
- [ ] Entregar junto con el informe; el informe académico ya está completo y no depende del video.
