---
title: El programa que no puede existir
section: cs
date: 2026-12-01
tags: [sipser, teoría de la computación, indecidibilidad, computabilidad]
summary: Ningún programa puede predecir siempre si otro programa aceptará. Si existiera, podríamos construir uno que lo contradiga.
emoji: 🔮
requiere: [diagonalizacion]
---

## Explicado como a un niño

Un adivino dice que puede predecir **todo** lo que vas a hacer. Tú decides: "Voy a preguntarle qué haré… y haré **lo contrario**".

Si dice "levantarás la mano", no la levantas. Si dice "no la levantarás", la levantas. El adivino **siempre** se equivoca contigo. Entonces no era un adivino perfecto.

## La idea clave (Sipser, p. 207)

`A_TM` es el problema: dada una máquina `M` y una cadena `w`, ¿`M` acepta `w`?

- Es **reconocible**: simula `M` sobre `w` y, si acepta, acepta.
- **No es decidible**: ningún programa puede responder siempre y detenerse.

```pasos
# La prueba por contradicción
Supongamos que existe H, que decide A_TM: H(⟨M, w⟩) dice si M acepta w, y siempre se detiene.
Construimos D: con entrada ⟨M⟩, pregunta a H si M acepta ⟨M⟩.
D hace lo contrario: si H dice "acepta", D rechaza; si H dice "rechaza", D acepta.
Ahora ejecutamos D sobre su propia descripción ⟨D⟩.
D acepta ⟨D⟩ si y solo si D no acepta ⟨D⟩: contradicción.
Por tanto H no existe.
```

==Es diagonalización disfrazada: D se diferencia de cada máquina justo en su propia descripción.==

## Minijuego: Beat the Oracle (próximamente)

> [!IDEA] Beat the Oracle
> El oráculo predice si un programa aceptará; arma uno que haga lo contrario.
> - Nivel 1: el oráculo solo mira la longitud del código.
> - Nivel 2: el oráculo simula unos cuantos pasos.
> - Nivel 3: el oráculo «perfecto», contra el cual la construcción de D siempre gana.

## Ponte a prueba

```quiz
? ¿A_TM es reconocible?
+ Sí: basta simular M sobre w
- No
> Si M acepta, la simulación lo detecta. El problema son los casos en que M cicla.

? ¿Qué hace D con la respuesta de H?
- La copia
+ Hace lo contrario
- La ignora
> D está diseñada para contradecir la predicción.

? ¿Qué técnica de prueba usa este resultado?
- Inducción
+ Contradicción (con autorreferencia)
- Construcción
> Suponemos que H existe y llegamos a un absurdo.
```

## Repasa con tarjetas

```flashcards
¿Qué es A_TM? :: El problema de saber si una máquina M acepta una cadena w.
¿A_TM es decidible? :: No. Es reconocible, pero no decidible.
¿Qué hace la máquina D? :: Pregunta a H sobre sí misma y hace lo contrario.
¿Qué relación tiene con la diagonalización? :: D se diferencia de cada máquina en su propia descripción.
```

## Reto final

> [!FEYNMAN]
> En 1987 Fred Cohen probó que no existe un detector **perfecto** de virus. Relaciónalo con esta entrada y con el teorema de Rice (problema 5.28). ¿Por qué los antivirus siguen existiendo, entonces?
