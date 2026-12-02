---
title: "Lema de bombeo: demostrar que algo no se puede"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, lenguajes regulares, demostraciones]
summary: Si un lenguaje es regular, toda cadena larga tiene un trozo que se puede repetir sin salirse del lenguaje. Úsalo al revés para probar que algo no es regular.
emoji: 🎈
requiere: [expresiones-regulares, como-se-demuestra]
---

## Explicado como a un niño

Un DFA tiene pocos cuartos. Si le das una palabra **más larga** que el número de cuartos, a la fuerza tiene que pasar dos veces por el mismo cuarto: dio una **vuelta**.

Y si dio una vuelta, puede darla otra vez… o ninguna. La palabra con la vuelta repetida (o quitada) también llega al final.

==Si repetir el trozo te saca del lenguaje, el lenguaje no puede ser regular.==

## La idea clave (Sipser, p. 77)

Si `A` es regular, existe un número `p` tal que toda cadena `s` de `A` con `|s| ≥ p` se divide en `s = xyz` con:

1. `xyⁱz` está en `A` para todo `i ≥ 0`,
2. `|y| > 0`,
3. `|xy| ≤ p`.

## Es un juego contra un adversario

| Turno | Quién | Qué elige |
|---|---|---|
| 1 | adversario | la longitud `p` |
| 2 | tú | una cadena `s` del lenguaje de longitud ≥ `p` |
| 3 | adversario | la división `xyz` (cumpliendo las reglas) |
| 4 | tú | un `i` para bombear |

Ganas si `xyⁱz` **no** está en el lenguaje.

```pasos
# Prueba de que 0ⁿ1ⁿ no es regular
Supongamos que es regular, con longitud de bombeo p.
Elijo s = 0ᵖ1ᵖ.
Como |xy| ≤ p, y solo tiene ceros.
Bombeo con i = 2: xyyz tiene más ceros que unos.
Esa cadena no está en el lenguaje: contradicción.
```

## Actividad: divide y bombea

Elige un lenguaje y una cadena `s`, mueve los deslizadores para dividirla en `x`, `y`, `z` y bombea `y` con `i`. ¿La cadena bombeada sigue en el lenguaje?

```bombeo
```

## Minijuego: Pump Duel

Un duelo por turnos contra un adversario que juega para ganar. A veces la respuesta correcta es que no puedes ganar.

```pump-duel
```

## Ponte a prueba

```quiz
? En el juego del lema, ¿quién elige la división xyz?
- Tú
+ El adversario
- Nadie, es fija
> Tu prueba debe funcionar para cualquier división válida.

? ¿Por qué y solo tiene ceros en la prueba de 0ᵖ1ᵖ?
+ Porque |xy| ≤ p y los primeros p símbolos son ceros
- Porque y siempre es el primer símbolo
- Porque |y| > 0
> La condición 3 obliga a que y esté dentro de los primeros p símbolos.

? Un lenguaje cumple el lema de bombeo. ¿Es regular seguro?
- Sí
+ No necesariamente
> El lema es una condición necesaria, no suficiente.
```

## Repasa con tarjetas

```flashcards
¿Para qué sirve el lema de bombeo? :: Para demostrar que un lenguaje **no** es regular.
Las 3 condiciones :: xyⁱz ∈ A para todo i ≥ 0; |y| > 0; |xy| ≤ p.
¿Por qué existe y? :: Una cadena más larga que los estados obliga a repetir un estado (principio del palomar).
¿Quién elige p y la división? :: El adversario. Tú eliges s e i.
```

## Reto final

> [!FEYNMAN]
> El lema es una condición **necesaria**, no suficiente: hay lenguajes no regulares que lo cumplen. Explica con tus palabras por qué "pasar el test" no garantiza ser regular.
