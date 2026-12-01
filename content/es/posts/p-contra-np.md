---
title: "P contra NP: verificar frente a encontrar"
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, complejidad, p vs np]
summary: Comprobar una solución suele ser fácil; encontrarla, no tanto. Nadie sabe si en el fondo son igual de difíciles.
emoji: ⏱️
requiere: [big-o]
---

## Explicado como a un niño

Te dan un rompecabezas de mil piezas **ya armado** y te preguntan: "¿está bien?". Lo miras y en un momento dices que sí.

Ahora te dan las mil piezas sueltas. Armarlo te lleva horas.

==Verificar una solución es fácil. Encontrarla puede ser muy difícil. ¿Lo es siempre? Esa es la pregunta P contra NP.==

## La idea clave (Sipser, p. 292)

| Clase | Qué agrupa |
|---|---|
| **P** | problemas que se **resuelven** en tiempo polinomial |
| **NP** | problemas cuya solución se **verifica** en tiempo polinomial, con un certificado |

Todo problema de P está en NP. La gran pregunta: ¿**P = NP**? Nadie lo sabe.

**SUBSET-SUM:** dados unos números y un objetivo, ¿algún subconjunto suma exactamente el objetivo?

- **Verificar:** te dan el subconjunto y lo sumas. Rápido.
- **Encontrar:** con `n` números hay `2ⁿ` subconjuntos. Con 30 números, más de mil millones.

SUBSET-SUM es **NP-completo**: si alguien lo resolviera rápido, todos los problemas de NP se resolverían rápido.

## Actividad: encuentra el subconjunto

Números: `3, 34, 4, 12, 5, 2`. Objetivo: `9`.

```quiz
? ¿Qué subconjunto suma 9?
- 3 + 4
+ 4 + 5
- 34 − 25
> 4 + 5 = 9. Verificarlo es una suma; encontrarlo era probar combinaciones.
```

## Minijuego: Find or Check (próximamente)

> [!IDEA] Find or Check
> Un jugador busca y otro verifica.
> - Nivel 1: 6 números.
> - Nivel 2: 15 números, donde la búsqueda exhaustiva ya revisa 2¹⁵ subconjuntos.
> - Nivel 3: 30 números; la verificación sigue siendo instantánea.

> [!WARNING]
> Que buscar te cueste mucho más que verificar **no demuestra** que P ≠ NP. Solo ilustra por qué la gente lo sospecha.

## Ponte a prueba

```quiz
? ¿Qué significa que un problema esté en NP?
- Que no se puede resolver
+ Que una solución propuesta se puede verificar en tiempo polinomial
- Que tarda tiempo exponencial
> NP es "verificable rápido", no "imposible".

? ¿Cuántos subconjuntos tiene un conjunto de 10 números?
- 10
- 100
+ 1 024
> 2¹⁰ = 1 024.

? ¿Qué pasaría si se encontrara un algoritmo polinomial para SUBSET-SUM?
+ P = NP
- Nada importante
- SUBSET-SUM dejaría de estar en NP
> Es NP-completo: resolverlo rápido resolvería todo NP rápido.
```

## Repasa con tarjetas

```flashcards
P :: Problemas que se resuelven en tiempo polinomial.
NP :: Problemas cuya solución se verifica en tiempo polinomial.
NP-completo :: Los más difíciles de NP: si uno está en P, todos lo están.
SUBSET-SUM :: ¿Algún subconjunto suma exactamente el objetivo?
```

## Reto final

> [!FEYNMAN]
> Si P = NP, ¿qué pasaría con la criptografía? (Sipser lo discute en la sección 10.6.) Piensa en qué es "verificar" una contraseña y qué es "encontrarla".
