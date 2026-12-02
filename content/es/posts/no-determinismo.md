---
title: "No determinismo: todos los caminos a la vez"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, autómatas, nfa]
summary: Un NFA no adivina por magia. Explora todos los caminos en paralelo, como si se clonara en cada bifurcación.
emoji: 👯
requiere: [automatas-finitos]
---

## Explicado como a un niño

Estás en un laberinto y llegas a una bifurcación. En vez de elegir, **te clonas**: un clon va por cada lado. Si un clon llega a un callejón sin salida, desaparece.

Al final, si **algún** clon está en la meta, ganas.

==Un NFA acepta si al menos un camino termina en un estado final.==

## La idea clave (Sipser, p. 47)

Un **NFA** (autómata finito no determinista) puede tener, para un estado y un símbolo:
- **varios** estados siguientes,
- **ninguno** (el clon muere),
- o transiciones **ε**, que se toman sin leer nada.

Para simularlo, sigues el **conjunto de estados activos** después de cada símbolo. El **cierre ε** de un conjunto añade todos los estados alcanzables solo con flechas ε.

> [!NOTE]
> No hay magia ni adivinación: una computadora real puede simular un NFA siguiendo el conjunto de estados activos.

## Actividad: sigue a los clones

NFA para "contiene `101`": el estado `s` se queda leyendo cualquier cosa, pero con un `1` también puede saltar a `a`; de `a` con `0` a `b`; de `b` con `1` a `f`, que acepta todo lo que siga.

Pulsa **recorrer** y mira cómo se encienden varios estados a la vez: cada estado encendido es un clon vivo.

```automata
cadena: 1101
tipo: nfa
alfabeto: 0 1
inicio: s
finales: f
s 0 s
s 1 s a
a 0 b
b 1 f
f 0 f
f 1 f
```

```pasos
# Estados activos al leer 1101
Inicio: {s}
Leo 1: {s, a}
Leo 1: {s, a}
Leo 0: {s, b}
Leo 1: {s, a, f} → algún clon llegó: acepto
```

## Minijuego: Clone Maze

Tras cada símbolo decides qué clones sobreviven. En el nivel 2 aparecen las flechas ε, y en el 3 diseñas tu propio NFA.

```clone-maze
```

## Ponte a prueba

```quiz
? ¿Cuándo acepta un NFA?
- Si todos los caminos acaban en estado final
+ Si al menos un camino acaba en estado final
- Si nunca se queda sin transiciones
> Basta con que un solo clon llegue a la meta.

? ¿Qué es una transición ε?
+ Un salto que no consume ningún símbolo
- Un salto que lee la cadena vacía al final
- Una transición que siempre rechaza
> Es como una puerta que se cruza gratis, sin gastar letra.

? ¿Qué pasa con un clon que no tiene flecha para el símbolo leído?
- Se queda en su estado
+ Desaparece
- Vuelve al inicio
> Sin transición, esa rama muere.
```

## Repasa con tarjetas

```flashcards
¿Qué es un NFA? :: Un autómata que puede tener varios, uno o ningún estado siguiente, y saltos ε.
¿Qué es el cierre ε? :: Todos los estados alcanzables usando solo flechas ε.
¿Cómo se simula un NFA? :: Llevando el conjunto de estados activos tras cada símbolo.
Analogía :: Clones que se multiplican en cada bifurcación y mueren en los callejones.
```

## Reto final

> [!FEYNMAN]
> Si el NFA parece más poderoso, ¿por qué reconoce exactamente los mismos lenguajes que el DFA? Piénsalo antes de leer la siguiente entrada: *De NFA a DFA*.
