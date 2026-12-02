---
title: Operaciones regulares y cierre
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, autómatas, lenguajes regulares]
summary: Si dos lenguajes son regulares, su unión, concatenación, estrella, complemento e intersección también lo son. Y se puede construir la máquina.
emoji: 🧪
requiere: [automatas-finitos]
---

## Explicado como a un niño

Tienes dos máquinas de juguete que funcionan. Si las combinas (pegas una detrás de otra, las pones en paralelo, haces que repitan…), ¿sigues teniendo una máquina que funciona?

Para los lenguajes regulares la respuesta es **sí**. Eso significa que están **cerrados** bajo esas operaciones: nunca te sales del club.

## La idea clave (Sipser, p. 44)

| Operación | Escritura | Qué cadenas contiene |
|---|---|---|
| Unión | `A ∪ B` | las que están en A **o** en B |
| Concatenación | `A ∘ B` | una de A seguida de una de B |
| Estrella | `A*` | cero o más cadenas de A pegadas |
| Complemento | `Ā` | todas las que **no** están en A |
| Intersección | `A ∩ B` | las que están en A **y** en B |

Ejemplo con `A = {a, b}` y `B = {c}`:
- `A ∪ B = {a, b, c}`
- `A ∘ B = {ac, bc}`
- `B*` = `{ε, c, cc, ccc, …}`

## La construcción producto

Para la intersección, corres **las dos máquinas a la vez**. Cada estado de la nueva máquina es un **par** `(p, q)`: dónde está la primera y dónde está la segunda.

`δ((p, q), a) = (δ₁(p, a), δ₂(q, a))`

Aceptas si las dos aceptan (intersección) o si al menos una acepta (unión).

## Minijuego: Machine Fusion (próximamente)

> [!IDEA] Machine Fusion
> Une dos autómatas para pasar una batería de pruebas.
> - Nivel 1: unión con un NFA y transiciones ε.
> - Nivel 2: intersección con la construcción producto.
> - Nivel 3: complemento. La trampa: en un NFA, intercambiar estados finales no funciona (ejercicio 1.14b).

## Ponte a prueba

```quiz
? Con A = {a, b} y B = {c}, ¿qué es A ∘ B?
- {a, b, c}
+ {ac, bc}
- {abc}
> Concatenar es pegar una cadena de A seguida de una de B.

? ¿Qué cadena está SIEMPRE en A*?
+ ε
- a
- La más larga de A
> La estrella incluye pegar cero cadenas, que da la cadena vacía.

? Si el DFA 1 tiene 3 estados y el DFA 2 tiene 4, ¿cuántos tiene el producto?
- 7
+ 12
- 81
> Un estado por cada par: 3 × 4 = 12.
```

## Repasa con tarjetas

```flashcards
¿Qué significa "cerrado bajo una operación"? :: Aplicarla a lenguajes regulares siempre da otro lenguaje regular.
¿Cómo complementas un DFA? :: Intercambias estados de aceptación y de rechazo.
¿Por qué no funciona eso en un NFA? :: Porque un NFA acepta si **algún** camino acepta; invertir no niega "algún".
Construcción producto :: Simular dos DFA a la vez con estados (p, q).
```

## Reto final

> [!FEYNMAN]
> ¿Cuántos estados tiene la máquina producto? (`|Q₁| × |Q₂|`) Explica por qué no basta con `|Q₁| + |Q₂|`.
