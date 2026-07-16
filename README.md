# UrnaProb — Simulador de probabilidades

## Integrantes

- Carlos Sosa 
- Enzo Areco 
- Oscar Galeano 
- Alex Espinoza 

## Objetivo

Simular extracciones de una urna con bolas de diferentes colores y comparar la probabilidad teórica de un evento con la probabilidad experimental obtenida mediante múltiples repeticiones.

El evento principal estudiado es:

> Obtener al menos una bola del color seleccionado en una cantidad determinada de extracciones.

## Funcionalidades

- Configuración de bolas rojas, azules, verdes y amarillas.
- Animación secuencial de una o varias bolas saliendo de la urna.
- Demostración visual diferente para extracciones con y sin reposición.
- Extracciones con reposición y sin reposición.
- Selección del color del evento.
- Configuración de extracciones por experimento.
- Ejecución de hasta 100.000 simulaciones.
- Cálculo de probabilidad teórica.
- Cálculo de probabilidad experimental.
- Cálculo de diferencia absoluta.
- Gráfico dinámico de frecuencias.
- Historial de los primeros diez experimentos.
- Diseño adaptable para computadoras, tablets y celulares.
- Validación de datos ingresados.

## Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript
- Canvas API
- Git y GitHub/GitLab

## Estructura del proyecto

```text
urna-probabilidades/
├── index.html
├── styles.css
├── script.js
├── README.md
├── capturas/
└── docs/
    ├── monografia-guia.md
    └── exposicion-guia.md
```
## Conceptos probabilísticos aplicados

### Una extracción

Si hay `K` bolas del color elegido y `N` bolas en total:

```text
P(color elegido) = K / N
```

### Varias extracciones con reposición

La probabilidad de obtener al menos una bola del color elegido en `n` extracciones es:

```text
P(al menos una) = 1 - ((N - K) / N)^n
```

### Varias extracciones sin reposición

Se utiliza el complemento del evento y combinaciones:

```text
P(al menos una) = 1 - C(N - K, n) / C(N, n)
```


```markdown
![Pantalla principal](capturas/pantalla-principal.png)
![Resultados](capturas/resultados.png)
```

## Despliegue

Enlace de la aplicación:

```text
Agregar aquí el enlace de GitHub Pages, GitLab Pages o Netlify.
```