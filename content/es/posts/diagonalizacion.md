---
title: "Diagonalización: hay infinitos más grandes"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, infinito, cantor, computabilidad]
summary: El truco de Cantor demuestra que hay más números reales que naturales, y más lenguajes que máquinas de Turing. Así que hay problemas sin programa.
emoji: ♾️
requiere: [que-es-un-algoritmo, como-se-demuestra]
---

## Explicado como a un niño

Alguien dice: "Tengo la lista **completa** de todos los números entre 0 y 1".

Tú fabricas un número nuevo: su primer dígito es distinto del primer dígito del número 1; su segundo dígito, distinto del segundo dígito del número 2; y así. Tu número se diferencia de **todos** los de la lista en algún dígito. ¡No estaba en la lista!

==Si siempre puedes fabricar uno que falta, la lista nunca estuvo completa.==

## La idea clave (Sipser, p. 202)

- Dos conjuntos tienen el **mismo tamaño** si hay una **biyección** (emparejamiento perfecto) entre ellos.
- Los naturales y los reales **no** la tienen: hay "más" reales.
- Igual que con los números: hay **más lenguajes** que máquinas de Turing.

Como cada máquina reconoce un solo lenguaje, ==existen lenguajes que ninguna máquina reconoce.==

## Actividad: construye el número que falta

| Posición | Número de la lista | Dígito en la diagonal | Tu dígito |
|---|---|---|---|
| 1 | 0.**1**415… | 1 | 2 |
| 2 | 0.7**1**82… | 1 | 2 |
| 3 | 0.33**3**3… | 3 | 4 |
| 4 | 0.500**0**… | 0 | 1 |

Tu número: `0.2241…`, distinto de todos.

## Minijuego: The Missing Number (próximamente)

> [!IDEA] The Missing Number
> Intenta hacer una lista completa; el juego siempre fabrica un número ausente y tú explicas en qué posición difiere.
> - Nivel 1: números entre 0 y 1.
> - Nivel 2: cadenas binarias infinitas.
> - Nivel 3: lenguajes, donde la lista es de máquinas y la diagonal decide si cada máquina acepta su propia descripción.

## Ponte a prueba

```quiz
? ¿Cuándo dos conjuntos tienen el mismo tamaño?
+ Cuando hay una biyección entre ellos
- Cuando los dos son infinitos
- Cuando tienen el mismo primer elemento
> Emparejar cada elemento con uno del otro, sin que sobre ni falte ninguno.

? El número fabricado difiere del número 5 de la lista…
- en el primer dígito
+ en el quinto dígito
- en todos los dígitos
> La diagonal cambia el dígito n del número n.

? ¿Qué demuestra la diagonalización en computabilidad?
+ Que existen lenguajes que ninguna máquina de Turing reconoce
- Que las máquinas de Turing son finitas
- Que todos los lenguajes son regulares
> Hay más lenguajes que máquinas.
```

## Repasa con tarjetas

```flashcards
Biyección :: Un emparejamiento perfecto entre dos conjuntos.
Argumento diagonal :: Cambiar el dígito n del número n para fabricar uno que no está en la lista.
¿Hay más reales que naturales? :: Sí: no existe biyección entre ellos.
Consecuencia para la computación :: Existen lenguajes que ninguna máquina de Turing reconoce.
```

## Reto final

> [!FEYNMAN]
> ¿Por qué al fabricar el número se evitan los dígitos 0 y 9? (Pista: `0.4999…` y `0.5000…` son el mismo número.)
