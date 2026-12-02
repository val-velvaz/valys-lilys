---
title: De NFA a DFA
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, autómatas, construcción de subconjuntos]
summary: Cada estado del nuevo DFA es un conjunto de estados del NFA. Funciona siempre, aunque a veces el número de estados explota.
emoji: 💥
requiere: [no-determinismo]
---

## Explicado como a un niño

En la entrada anterior seguíamos a los clones apuntando en qué cuartos había alguno: `{s, a}`, `{s, b}`…

¿Y si cada una de esas **listas** fuera un cuarto de una casa nueva? Entonces solo hay un camino posible: ¡la casa nueva es un DFA!

==Un estado del DFA = un conjunto de estados del NFA.==

## La idea clave (Sipser, p. 54)

La **construcción de subconjuntos**:

```pasos
# Pasos de la construcción
El estado inicial del DFA es el cierre ε del inicial del NFA.
Toma un estado pendiente (un conjunto S).
Para cada símbolo, calcula a qué estados llega cualquier elemento de S.
Aplica el cierre ε a ese resultado: es un nuevo estado del DFA.
Si ese conjunto es nuevo, añádelo a pendientes.
Repite hasta que no queden pendientes.
Los estados finales del DFA son los conjuntos que contienen algún final del NFA.
```

Con `k` estados en el NFA puede haber hasta `2ᵏ` subconjuntos, pero **solo hace falta generar los alcanzables**. Muchas veces son pocos.

## Actividad: la construcción, paso a paso

El NFA de «contiene 101» de la entrada anterior, a la izquierda, y su DFA creciendo a la derecha. Cada paso es una fila de la tabla: un subconjunto, un símbolo y el subconjunto al que llega. Fíjate en que solo aparecen los estados **alcanzables**.

```automata
modo: subconjuntos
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

## Minijuego: State Explosion

Predice subconjuntos, cuenta estados y enfréntate al jefe final.

```state-explosion
```

## Ponte a prueba

```quiz
? Un NFA tiene 5 estados. ¿Cuántos estados puede tener, como máximo, su DFA?
- 5
- 25
+ 32
> Hay 2⁵ = 32 subconjuntos posibles.

? ¿Cuáles son los estados finales del DFA construido?
- Solo el conjunto con todos los estados finales
+ Los conjuntos que contienen al menos un estado final del NFA
- El conjunto vacío
> Si algún clon está en un final, el NFA aceptaría.

? ¿Por qué se generan solo los subconjuntos alcanzables?
+ Porque los demás nunca se visitan y no cambian el lenguaje
- Porque los otros son siempre vacíos
- Porque lo exige la definición de DFA
> Un estado al que no se puede llegar no afecta a ninguna cadena.
```

## Repasa con tarjetas

```flashcards
Construcción de subconjuntos :: Convertir un NFA en DFA usando conjuntos de estados como estados.
Máximo de estados del DFA :: 2ᵏ si el NFA tiene k estados.
¿NFA y DFA reconocen los mismos lenguajes? :: Sí: los lenguajes regulares.
¿Cómo se guarda un subconjunto en código? :: Como máscara de bits (un entero).
```

## Reto final

> [!FEYNMAN]
> ¿Por qué la explosión es inevitable en el jefe final? Pista: para saber si el n-ésimo símbolo desde el final es `1`, el DFA debe recordar los últimos `n` símbolos, y hay `2ⁿ` posibilidades.
