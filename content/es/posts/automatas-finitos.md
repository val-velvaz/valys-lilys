---
title: "Autómatas finitos: máquinas con poca memoria"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, autómatas, dfa]
summary: Un DFA solo recuerda en qué cuarto está. Con eso basta para decidir muchísimas cosas, como si un número binario es múltiplo de 3.
emoji: 🚪
destacado: true
requiere: [grafos]
---

## Explicado como a un niño

Estás en una casa con varios cuartos. Cada puerta tiene una letra pintada. Te dan una tira de papel con letras, por ejemplo `0110`, y por cada letra cruzas la puerta que la tiene.

Cuando se acaba la tira, miras: ¿estás en un cuarto con una estrella? Entonces la palabra **se acepta**.

==La única memoria de la máquina es el cuarto donde está. No recuerda el camino.==

## La idea clave (Sipser, p. 31)

Un **DFA** (autómata finito determinista) es una 5-tupla `(Q, Σ, δ, q₀, F)`:

| Pieza | Qué es | En la casa |
|---|---|---|
| `Q` | conjunto finito de estados | los cuartos |
| `Σ` | alfabeto | las letras de las puertas |
| `δ` | función de transición | qué puerta sale de cada cuarto con cada letra |
| `q₀` | estado inicial | donde empiezas |
| `F` | estados de aceptación | cuartos con estrella |

**Determinista** significa que, para cada cuarto y cada letra, hay **exactamente una** puerta.

## Ejemplo: ¿el binario es múltiplo de 3?

Tres estados bastan, uno por cada residuo (0, 1, 2). Leer un bit `b` cambia el residuo `r` a `(2r + b) mod 3`:

| Estado | lee 0 | lee 1 |
|---|---|---|
| **r0** (inicio, acepta) | r0 | r1 |
| r1 | r2 | r0 |
| r2 | r1 | r2 |

Prueba con `110` (= 6): r0 → r1 → r0 → r0. Acaba en r0: ¡aceptado!

```pasos
# Recorre 1001 (= 9) en el DFA de múltiplos de 3
Empiezo en r0
Leo 1 → voy a r1
Leo 0 → voy a r2
Leo 0 → voy a r1
Leo 1 → voy a r0 y acepto
```

## Actividad: recorre el autómata

Escribe una cadena y pulsa **recorrer**: el diagrama, la cinta y la tabla avanzan juntos, símbolo por símbolo. Puedes arrastrar los estados para ordenar el dibujo. En «editar el autómata» puedes cambiar las flechas y ver cómo cambian el diagrama y la tabla.

```automata
cadena: 1001
editable: sí
tipo: dfa
alfabeto: 0 1
inicio: r0
finales: r0
r0 0 r0
r0 1 r1
r1 0 r2
r1 1 r0
r2 0 r1
r2 1 r2
```

## Minijuego: DFA Escape

Cada cuarto es un estado y cada puerta un símbolo. Tres niveles: salir, salir por el camino más corto y, en la «cerrajería», construir tú el DFA.

```dfa-escape
```

## Ponte a prueba

```quiz
? ¿Qué recuerda un DFA mientras lee?
- Toda la cadena leída
+ Solo el estado actual
- Los últimos dos símbolos
> Esa es justo la gracia: el estado resume todo lo que importa de lo ya leído.

? En un DFA con 4 estados y alfabeto {a, b}, ¿cuántas flechas hay en total?
- 4
+ 8
- 16
> Una por cada par (estado, símbolo): 4 × 2 = 8.

? En el DFA de múltiplos de 3, ¿dónde termina 111 (= 7)?
- r0
+ r1
- r2
> 7 mod 3 = 1, así que acaba en r1 y se rechaza.
```

## Repasa con tarjetas

```flashcards
¿Qué es un DFA? :: Una máquina con estados finitos que lee símbolo a símbolo y acepta si acaba en un estado final.
¿Qué significa determinista? :: Para cada estado y símbolo hay exactamente un estado siguiente.
¿Qué es δ? :: La función de transición: (estado, símbolo) → estado.
¿Cómo se halla la cadena aceptada más corta? :: Con búsqueda en anchura (BFS) desde el estado inicial.
```

## Reto final

> [!FEYNMAN]
> ¿Por qué bastan 3 estados para «binario divisible entre 3»? Explícalo sin usar la palabra "módulo". (Pista: cada estado es un residuo.)
