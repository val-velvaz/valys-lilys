---
title: "Big-O: cuánto cuesta calcular"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, complejidad, algoritmos]
summary: La notación O mide cómo crece el trabajo cuando crece la entrada. Importa la forma de la curva, no las constantes.
emoji: 🏎️
requiere: [que-es-un-algoritmo]
---

## Explicado como a un niño

Buscas un nombre en una lista de 1 000 personas.

- **Uno por uno:** en el peor caso miras 1 000 nombres.
- **En una lista ordenada, abriendo por la mitad** (búsqueda binaria): unas 10 miradas.

Si la lista crece a un millón, la primera forma necesita un millón de miradas; la segunda, unas 20.

==Big-O no pregunta "¿cuánto tarda?", sino "¿cómo crece lo que tarda?".==

## La idea clave (Sipser, p. 276)

`f(n) = O(g(n))` si existen `c` y `n₀` tales que `f(n) ≤ c · g(n)` para todo `n ≥ n₀`.

En palabras: a partir de cierto tamaño, `f` nunca crece más rápido que `g` (salvo por una constante).

| Crecimiento | Ejemplo | Con n = 1 000 |
|---|---|---|
| `O(log n)` | búsqueda binaria | ~10 |
| `O(n)` | búsqueda lineal | 1 000 |
| `O(n log n)` | merge sort | ~10 000 |
| `O(n²)` | burbuja | 1 000 000 |

> [!NOTE]
> El **modelo** importa: una máquina de Turing de una cinta puede tardar el **cuadrado** de lo que tarda una de varias cintas.

```pasos
# Ordena de más lento a más rápido crecimiento
O(1)
O(log n)
O(n)
O(n log n)
O(n²)
O(2ⁿ)
```

## Minijuego: Algorithm Race (próximamente)

> [!IDEA] Algorithm Race
> Apuesta cuál gana antes de cada carrera.
> - Nivel 1: búsqueda lineal contra binaria.
> - Nivel 2: ordenamiento burbuja contra merge sort.
> - Nivel 3: entradas pequeñas donde el algoritmo asintóticamente peor gana por sus constantes.

## Ponte a prueba

```quiz
? ¿3n² + 100n es O(n²)?
+ Sí
- No, por el 100n
- Solo si n es pequeño
> Para n grande domina n²; las constantes y los términos menores no cuentan.

? ¿Cuántas comparaciones hace, como mucho, la búsqueda binaria en 1 024 elementos?
- 1 024
- 512
+ Unas 10
> log₂ 1 024 = 10.

? ¿Por qué se cuentan operaciones en vez de medir el tiempo?
+ Porque el tiempo real depende de la máquina y es ruidoso
- Porque es más rápido de programar
- Porque el tiempo no importa
> Contar pasos da un resultado estable y comparable.
```

## Repasa con tarjetas

```flashcards
Definición de O :: f(n) ≤ c·g(n) para todo n ≥ n₀.
¿Importan las constantes en Big-O? :: No: importa el crecimiento.
Búsqueda binaria :: O(log n)
Merge sort :: O(n log n)
```

## Reto final

> [!FEYNMAN]
> ¿A partir de qué `n` gana `n log n` sobre `0.01·n²`? Calcúlalo con una calculadora (usa log₂) y explica por qué, aunque al principio pierda, al final siempre gana.
