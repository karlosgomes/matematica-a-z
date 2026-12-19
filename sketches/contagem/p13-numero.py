# O número preferido: números de três algarismos com soma dos algarismos 9
# Força bruta: experimentar todos os números de 100 a 999
contagem = 0
for n in range(100, 1000):
    c = n // 100          # algarismo das centenas
    d = (n // 10) % 10    # algarismo das dezenas
    u = n % 10            # algarismo das unidades
    if c + d + u == 9:
        contagem = contagem + 1
        print(n)
print("Há", contagem, "números de três algarismos com soma 9")
print("Probabilidade de acertar:", 1 / contagem)
