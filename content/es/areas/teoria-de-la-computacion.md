---
title: Teoría de la computación
summary: ¿Qué puede calcular una máquina? ¿Qué no podrá calcular nunca? ¿Y qué puede calcular rápido? Veinte entradas para responderlo, siguiendo el libro de Sipser.
emoji: 🤖
---

## Explicado de manera sencilla

Imagina que tienes una máquina de juguete que solo sabe hacer una cosa: leer una palabra, letra por letra, y al final encender una luz verde ("sí") o roja ("no").

La teoría de la computación se pregunta cosas como:

- ¿Qué palabras puede reconocer una máquina con **muy poca memoria**? ¿Y con una pila de platos? ¿Y con una libreta infinita?
- ¿Hay preguntas que **ninguna** máquina podrá responder jamás, por muy potente que sea?
- De las que sí se pueden responder, ¿cuáles se responden **rápido**?

==No estudia una computadora concreta, sino lo que *cualquier* computadora puede y no puede hacer.==

## Las tres grandes preguntas

Sipser organiza el libro en tres partes. Cada una responde una pregunta:

| Parte | La pregunta | Lo que descubres |
|---|---|---|
| **Autómatas y lenguajes** | ¿Qué es una computadora? | Modelos de máquina cada vez más potentes: autómatas finitos, autómatas de pila, máquinas de Turing |
| **Computabilidad** | ¿Qué se puede resolver? | Hay problemas que ningún programa resuelve, como saber si otro programa terminará |
| **Complejidad** | ¿Qué se puede resolver rápido? | Algunos problemas se verifican rápido pero no sabemos si se resuelven rápido (P contra NP) |

## La escalera de máquinas

Cada máquina tiene **más memoria** que la anterior y por eso reconoce **más lenguajes**:

| Máquina | Su memoria | Reconoce | Ejemplo que **no** puede la anterior |
|---|---|---|---|
| Autómata finito (DFA / NFA) | solo el estado actual | lenguajes **regulares** | — |
| Autómata de pila | una pila (solo ve el plato de arriba) | lenguajes **libres de contexto** | `0ⁿ1ⁿ`, paréntesis balanceados |
| Máquina de Turing | una cinta infinita que lee y escribe | todo lo **computable** | `aⁿbⁿcⁿ` |

> [!IMPORTANT]
> Ni siquiera la máquina de Turing lo puede todo: existen lenguajes que **ninguna** máquina reconoce. Lo demuestra la diagonalización.

## ¿Para qué sirve?

- **Expresiones regulares**: cada vez que buscas un patrón en un texto, por dentro hay un autómata finito.
- **Compiladores**: las gramáticas libres de contexto describen la sintaxis de los lenguajes de programación.
- **Límites de la informática**: por eso no existe un antivirus perfecto, ni un programa que encuentre todos los errores de otro.
- **Criptografía**: la seguridad en internet se apoya en problemas que creemos difíciles de resolver rápido.

## Cómo usar esta ruta

1. Sigue las unidades en orden: cada entrada indica qué conviene leer antes.
2. En cada entrada hay una explicación sencilla, la idea clave con su página del libro, un quiz, tarjetas y un reto final al estilo Feynman.
3. Algunas entradas tienen **minijuegos** con niveles (como *DFA Escape*, *Clone Maze* o *State Explosion*). Tus ✓ se guardan en este navegador.
4. Antes de pasar a la siguiente, intenta explicar la idea con tus palabras. Si te trabas, ahí está tu laguna.

> [!NOTE]
> Las páginas citadas son las de *Introduction to the Theory of Computation*, de Michael Sipser (3.ª edición).

## Repasa el mapa

```flashcards
¿Qué estudia la teoría de la computación? :: Lo que cualquier computadora puede calcular, lo que no puede y lo que puede calcular rápido.
¿Qué recuerda un autómata finito? :: Solo el estado en el que está.
¿Qué añade un autómata de pila? :: Una pila ilimitada, de la que solo ve el símbolo de arriba.
¿Qué añade una máquina de Turing? :: Una cinta infinita que puede leer, escribir y recorrer en ambos sentidos.
¿Existe un problema que ninguna máquina resuelva? :: Sí: por ejemplo, saber si una máquina aceptará una cadena (A_TM).
```

```quiz
? ¿Qué máquina hace falta, como mínimo, para reconocer paréntesis balanceados?
- Un autómata finito
+ Un autómata de pila
- Una máquina de Turing
> Hay que contar sin límite cuántos paréntesis quedan abiertos, y para eso basta una pila.

? ¿Qué parte de la teoría pregunta "¿qué se puede resolver rápido?"?
- Computabilidad
+ Complejidad
- Autómatas
> La computabilidad pregunta si algo se puede resolver; la complejidad, cuánto cuesta.
```
