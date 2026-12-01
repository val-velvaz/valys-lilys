---
title: Cómo se demuestra algo
section: math
date: 2026-12-01
tags: [sipser, teoría de la computación, demostraciones, feynman]
summary: Construcción, contradicción e inducción. Las tres herramientas que Sipser usa en todo el libro, explicadas sin miedo.
emoji: 🔍
requiere: [logica-booleana]
---

## Explicado como a un niño

Demostrar es convencer a alguien muy desconfiado, paso a paso, sin saltarte nada.

Hay tres trucos principales:

1. **Construcción:** "¿Dices que no existe? Mira, aquí lo tienes." Fabricas el objeto.
2. **Contradicción:** "Supongamos que tienes razón… entonces pasaría algo absurdo. Así que no tienes razón."
3. **Inducción:** "Funciona para el primer escalón, y si funciona para uno, funciona para el siguiente. Entonces funciona para toda la escalera."

## La idea clave (Sipser, p. 21)

| Tipo | Cuándo conviene | Ejemplo del libro |
|---|---|---|
| Construcción | para probar que algo **existe** | existen grafos 3-regulares |
| Contradicción | para probar que algo es **imposible** | √2 es irracional |
| Inducción | para probar algo **para todo n** | fórmulas sobre n |

> [!WARNING]
> Una inducción sin **caso base** no demuestra nada: es una escalera sin primer escalón.

## Actividad: arma la prueba de que √2 es irracional

```pasos
# Ordena la prueba por contradicción
Supongamos que √2 = a/b, con la fracción ya simplificada.
Entonces 2 = a²/b², o sea, a² = 2b².
Así que a² es par, y por tanto a es par: a = 2c.
Sustituyendo, 4c² = 2b², o sea, b² = 2c².
Entonces b también es par.
Pero si a y b son pares, la fracción no estaba simplificada: contradicción.
```

## Minijuego: Bug in the Proof (próximamente)

> [!IDEA] Bug in the Proof
> Señala la línea falsa de una prueba convincente.
> - Nivel 1: una división entre cero escondida que «prueba» 1 = 2.
> - Nivel 2: «todas las canicas son del mismo color», donde falla el paso de n = 1 a n = 2.
> - Nivel 3: una inducción sin caso base.

## Ponte a prueba

```quiz
? Quieres probar que existe un autómata que reconoce cierto lenguaje. ¿Qué tipo de prueba usas?
+ Construcción
- Contradicción
- Ninguna, no se puede probar
> Para demostrar que algo existe, lo más directo es construirlo.

? ¿Qué parte falta en "si funciona para n, funciona para n + 1; por tanto funciona siempre"?
- El paso inductivo
+ El caso base
- La contradicción
> Sin comprobar el primer caso, la cadena de fichas de dominó nunca empieza a caer.
```

## Repasa con tarjetas

```flashcards
Prueba por construcción :: Demostrar que algo existe fabricándolo.
Prueba por contradicción :: Suponer lo contrario y llegar a un absurdo.
Prueba por inducción :: Caso base + paso (si vale para n, vale para n + 1).
¿Por qué falla «todas las canicas son del mismo color»? :: El paso de n = 1 a n = 2 no funciona: los dos grupos no se solapan.
```

## Reto final

> [!FEYNMAN]
> Escribe tu propia prueba (de lo que quieras) y explícala con tus palabras. Si no puedes explicar por qué cada paso se sigue del anterior, ahí está tu laguna.

```hoja-feynman
concepto: prueba por inducción
```
