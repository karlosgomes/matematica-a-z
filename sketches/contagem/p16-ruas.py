# Ruas em quadrícula: caminhos de A a B que passam por P
# Um caminho mais curto tem 8 ruas:
# 5 para a direita (D) e 3 para cima (C).
# Passa por P se, nas 4 primeiras ruas, houver 2 para cima.

# shuffle(lista) baralha a lista ao acaso
from random import shuffle
# combinations(range(8), 3) dá todas as maneiras de escolher
# 3 dos números 0, 1, ..., 7, sem contar a ordem
from itertools import combinations

# 1. Simulação: muitos caminhos ao acaso
n = int(input("Quantos caminhos ao acaso? "))
sucessos = 0
for i in range(n):
    ruas = ["D", "D", "D", "D", "D", "C", "C", "C"]
    # baralhar as 8 ruas dá um caminho ao acaso
    # (os 56 caminhos são igualmente prováveis)
    shuffle(ruas)
    # ruas[:4] são as 4 primeiras; .count("C") conta os C
    if ruas[:4].count("C") == 2:
        sucessos = sucessos + 1
f = sucessos / n
print(f"Frequência relativa: {f:.3f}")
print(f"Caminhos por P: cerca de 56 × {f:.3f} = {56 * f:.1f}")

# 2. Contagem: todos os caminhos, um a um
# Um caminho fica decidido pelos lugares (de 0 a 7)
# das 3 ruas para cima.
total = 0
por_p = 0
for cima in combinations(range(8), 3):
    total = total + 1
    # quantas ruas para cima estão nas 4 primeiras (lugares 0 a 3)?
    nas_primeiras = 0
    for lugar in cima:
        if lugar < 4:
            nas_primeiras = nas_primeiras + 1
    if nas_primeiras == 2:
        por_p = por_p + 1
print("Caminhos de A a B:", total)
print("Caminhos que passam por P:", por_p)
