---
title: La máquina de Turing
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, máquina de turing, computabilidad]
summary: Una cinta infinita, un cabezal que lee y escribe, y una tabla de reglas. Con eso se puede calcular todo lo que calcula tu computadora.
emoji: 🤖
destacado: true
requiere: [automatas-de-pila]
---

## Explicado como a un niño

Un robot camina sobre una cinta de papel infinita, dividida en casillas. En cada paso:

1. Lee la casilla donde está.
2. Según su estado y lo que leyó, **escribe** algo, se **mueve** a la izquierda o a la derecha y **cambia** de estado.

Puede leer, borrar, volver atrás… A diferencia del DFA, puede **releer** y **reescribir**.

==Una máquina de Turing puede aceptar, rechazar… o no detenerse nunca.==

## La idea clave (Sipser, p. 165)

Una máquina de Turing es una 7-tupla: estados, alfabeto de entrada, alfabeto de la cinta (con el blanco), transiciones, estado inicial, estado de aceptación y estado de rechazo.

| Concepto | Significado |
|---|---|
| **Reconocer** un lenguaje | acepta lo que pertenece; con lo demás puede rechazar **o ciclar** |
| **Decidir** un lenguaje | acepta lo que pertenece y rechaza lo demás: **siempre se detiene** |

## Actividad: sumar 1 a un binario

```pasos
# Máquina que suma 1 (el cabezal empieza en el último bit)
Si leo 1: escribo 0 y me muevo a la izquierda (llevo 1).
Si leo 0: escribo 1 y acepto.
Si leo blanco (me pasé del inicio): escribo 1 y acepto.
```

Prueba con `1011` (= 11): `1011 → 1010 → 1000 → 1100` = 12. ✔

Aquí puedes verlo en marcha. En esta versión el cabezal empieza en el **primer** bit, así que antes tiene que ir hasta el final:

```turing
cadena: 1011
inicio: q0
aceptar: qa
q0 0 → q0 0 R
q0 1 → q0 1 R
q0 _ → q1 _ L
q1 1 → q1 0 L
q1 0 → qa 1 R
q1 _ → qa 1 R
```

## Minijuego: Tape Robot

Programa un robot con el menor número de estados posible. Si falla con alguna cadena, la verás paso a paso en la cinta.

```tape-robot
```

> [!IDEA] Extra: el castor afanoso
> ¿Qué máquina de 2 estados escribe más unos antes de detenerse, empezando con la cinta en blanco? Pruébalo en la actividad de arriba (la respuesta es 4 unos).

## Ponte a prueba

```quiz
? ¿Qué puede hacer una máquina de Turing que un DFA no?
+ Escribir en la cinta y moverse en ambos sentidos
- Leer símbolos
- Tener estados de aceptación
> Releer y reescribir es lo que le da su poder.

? ¿Cuál es la diferencia entre reconocer y decidir?
- Ninguna
+ Decidir exige que la máquina siempre se detenga
- Reconocer exige que la máquina siempre se detenga
> Un reconocedor puede ciclar para siempre con las cadenas que no pertenecen.

? ¿Cuántos resultados posibles tiene una ejecución?
- 2: aceptar o rechazar
+ 3: aceptar, rechazar o ciclar
> Ciclar (no detenerse nunca) es el tercer resultado.
```

## Repasa con tarjetas

```flashcards
¿Qué es una máquina de Turing? :: Un autómata con cinta infinita que puede leer, escribir y moverse en ambos sentidos.
Reconocer :: Aceptar exactamente las cadenas del lenguaje (puede ciclar con las demás).
Decidir :: Reconocer y además detenerse siempre.
¿Qué es el castor afanoso? :: La máquina de n estados que escribe más unos antes de detenerse.
```

## Reto final

> [!FEYNMAN]
> En un simulador ponemos un límite de pasos para que la página no se congele. Pero ese límite no detecta todos los ciclos infinitos. ¿Por qué no se puede hacer mejor? Lo verás en *El programa que no puede existir*.
