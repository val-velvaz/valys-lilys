---
title: Expresiones regulares
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, regex, lenguajes regulares]
summary: Una expresión regular describe un lenguaje con símbolos, unión, concatenación y estrella. Y describe exactamente lo mismo que un autómata finito.
emoji: 🔎
requiere: [nfa-a-dfa]
---

## Explicado como a un niño

Una expresión regular es una **receta corta** para describir muchas palabras a la vez.

`(0 ∪ 1)` significa "un 0 o un 1". Si le pones una estrella, `(0 ∪ 1)*`, significa "cualquier cantidad de ceros y unos, en cualquier orden", incluida ninguna.

## La idea clave (Sipser, p. 63)

Se definen por partes (definición inductiva). `R` es una expresión regular si es:

| Forma | Lenguaje que describe |
|---|---|
| `a` (un símbolo) | `{a}` |
| `ε` | `{ε}` |
| `∅` | ningún lenguaje |
| `R₁ ∪ R₂` | unión |
| `R₁R₂` | concatenación |
| `R*` | estrella |

==Las expresiones regulares y los autómatas finitos describen exactamente los mismos lenguajes.== El lema 1.55 muestra cómo convertir una expresión en un NFA pieza por pieza.

Ejemplos con `Σ = {0, 1}`:
- `0*10*`: exactamente un `1`.
- `Σ*1Σ*`: al menos un `1`.
- `(ΣΣ)*`: longitud par.

> [!WARNING]
> `1∅` describe el lenguaje vacío (concatenar con nada da nada), pero `1ε` describe `{1}`.

## Actividad: de la expresión al autómata

Escribe una expresión (con los botones para `∪`, `ε`, `∅` y `Σ`). Verás qué cadenas describe, su **árbol** y el **NFA** equivalente, construido pieza por pieza como en el lema 1.55.

```regex
expresion: 0*10*
prueba: ε 0 1 01 10 11 010 0110 0010
```

## Minijuego: Regex Golf

Acepta las cadenas buenas y rechaza las malas con la expresión más corta posible. Ojo con el nivel 3.

```regex-golf
```

## Ponte a prueba

```quiz
? ¿Qué describe 0*10*?
+ Cadenas con exactamente un 1
- Cadenas con al menos un 1
- Cadenas que empiezan con 0
> Ceros, un único 1, ceros.

? ¿Qué lenguaje describe ∅*?
- ∅
+ {ε}
- Σ*
> La estrella siempre incluye pegar cero cadenas: ε.

? ¿Qué lenguaje describe 1∅?
+ El lenguaje vacío
- {1}
- {ε}
> No hay ninguna cadena de ∅ que pegar después del 1.
```

## Repasa con tarjetas

```flashcards
Las 3 operaciones regulares :: Unión, concatenación y estrella.
¿Regex y DFA son equivalentes? :: Sí: describen exactamente los lenguajes regulares.
¿Qué es ∅*? :: {ε}
Expresión para "longitud par" :: (ΣΣ)*
```

## Reto final

> [!FEYNMAN]
> Las regex de programación con referencias hacia atrás, como `(a*)b\1`, reconocen lenguajes que **no** son regulares. ¿Por qué? ¿Qué tienen que "recordar"?
