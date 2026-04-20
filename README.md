# To-Do List App — Ionic + Angular

Aplicación móvil híbrida de lista de tareas construida con **Ionic** y **Angular**, con soporte para categorías controladas por un feature flag de Firebase Remote Config.

---

## Características

- Agregar, editar y eliminar tareas
- Marcar tareas como completadas
- Categorizar tareas (crear, editar, eliminar categorías)
- Asignar una categoría a cada tarea
- Filtrar tareas por categoría
- Feature flag (`enable_categories`) vía Firebase Remote Config para activar/desactivar el módulo de categorías
- Persistencia local con `localStorage`

---

## Requisitos previos

| Herramienta | Versión recomendada |
|-------------|-------------------|
| Node.js | >= 18.x |
| npm | >= 9.x |
| Ionic CLI | >= 7.x |
| Angular CLI | >= 17.x |
| Android Studio | Flamingo o superior |
| Xcode | >= 15 (solo macOS) |
| Cordova | >= 12.x |

---

## Instalación y ejecución en web

```bash
# 1. Clonar el repositorio
git clone https://github.com/Jualoz/ToDoList.git
cd ToDoList

# 2. Instalar dependencias
npm install

# 3. Ejecutar en el navegador
ionic serve
```

La app estará disponible en `http://localhost:8100`.

---

## Configuración de Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
2. Agrega una app web al proyecto y copia la configuración.
3. En el archivo `src/environments/environment.ts`, reemplaza los valores con los de tu proyecto:

```typescript
export const environment = {
  production: false,
  firebaseConfig: {
    apiKey: "TU_API_KEY",
    authDomain: "TU_PROYECTO.firebaseapp.com",
    projectId: "TU_PROYECTO",
    appId: "TU_APP_ID"
  }
};
```

4. En Firebase Console, ve a **Remote Config** y crea el parámetro:
   - **Clave:** `enable_categories`
   - **Valor por defecto:** `false`
   - Publica los cambios.

### Demostración del feature flag

- Con `enable_categories = false`: La app solo muestra la lista de tareas sin opciones de categoría.
- Con `enable_categories = true`: Se habilita el panel de categorías, el selector de categoría al crear tareas y el filtro por categoría.

Para cambiar el valor, actualízalo en la consola de Firebase Remote Config y republica. La app lo refleja en el próximo ciclo de carga (`ionViewWillEnter`).

---

## Compilar para Android

```bash
# Agregar plataforma Android
cordova platform add android

# Compilar APK de debug
cordova build android

# Compilar APK de release
cordova build android --release
```

El APK generado se encuentra en:
```
platforms/android/app/build/outputs/apk/debug/app-debug.apk
```

> **Requisito:** Tener Android Studio instalado y la variable de entorno `ANDROID_HOME` configurada.

---

## Compilar para iOS (solo macOS)

```bash
# Agregar plataforma iOS
cordova platform add ios

# Compilar para iOS
cordova build ios
```

Luego abre el proyecto en Xcode:
```bash
open platforms/ios/ToDoList.xcworkspace
```

Desde Xcode, selecciona tu dispositivo o simulador y genera el archivo `.ipa` mediante **Product > Archive**.

> **Requisito:** Xcode instalado y una cuenta de desarrollador de Apple configurada.

---

## Optimizaciones de rendimiento aplicadas

- **Lazy loading** de módulos para reducir el bundle inicial.
- **TrackBy en listas** (`track task.id`, `track cat.id`) para evitar re-renders innecesarios en `@for`.
- **`filteredTasks` como getter** en lugar de recalcular en el template, reduciendo evaluaciones del ciclo de detección de cambios.
- **Desuscripción de observables** en `ionViewWillLeave` para evitar memory leaks.
- **`minimumFetchIntervalMillis`** en Remote Config configurado en 60 segundos para no hacer fetches excesivos en desarrollo.

---

## Estructura del proyecto

```
src/
├── app/
│   ├── home/
│   │   ├── home.page.ts
│   │   ├── home.page.html
│   │   └── home.page.scss
│   ├── models/
│   │   ├── task.ts
│   │   └── category.ts
│   ├── services/
│   │   ├── task.ts
│   │   ├── category.ts
│   │   └── feature-flag.ts
│   └── shared/
│       └── ionic.module.ts
└── environments/
    ├── environment.ts
    └── environment.prod.ts
```

---

## Preguntas de la prueba

### ¿Cuáles fueron los principales desafíos al implementar las nuevas funcionalidades?

El principal desafío fue integrar el feature flag de forma reactiva con RxJS, de modo que la UI respondiera en tiempo real al cambio del valor en Remote Config sin requerir recarga manual. También fue importante manejar correctamente el ciclo de vida de Ionic (`ionViewWillEnter` / `ionViewWillLeave`) para suscribirse y desuscribirse del observable sin generar memory leaks.

### ¿Qué técnicas de optimización de rendimiento aplicaste y por qué?

Se aplicaron `trackBy` equivalentes (`track task.id`) en los bucles de Angular 17 para evitar que el DOM se re-renderice completamente al modificar un solo elemento. El cálculo de `filteredTasks` se delegó a un getter puro para minimizar trabajo en el template. Además, la gestión de suscripciones evita que callbacks activos consuman memoria innecesariamente cuando el usuario abandona la vista.

### ¿Cómo aseguraste la calidad y mantenibilidad del código?

- Separación clara de responsabilidades: servicios independientes para tareas, categorías y feature flags.
- Uso de interfaces TypeScript (`Task`, `Category`) para tipar estrictamente los modelos.
- Componentes standalone con imports explícitos, facilitando el tree-shaking.
- Lógica de negocio encapsulada en servicios inyectables, manteniendo el componente liviano.

---

## Funcionalidades adicionales (plus)
 
Más allá de los requerimientos de la prueba, se implementaron las siguientes mejoras para enriquecer la experiencia de usuario:
 
### Fechas y agrupación de tareas
 
- Cada tarea puede tener una fecha de vencimiento opcional.
- Las tareas se agrupan automáticamente por día en la vista principal, ordenadas cronológicamente con las tareas sin fecha al final.
- Las etiquetas de fecha son contextuales: muestra **"Hoy"**, **"Mañana"** o la fecha formateada en `DD/MM/YYYY`.
- Los grupos con fechas vencidas se resaltan visualmente con color de advertencia.

### Navegación con modales nativos de Ionic
 
Todos los formularios de creación y edición se abren como **bottom sheets** (`ion-modal` con breakpoints), en lugar de formularios inline o `prompt()` del navegador. Esto da una experiencia más nativa y consistente en Android e iOS:
 
- **Nueva tarea** — sheet al 75% con título, fecha y categoría.
- **Editar tarea** — mismo sheet con los datos precargados.
- **Editar categoría** — sheet compacto al 40% solo con el nombre.
- **Selector de fecha** — sheet al 90% con `ion-datetime` (calendario visual nativo de Ionic), locale en español, con opción de confirmar o quitar la fecha.

### UX general
 
- Botón `+` en el header para agregar tareas, manteniendo la pantalla principal limpia.
- Estado vacío con ícono e instrucción cuando no hay tareas.
- Ícono `✕` inline para limpiar la fecha seleccionada sin abrir el calendario.

---

## Licencia

MIT