---
title: La libreta de un solo uso
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, criptografía, xor]
summary: Cifrar con XOR y una clave aleatoria, tan larga como el mensaje y usada una sola vez, es perfectamente seguro. Reutilizarla lo rompe todo.
emoji: 🔐
requiere: [logica-booleana, p-contra-np]
---

## Explicado como a un niño

Tienes un mensaje y una tira de ruido aleatorio del mismo tamaño. Los mezclas con **XOR**: donde el ruido tiene un 1, volteas el bit; donde tiene un 0, lo dejas igual.

Lo que sale parece ruido puro. Quien tenga la misma tira lo vuelve a mezclar y recupera el mensaje, porque voltear dos veces deja todo como estaba.

==Si la tira es aleatoria, secreta, tan larga como el mensaje y se usa una sola vez, el cifrado es perfecto.==

## La idea clave (Sipser, p. 433)

- Cifrar: `c = m ⊕ k`.
- Descifrar: `m = c ⊕ k` (porque `k ⊕ k = 0`).

| m | 1 | 0 | 1 | 1 | 0 |
|---|---|---|---|---|---|
| k | 0 | 1 | 1 | 0 | 1 |
| c = m ⊕ k | 1 | 1 | 0 | 1 | 1 |

> [!WARNING]
> **Nunca** reutilices la clave. Si cifras dos mensajes con la misma `k`:
> `c₁ ⊕ c₂ = (m₁ ⊕ k) ⊕ (m₂ ⊕ k) = m₁ ⊕ m₂`.
> La clave desaparece y queda la mezcla de los dos mensajes, que se puede atacar.

Las claves **cortas** son rompibles en principio por fuerza bruta, aunque en la práctica sean seguras si el espacio de claves es enorme.

```pasos
# Descifra el primer bit
Tengo c = 1 y k = 0.
Calculo c ⊕ k.
1 ⊕ 0 = 1.
El bit original era m = 1.
```

## Minijuego: Reused Key (próximamente)

> [!IDEA] Reused Key
> Como analista, recupera dos mensajes ficticios cifrados con la misma clave.
> - Nivel 1: XOR a mano con 8 bits.
> - Nivel 2: un mensaje conocido revela la clave y el otro.
> - Nivel 3: «crib dragging»: desliza palabras comunes sobre m₁ ⊕ m₂ hasta que aparezca texto legible.

## Ponte a prueba

```quiz
? ¿Cuánto es 1 ⊕ 1?
+ 0
- 1
- 2
> XOR da 1 solo si los bits son distintos.

? ¿Qué obtienes al hacer XOR de dos cifrados con la misma clave?
- La clave
+ El XOR de los dos mensajes
- Nada útil
> La clave se cancela: c₁ ⊕ c₂ = m₁ ⊕ m₂.

? Si conoces m₁ y tienes c₁, ¿cómo obtienes la clave?
+ k = m₁ ⊕ c₁
- k = c₁ ⊕ c₁
- No se puede
> Por eso un mensaje conocido revela la clave entera.
```

## Repasa con tarjetas

```flashcards
¿Cómo se cifra con la libreta de un solo uso? :: c = m ⊕ k
Las 4 condiciones de la clave :: Aleatoria, secreta, tan larga como el mensaje y usada una sola vez.
¿Por qué no reutilizar la clave? :: Porque c₁ ⊕ c₂ = m₁ ⊕ m₂ y la clave desaparece.
¿Qué es crib dragging? :: Probar palabras probables sobre m₁ ⊕ m₂ hasta que salga texto legible.
```

## Reto final

> [!FEYNMAN]
> ¿Por qué `Math.random` no sirve para generar claves y hay que usar `crypto.getRandomValues`? Explica qué significa que un número sea "predecible".
