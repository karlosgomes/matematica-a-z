# Camisolas ao acaso: a soma dos três números é múltipla de 13?
# verde de 1 a 20, rosa de 1 a 12, azul de 1 a 8
from random import randint

# 1. Simulação: escolher muitas camisolas ao acaso
n = int(input("Quantas camisolas? "))
favoraveis = 0
for i in range(n):
    v = randint(1, 20)
    r = randint(1, 12)
    a = randint(1, 8)
    if (v + r + a) % 13 == 0:
        favoraveis = favoraveis + 1
print("Simulação:", favoraveis, "em", n)
print("Frequência relativa:", favoraveis / n)

# 2. Regra de Laplace: contar todos os casos
favoraveis = 0
possiveis = 0
for v in range(1, 21):
    for r in range(1, 13):
        for a in range(1, 9):
            possiveis = possiveis + 1
            if (v + r + a) % 13 == 0:
                favoraveis = favoraveis + 1
print("Casos favoráveis:", favoraveis)
print("Casos possíveis:", possiveis)
print("Probabilidade:", favoraveis / possiveis)
