---
title: "Gramáticas: reglas que generan lenguajes"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, gramáticas, compiladores]
summary: Una gramática libre de contexto es un juego de reemplazos. Con ella se describen los paréntesis balanceados, los lenguajes de programación y mucho más.
emoji: 🌱
requiere: [lema-de-bombeo]
---

## Explicado como a un niño

Tienes una semilla `S` y unas reglas para hacerla crecer. Por ejemplo: "`S` se puede convertir en `a S b`" o "`S` se puede convertir en nada".

Aplicas reglas hasta que no queda ninguna semilla, solo hojas (letras). La palabra que forman las hojas es una palabra del lenguaje.

==Una gramática no reconoce palabras: las fabrica.==

## La idea clave (Sipser, p. 102)

Una **gramática libre de contexto** es una 4-tupla `(V, Σ, R, S)`:

| Pieza | Qué es | En el jardín |
|---|---|---|
| `V` | variables | brotes que aún crecen |
| `Σ` | terminales | hojas finales |
| `R` | reglas | semillas que eliges |
| `S` | variable inicial | la semilla original |

"Libre de contexto" significa que cada regla reemplaza una variable **sin importar lo que la rodea**.

Ejemplo: `S → aSb | ε` genera `ε, ab, aabb, aaabbb…`, es decir, `aⁿbⁿ`. ¡Un lenguaje que **no** es regular!

```pasos
# Derivación de aabb con S → aSb | ε
S
aSb
aaSbb
aabb
```

## Actividad: haz crecer el árbol

Elige una regla para el brote marcado y mira cómo crece el árbol. Abajo se va escribiendo la derivación por la izquierda.

```gramatica
objetivo: aabb
S → aSb | ε
```

## Minijuego: Grammar Garden

Las variables son brotes y los terminales son hojas. Cultiva el árbol que forma la cadena objetivo y, al final, escribe tu propia gramática.

```grammar-garden
```

## Ponte a prueba

```quiz
? ¿Qué genera S → aSb | ε?
- Cualquier cadena de a y b
+ aⁿbⁿ
- (ab)ⁿ
> Cada paso añade una a a la izquierda y una b a la derecha.

? ¿Qué significa "libre de contexto"?
+ Una variable se reemplaza sin mirar lo que tiene alrededor
- La gramática no tiene variables
- Se puede usar en cualquier idioma
> La regla A → w se aplica a A esté donde esté.

? ¿Qué gramática genera paréntesis balanceados?
+ S → (S) | SS | ε
- S → ( | ) | ε
- S → (S
> Envolver, poner dos seguidos, o nada.
```

## Repasa con tarjetas

```flashcards
¿Qué es una gramática libre de contexto? :: Una 4-tupla (V, Σ, R, S) de reglas de reemplazo.
¿Qué es una derivación? :: La secuencia de pasos desde S hasta una cadena de terminales.
¿Qué es una derivación por la izquierda? :: Siempre reemplazar la variable de más a la izquierda.
¿Dónde se usan? :: En los parsers de los compiladores.
```

## Reto final

> [!FEYNMAN]
> ¿Por qué ninguna gramática regular (ni ningún DFA) genera los paréntesis balanceados? Pista: piensa en el lema de bombeo y en cuánto hay que "recordar".
