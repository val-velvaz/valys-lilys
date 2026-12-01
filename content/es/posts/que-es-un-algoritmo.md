---
title: ¿Qué es un algoritmo?
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, algoritmos, historia]
summary: La tesis de Church–Turing dice que "algoritmo" y "máquina de Turing" son la misma idea. No es un teorema, pero nadie ha encontrado un contraejemplo.
emoji: 📜
requiere: [maquina-de-turing]
---

## Explicado como a un niño

Un algoritmo es una receta tan clara que **una máquina** podría seguirla: sin adivinar, sin "al gusto", y que **termina**.

"Bate hasta que esté esponjoso" no es un algoritmo (¿cuánto es esponjoso?). "Bate 200 veces" sí.

## La idea clave (Sipser, p. 182)

La **tesis de Church–Turing**: ==la noción intuitiva de algoritmo coincide con lo que calcula una máquina de Turing.==

- Las variantes (varias cintas, no deterministas) **no calculan nada nuevo**: solo pueden ir más rápido.
- Para describir máquinas en alto nivel se usa la notación `⟨M⟩`, que codifica cualquier objeto (un grafo, una máquina…) como una cadena.

## Una línea de tiempo

```pasos
# Ordena la historia
1900: Hilbert propone su décimo problema: ¿hay un procedimiento para saber si un polinomio tiene raíces enteras?
1936: Church y Turing dan definiciones formales de algoritmo.
1970: Matiyasevich prueba que el décimo problema no tiene solución algorítmica.
```

> [!IMPORTANT]
> La tesis **no es un teorema**: relaciona una idea intuitiva ("algoritmo") con una definición formal. No se puede demostrar, solo poner a prueba.

## Minijuego: Is It an Algorithm? (próximamente)

> [!IDEA] Is It an Algorithm?
> Clasifica instrucciones según sean precisas, mecánicas y siempre terminen.
> - Nivel 1: recetas de cocina y direcciones.
> - Nivel 2: ciclos que a veces no terminan.
> - Nivel 3: el décimo problema de Hilbert.

## Ponte a prueba

```quiz
? ¿Es un algoritmo "camina hacia el norte hasta encontrar una cafetería"?
- Sí, siempre
+ No, porque puede no terminar nunca
- Solo si hay cafeterías
> Un algoritmo debe terminar siempre; aquí podrías caminar para siempre.

? Una máquina de Turing con 3 cintas…
- calcula más funciones que una de una cinta
+ calcula lo mismo, aunque puede ser más rápida
- no se puede simular
> Las variantes son equivalentes en poder; difieren en velocidad.

? ¿Por qué la tesis de Church–Turing no es un teorema?
+ Porque relaciona una idea intuitiva con una definición formal
- Porque es falsa
- Porque nadie la ha intentado demostrar
> No se puede demostrar formalmente algo sobre una noción que no es formal.
```

## Repasa con tarjetas

```flashcards
Tesis de Church–Turing :: Algoritmo (intuitivo) = máquina de Turing (formal).
¿Qué significa ⟨M⟩? :: La codificación de un objeto M como cadena.
Décimo problema de Hilbert :: ¿Un polinomio tiene raíces enteras? No es decidible (Matiyasevich, 1970).
Tres requisitos de un algoritmo :: Preciso, mecánico y que siempre termine.
```

## Reto final

> [!FEYNMAN]
> ¿Por qué la tesis no se puede demostrar formalmente? Explícalo con un ejemplo de algo intuitivo que tampoco se puede "demostrar".
