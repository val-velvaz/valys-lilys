---
title: "Ambigüedad: una frase, dos árboles"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, gramáticas, compiladores]
summary: Si una cadena tiene dos árboles de derivación, la gramática es ambigua. Y el árbol decide el significado, así que importa mucho.
emoji: 🌳
requiere: [gramaticas-libres-de-contexto]
---

## Explicado como a un niño

"Vi al perro con el telescopio." ¿Quién tenía el telescopio, tú o el perro? La frase es la misma, pero se puede **agrupar** de dos maneras.

Con las gramáticas pasa igual: una misma cadena puede tener dos árboles distintos.

## La idea clave (Sipser, p. 107)

Una gramática es **ambigua** si alguna cadena tiene **dos derivaciones por la izquierda distintas** (o dos árboles distintos).

Con `E → E + E | E × E | a` y `a = 2`, la cadena `a + a × a` tiene dos árboles:

| Árbol | Agrupación | Resultado |
|---|---|---|
| 1 | `a + (a × a)` | 2 + 4 = **6** |
| 2 | `(a + a) × a` | 4 × 2 = **8** |

==El árbol decide el significado. Por eso los compiladores necesitan gramáticas no ambiguas.==

La solución es usar **niveles de precedencia** (gramática G₄ del libro):

```
E → E + T | T
T → T × F | F
F → ( E ) | a
```

Ahora `×` siempre se agrupa antes que `+`.

> [!NOTE]
> Algunos lenguajes son **inherentemente ambiguos**: toda gramática que los genera es ambigua.

## Actividad: todos los árboles de una cadena

Escribe una cadena (o usa los botones) y mira **todos** sus árboles. El primer nodo donde se eligió otra regla sale marcado, y cada árbol muestra su valor con a = 2. Prueba `a+a×a`, `a×a×a` o solo `a`.

```arboles
cadena: a+a×a
E → E+E | E×E | a
```

## Minijuego: Twin Trees

Encuentra el segundo árbol de una cadena y, al final, arregla la gramática para que no tenga gemelos.

```twin-trees
```

## Ponte a prueba

```quiz
? Con a = 2, ¿cuánto vale a + a × a según las reglas normales de aritmética?
+ 6
- 8
- 12
> La multiplicación va primero: 2 + (2 × 2).

? ¿Cuándo es ambigua una gramática?
- Cuando genera infinitas cadenas
+ Cuando alguna cadena tiene dos derivaciones por la izquierda distintas
- Cuando tiene más de una regla para la misma variable
> Tener varias reglas es normal; lo ambiguo es que la misma cadena salga de dos árboles.

? ¿Qué arregla la ambigüedad de E → E + E | E × E | a?
+ Separar expresión, término y factor
- Quitar la regla E → a
- Añadir más paréntesis a la cadena
> Cada nivel de precedencia obtiene su propia variable.
```

## Repasa con tarjetas

```flashcards
Gramática ambigua :: Alguna cadena tiene dos árboles de derivación distintos.
Lenguaje inherentemente ambiguo :: Toda gramática que lo genera es ambigua.
¿Cómo se quita la ambigüedad aritmética? :: Con niveles de precedencia: E (suma), T (producto), F (factor).
El else colgante :: En "if a then if b then x else y", ¿a qué if pertenece el else?
```

## Reto final

> [!FEYNMAN]
> Decidir si una gramática cualquiera es ambigua es **indecidible**: ningún programa puede hacerlo siempre. Sipser lo deja como problema del capítulo 5. ¿Qué crees que lo hace tan difícil?
