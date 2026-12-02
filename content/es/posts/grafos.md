---
title: "Grafos: puntos y conexiones"
section: math
date: 2026-12-01
tags: [sipser, teoría de la computación, grafos]
summary: Un grafo son puntos unidos por líneas. Un autómata es un grafo con flechas etiquetadas, así que entender grafos es la mitad del camino.
emoji: 🕸️
requiere: [lenguajes-y-conjuntos]
---

## Explicado como a un niño

Dibuja a tus amigos como puntos. Si dos se conocen, únelos con una línea. Eso es un **grafo**.

Si la amistad no es mutua (tú sigues a alguien, pero esa persona no te sigue), usas **flechas**: es un grafo **dirigido**.

==Un autómata es un grafo dirigido donde cada flecha lleva una letra.==

## La idea clave (Sipser, p. 10)

Un grafo `G = (V, E)` tiene **nodos** `V` y **aristas** `E`.

| Concepto | Qué significa |
|---|---|
| Grado | cuántas aristas tocan un nodo |
| Camino | secuencia de nodos unidos por aristas |
| Ciclo | camino que vuelve al nodo inicial |
| Conexo | hay camino entre cualquier par de nodos |
| Árbol | grafo conexo **sin** ciclos |
| Dirigido | las aristas son flechas con sentido |

> [!TIP]
> Si sumas los grados de todos los nodos, siempre sale un número **par**: cada arista se cuenta dos veces, una por cada extremo.

## Minijuego: Impossible Party (próximamente)

> [!IDEA] Impossible Party
> Conecta a los invitados según la regla de cada nivel… o demuestra que no se puede.
> - Nivel 1: que todos tengan un número par de amistades (posible).
> - Nivel 2: que exactamente un invitado tenga un número impar (imposible: la suma de grados siempre es par).
> - Nivel 3: que todos tengan distinto número de amistades (imposible por el principio del palomar).

## Ponte a prueba

```quiz
? Un grafo tiene 4 aristas. ¿Cuánto suman los grados?
- 4
+ 8
- 16
> Cada arista suma 1 al grado de cada uno de sus dos extremos: 2 × 4 = 8.

? ¿Qué es un árbol?
+ Un grafo conexo sin ciclos
- Un grafo con un nodo raíz y muchos ciclos
- Cualquier grafo dirigido
> Conexo (todo está unido) y sin ciclos (no hay vueltas).

? ¿Puede una fiesta tener exactamente una persona con número impar de amistades?
- Sí, si es pequeña
+ No, nunca
- Solo si el grafo es dirigido
> La suma de grados es par, así que los nodos de grado impar siempre vienen en número par.
```

## Repasa con tarjetas

```flashcards
¿Qué es el grado de un nodo? :: Cuántas aristas lo tocan.
¿Qué es un ciclo? :: Un camino que vuelve a su punto de partida.
¿Por qué la suma de grados es par? :: Cada arista se cuenta dos veces (una por extremo).
¿Qué tiene que ver un grafo con un autómata? :: Un autómata es un grafo dirigido con flechas etiquetadas.
```

## Reto final

> [!FEYNMAN]
> Un DFA es un grafo dirigido donde cada nodo tiene exactamente `|Σ|` flechas salientes, una por símbolo. ¿Qué pasa si falta una? ¿Qué haría la máquina al leer ese símbolo?
