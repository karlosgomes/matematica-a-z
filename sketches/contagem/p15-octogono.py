# Quadrados no octógono
# Os vértices numeram-se de 0 a 7, à volta do octógono.

# shuffle(lista) baralha a lista ao acaso
from random import shuffle
# permutations(...) dá todas as sequências sem repetição
from itertools import permutations

# def cria uma função: recebe os vértices de A, B, C e D
# e responde True (é quadrado) ou False (não é).
# ABCD é um quadrado se cada letra fica a 2 vértices
# da seguinte, num sentido ou no outro.
# x % 8 é o resto da divisão por 8: dá a volta ao
# octógono (-2 % 8 = 6 e 9 % 8 = 1).
# «in (2, 6)» pergunta se o valor é 2 ou 6.
def e_quadrado(a, b, c, d):
    return ((b - a) % 8 in (2, 6) and (c - b) % 8 in (2, 6)
            and (d - c) % 8 in (2, 6) and (a - d) % 8 in (2, 6))

# 1. Simulação: rotular o octógono ao acaso muitas vezes
n = int(input("Quantas rotulações? "))
quadrados = 0
for i in range(n):
    rotulos = ["A", "B", "C", "D", "E", "F", "G", "H"]
    # depois de baralhar, rotulos[k] é a letra do vértice k
    shuffle(rotulos)
    # .index("A") diz em que posição (vértice) está o A
    a = rotulos.index("A")
    b = rotulos.index("B")
    c = rotulos.index("C")
    d = rotulos.index("D")
    if e_quadrado(a, b, c, d):
        quadrados = quadrados + 1
print("Simulação:", quadrados, "quadrados em", n)
print("Frequência relativa:", quadrados / n)

# 2. Regra de Laplace: todos os lugares de A, B, C e D
# permutations(range(8), 4) dá as sequências (a, b, c, d)
# de 4 vértices diferentes, escolhidos entre 0 e 7:
# são os arranjos 8A4 = 8 × 7 × 6 × 5 = 1680
possiveis = 0
favoraveis = 0
for (a, b, c, d) in permutations(range(8), 4):
    possiveis = possiveis + 1
    if e_quadrado(a, b, c, d):
        favoraveis = favoraveis + 1
print("Casos possíveis:", possiveis)
print("Casos favoráveis:", favoraveis)
print("Probabilidade:", favoraveis, "/", possiveis, "=", favoraveis / possiveis)
print("1/105 =", 1 / 105)
