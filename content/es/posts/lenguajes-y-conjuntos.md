---
title: Un lenguaje es solo un conjunto
section: math
date: 2026-12-01
tags: [sipser, teoría de la computación, conjuntos, lenguajes]
summary: Un alfabeto es una caja de letras y un lenguaje es cualquier colección de palabras hechas con ellas. Nada más (y nada menos).
emoji: 🔤
---

## Explicado como a un niño

Imagina que tienes una caja con solo dos fichas: `0` y `1`. Con ellas puedes formar "palabras": `0`, `1`, `01`, `110`… e incluso la palabra **vacía**, la que no tiene ninguna ficha.

Ahora eres quien cuida una puerta. Tú decides qué palabras pueden pasar. La lista de las que pasan es un **lenguaje**.

==Un lenguaje no es un idioma con gramática: es solo un conjunto de cadenas.==

## La idea clave (Sipser, p. 13)

- Un **alfabeto** `Σ` es un conjunto **finito** de símbolos. Ejemplo: `Σ = {0, 1}`.
- Una **cadena** es una secuencia finita de símbolos del alfabeto. La cadena vacía se escribe `ε`.
- `Σ*` es el conjunto de **todas** las cadenas posibles sobre `Σ` (infinito).
- Un **lenguaje** es cualquier subconjunto de `Σ*`.

| Lenguaje | Qué contiene | ¿Cuántas cadenas? |
|---|---|---|
| `∅` | nada | 0 |
| `{ε}` | solo la cadena vacía | 1 |
| `Σ*` | todas las cadenas | infinitas |

> [!WARNING]
> `∅` y `{ε}` **no** son lo mismo. Una caja vacía no es igual a una caja que contiene un papel en blanco.

## Recorrer Σ* en orden (shortlex)

Para listar `Σ*` sin perdernos, ordenamos primero por **longitud** y luego **alfabéticamente**:

`ε, 0, 1, 00, 01, 10, 11, 000, 001, …`

Si ordenáramos solo alfabéticamente nunca saldríamos de `0, 00, 000, 0000…` y jamás llegaríamos al `1`.

```pasos
# Ordena en shortlex (Σ = {0, 1})
ε
0
1
00
01
10
11
000
```

## Minijuego: Velvet Rope (próximamente)

> [!IDEA] Velvet Rope
> Eres quien cuida la puerta y debes adivinar la regla secreta. Puedes preguntar por cadenas, pero cada pregunta cuesta puntos.
> - Nivel 1: reglas de longitud o prefijo.
> - Nivel 2: reglas de conteo, como «número par de 0».
> - Nivel 3: reglas compuestas, como «contiene 01 y termina en 1».

## Ponte a prueba

```quiz
? ¿Cuál de estos lenguajes contiene exactamente una cadena?
- ∅
+ {ε}
- Σ*
> {ε} tiene un elemento: la cadena vacía. ∅ no tiene ninguno.

? En orden shortlex, ¿qué va justo después de 1?
- 10
+ 00
- 11
> Primero se terminan todas las cadenas de longitud 1; después empiezan las de longitud 2, y 00 es la primera.

? ¿Un alfabeto puede ser infinito?
- Sí, si tiene números
+ No, siempre es finito
- Solo si incluye ε
> Por definición un alfabeto es un conjunto finito de símbolos. Lo infinito es Σ*.
```

## Repasa con tarjetas

```flashcards
¿Qué es un alfabeto? :: Un conjunto **finito** de símbolos, como {0, 1}.
¿Qué es ε? :: La cadena vacía: longitud 0.
¿Qué es un lenguaje? :: Cualquier subconjunto de Σ*.
¿∅ y {ε} son iguales? :: No: ∅ no tiene cadenas, {ε} tiene una (la vacía).
¿Qué es el orden shortlex? :: Primero por longitud y, a igual longitud, alfabético.
```

## Reto final

> [!FEYNMAN]
> ¿Cuántas cadenas de longitud `n` hay sobre un alfabeto de `k` símbolos? Explícalo como si se lo contaras a alguien que nunca ha visto un exponente. (Respuesta: `kⁿ`, porque en cada una de las `n` posiciones eliges entre `k` fichas.)
