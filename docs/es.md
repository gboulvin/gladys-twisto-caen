# Twisto Caen

Próximas salidas de tranvía y autobús Twisto en Caen

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Twisto Caen** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** de la integración:

- **Nombre de la parada**: la parada tal como figura en los [datos abiertos de Twisto](https://data.twisto.fr/explore/dataset/horaires-tr/) (municipio, guion, parada), p. ej. `Caen-Rethel`. **Probar la parada** la comprueba.
- **Línea** (opcional): conservar solo una línea, p. ej. `T1`.
- **Umbral «salida inminente»**: minutos antes de la salida en que salta el disparador de escena (5 por defecto).
- **Intervalo de actualización**: segundos entre dos lecturas (120 por defecto, mínimo un minuto).

## Uso

En la pestaña Descubrimiento, añada el dispositivo **Twisto - <parada>**. Ofrece los minutos que faltan para la próxima salida y la siguiente, y un texto con la línea y el destino de la próxima. Los datos vienen del portal de datos abiertos gratuito de Twisto: sin cuenta ni clave de API, solo acceso a internet (nube). El servicio cubre Caen (Francia).

## Escenas y paneles

- **Disparador** _Salida inminente_: salta una vez por tranvía o autobús cuando baja del umbral; filtro por línea; variables `line`, `destination`, `stop`, `minutes`, `delay_minutes`.
- **Acción** _Obtener la próxima salida_: busca una parada (por defecto la configurada) y devuelve `found`, `minutes`, `line`, `destination`, `summary`.
- **Acción** _Actualizar las salidas_: lee ahora la parada configurada.
- **Widget** _Próximas salidas_: las cinco próximas salidas con su retraso (verde puntual, naranja o rojo con retraso) y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-twisto-caen/issues).
