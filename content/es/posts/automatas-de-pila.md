---
title: Autómatas de pila
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, autómatas, pila]
summary: Un NFA con una pila de platos ilimitada. Gracias a ella puede contar, y reconoce exactamente los lenguajes libres de contexto.
emoji: 🥞
requiere: [gramaticas-libres-de-contexto, no-determinismo]
---

## Explicado como a un niño

Eres chef y tienes una torre de platos. Solo puedes tocar **el de arriba**: poner uno encima o quitar el de arriba.

Para comprobar `000111`: por cada `0` pones un plato; por cada `1` quitas uno. Si al final la torre está vacía justo cuando se acaba la palabra, ¡estaba equilibrada!

==La pila le da a la máquina una memoria infinita, pero solo puede mirar la parte de arriba.==

## La idea clave (Sipser, p. 111)

Un **autómata de pila** (PDA) es un NFA con una **pila ilimitada**. Cada transición depende del estado, del símbolo leído y de lo que hay arriba de la pila, y puede apilar o desapilar.

- Reconoce **exactamente** los lenguajes libres de contexto (los que generan las gramáticas).
- La versión **determinista** es **menos** poderosa: aquí el no determinismo sí importa.

La **configuración** en cada momento es: (estado, entrada restante, contenido de la pila).

```pasos
# PDA para 0ⁿ1ⁿ leyendo 0011
Apilo el marcador de fondo $
Leo 0 → apilo 0 (pila: 0 $)
Leo 0 → apilo 0 (pila: 0 0 $)
Leo 1 → desapilo 0 (pila: 0 $)
Leo 1 → desapilo 0 (pila: $)
Veo $ y se acabó la entrada → acepto
```

## Actividad: mira la pila

El autómata de pila para `0ⁿ1ⁿ`. Pulsa **recorrer** y observa la configuración (estado, entrada restante, pila) en cada paso. Solo se puede tocar el plato de arriba.

```pila
cadena: 0011
inicio: q0
finales: q3
q0 ε ε → q1 $
q1 0 ε → q1 0
q1 1 0 → q2 ε
q2 1 0 → q2 ε
q2 ε $ → q3 ε
q1 ε $ → q3 ε
```

## Minijuego: Stack Chef

Eres el chef: escribe las reglas para apilar y retirar platos. Si una cadena falla, la verás paso a paso.

```stack-chef
```

## Ponte a prueba

```quiz
? ¿Qué parte de la pila puede ver un PDA?
- Toda la pila
+ Solo el símbolo de arriba
- Solo el fondo
> Como una torre de platos: solo tocas el de arriba.

? ¿Por qué wwᴿ necesita no determinismo?
+ Porque la máquina no sabe dónde está el centro y debe probar todas las opciones
- Porque la pila es demasiado pequeña
- Porque tiene dos alfabetos
> Un PDA no determinista "adivina" el centro explorando todas las ramas.

? ¿Qué reconocen los PDA?
- Los lenguajes regulares únicamente
+ Los lenguajes libres de contexto
- Todos los lenguajes
> Equivalen a las gramáticas libres de contexto.
```

## Repasa con tarjetas

```flashcards
¿Qué es un PDA? :: Un NFA con una pila ilimitada.
¿Qué es la configuración de un PDA? :: (estado, entrada restante, pila).
¿PDA determinista = PDA no determinista? :: No: el determinista es menos poderoso.
¿Para qué se usa el $? :: Para marcar el fondo de la pila y saber cuándo está vacía.
```

## Reto final

> [!FEYNMAN]
> ¿Por qué un DFA no puede reconocer `0ⁿ1ⁿ` y un autómata de pila sí? Explícalo con la palabra "contar".
