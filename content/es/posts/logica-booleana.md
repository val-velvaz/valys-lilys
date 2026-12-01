---
title: Lógica booleana
section: math
date: 2026-12-01
tags: [sipser, teoría de la computación, lógica]
summary: Verdadero y falso, interruptores y compuertas. Con AND, OR y NOT puedes construir cualquier circuito… o incluso solo con NAND.
emoji: 💡
requiere: [lenguajes-y-conjuntos]
---

## Explicado como a un niño

Piensa en dos interruptores, `P` y `Q`, conectados a una bombilla.

- **AND**: la bombilla se enciende solo si **los dos** están encendidos.
- **OR**: se enciende si **al menos uno** está encendido.
- **NOT**: invierte: encendido ↔ apagado.
- **XOR**: se enciende si están **distintos**.

==Una tabla de verdad es probar todas las combinaciones de interruptores y apuntar qué hace la bombilla.==

## La idea clave (Sipser, p. 14)

| P | Q | P AND Q | P OR Q | P XOR Q | P → Q |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 1 |

**Leyes de De Morgan:** `NOT (P AND Q) = (NOT P) OR (NOT Q)` y `NOT (P OR Q) = (NOT P) AND (NOT Q)`.

> [!NOTE]
> La implicación `P → Q` solo es falsa cuando `P` es verdadero y `Q` es falso. "Si llueve, llevo paraguas" no se rompe en un día soleado.

Para comprobar que dos expresiones son equivalentes, basta revisar las `2ⁿ` filas de su tabla de verdad (con `n` variables).

## Minijuego: Light the Server (próximamente)

> [!IDEA] Light the Server
> Coloca compuertas para encender un servidor con un número limitado de piezas.
> - Nivel 1: construir XOR con AND, OR y NOT.
> - Nivel 2: construir todo usando solo NAND (completitud funcional).
> - Nivel 3: un sumador de un bit (half adder).

## Ponte a prueba

```quiz
? ¿Cuándo es falsa P → Q?
- Cuando P es falso
+ Cuando P es verdadero y Q es falso
- Cuando los dos son falsos
> Es la única fila donde se rompe la promesa "si P, entonces Q".

? NOT (P OR Q) es equivalente a…
- (NOT P) OR (NOT Q)
+ (NOT P) AND (NOT Q)
- P AND Q
> Ley de De Morgan: al meter el NOT, el OR se convierte en AND.

? ¿Cuántas filas tiene la tabla de verdad con 3 variables?
- 3
- 6
+ 8
> 2³ = 8 combinaciones.
```

## Repasa con tarjetas

```flashcards
¿Qué hace XOR? :: Es verdadero cuando las entradas son **distintas**.
Ley de De Morgan (AND) :: NOT (P AND Q) = (NOT P) OR (NOT Q)
¿Qué es completitud funcional? :: Poder construir cualquier función booleana con un solo tipo de compuerta, como NAND.
¿Cuántas filas tiene una tabla con n variables? :: 2ⁿ
```

## Reto final

> [!FEYNMAN]
> ¿Cuántas funciones booleanas distintas de `n` variables existen? Pista: una función es una forma de rellenar la última columna de la tabla. (Respuesta: `2` elevado a `2ⁿ`.)
