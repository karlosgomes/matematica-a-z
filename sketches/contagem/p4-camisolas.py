# Camisolas ao acaso 1: pelo menos dois dos três números são iguais a 5?
# verde de 1 a 22, rosa de 1 a 15, azul de 1 a 10
from random import randint

# 1. Simulação: escolher muitas camisolas ao acaso
n = int(input("Quantas camisolas? "))
favoraveis = 0
for i in range(n):
    v = randint(1, 22)
    r = randint(1, 15)
    a = randint(1, 10)
    # alternativa mais curta: if [v, r, a].count(5) >= 2:  (conta quantos números são 5)
    if (v == 5 and r == 5) or (v == 5 and a == 5) or (r == 5 and a == 5):
        favoraveis = favoraveis + 1
print("Simulação:", favoraveis, "em", n)
print("Frequência relativa:", favoraveis / n)

# 2. Regra de Laplace: contar todos os casos
favoraveis = 0
possiveis = 0
for v in range(1, 23):
    for r in range(1, 16):
        for a in range(1, 11):
            possiveis = possiveis + 1
            if (v == 5 and r == 5) or (v == 5 and a == 5) or (r == 5 and a == 5):
                favoraveis = favoraveis + 1
print("Casos favoráveis:", favoraveis)
print("Casos possíveis:", possiveis)
print("Probabilidade:", favoraveis / possiveis)
